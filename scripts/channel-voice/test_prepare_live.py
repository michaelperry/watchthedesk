from concurrent.futures import Future, ThreadPoolExecutor
from email.message import Message
import json
from threading import Event
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from prepare_live import LiveAudio, LiveWarmer, SITE, MINUTE, address, program, stored
from voice_lane import VoiceLane

START = 1798033140000
NEXT = START+MINUTE
CLIP = (b'a'*8192, 'x5m4')


def finished(clip=CLIP):
    job = Future()
    job.set_result(clip)
    return job


class PublishedMinutes(unittest.TestCase):
    def test_retry_joins_an_inflight_presenter_without_waiting_for_the_next_cue(self):
        first, second = Future(), Future()
        started, queued = Event(), Event()
        def submit(who, text):
            if who == 'lena':
                started.set()
                return first
            queued.set()
            return second
        audio = LiveAudio(submit, Mock(), lambda _: {0: ('alex', 'Now.'),
                          10: ('dot', 'Next.'), 20: ('alex', 'Later.')})
        with ThreadPoolExecutor(max_workers=3) as pool:
            try:
                host = pool.submit(audio.recording, START, 0, False, 'lena')
                self.assertTrue(started.wait(1))
                analyst = pool.submit(audio.recording, START, 10)
                self.assertTrue(queued.wait(1))
                retry = pool.submit(audio.recording, START, 0, False, 'lena')
                self.assertIsNone(audio.recording(START, 0, True, 'lena'))
                with self.assertRaises(TimeoutError):
                    audio.recording(START, 20, False, 'lena')
                first.set_result(CLIP)
                self.assertEqual(host.result(1), retry.result(1))
                self.assertFalse(analyst.done())
            finally:
                if not first.done():
                    first.set_result(CLIP)
                second.set_result(CLIP)

    def test_presenters_share_one_clip_each_and_keep_the_original_intact(self):
        audio = LiveAudio(Mock(side_effect=lambda who, text: finished((who.encode(), 'x1'))),
                          Mock(), lambda _: {0: ('alex', 'Here we go.'), 10: ('dot', 'Alex, why?'),
                                             20: ('dot', 'Alex picked Miami.')})
        def get(name):
            return audio.recording(*address(f'/air/{NEXT}/{name}', NEXT))
        self.assertIsNone(get('0-lena.mp3?prepared=1'))
        self.assertIsNone(get('55-marcus.mp3'))
        for name in ('lena', 'marcus', 'maya', 'june', 'diego', 'alex', 'lena'):
            file = '0.mp3' if name == 'alex' else f'0-{name}.mp3'
            self.assertEqual(get(file)[0], name.encode())
            self.assertEqual(get(file+'?prepared=1')[0], name.encode())
        self.assertEqual(audio.submit.call_count, 6)
        for name, spoken in [('lena', 'Sasha'), ('marcus', 'Marcus'), ('maya', 'Maya'),
                             ('june', 'June'), ('diego', 'Diego')]:
            get(f'10-{name}.mp3')
            audio.submit.assert_called_with('dot', f'{spoken}, why?')
        for name in ('20-marcus.mp3', '0-muse.mp3', '0-alex.mp3', '0-lena.mp3?text=test'):
            with self.assertRaises(ValueError):
                get(name)
        self.assertEqual(audio.submit.call_count, 11)

    def setUp(self):
        program.cache_clear()
        self.addCleanup(program.cache_clear)
        get = patch('prepare_live.urlopen').start()
        self.addCleanup(patch.stopall)
        self.get = get
        self.reply = get.return_value.__enter__.return_value
        self.reply.headers = Message()
        self.reply.headers['Content-Type'] = 'application/json'
        self.reply.geturl.return_value = SITE+'channel?next=1'
        self.now = patch('prepare_live.now_ms', return_value=START+45150).start()

    def page(self, start, text='A one point game.', **changes):
        return json.dumps({'start': start, 'end': start+MINUTE,
                           'cues': [dict({'at': 0, 'who': 'alex', 'text': text,
                                          'game': {'id': 'a'}}, **changes)],
                           'extra': {'at': 55, 'who': 'dot', 'text': 'Final.',
                                     'game': {'id': 'a'}}}).encode()

    def test_only_a_committed_page_can_be_recorded_and_a_later_score_gets_a_new_clip(self):
        self.reply.read.side_effect = [self.page(START), self.page(NEXT), self.page(NEXT+MINUTE, 'Now tied.')]
        with self.assertRaises(ValueError):
            program(NEXT)
        self.assertEqual(program(NEXT), {0: ('alex', 'A one point game.'), 55: ('dot', 'Final.')})
        self.assertEqual(self.get.call_args.args[0].full_url, SITE+'channel?next=1')
        self.now.return_value = NEXT+45150
        self.assertEqual(program(NEXT)[0][1], 'A one point game.')
        self.assertEqual(program(NEXT+MINUTE)[0][1], 'Now tied.')
        self.assertEqual(self.get.call_count, 3)

    def test_unsupported_and_ambiguous_cues_cannot_prime_the_cache(self):
        for bad in [{'at': 55}, {'at': 15}, {'who': 'other'}, {'video': '/replay'},
                    {'game': None}, {'text': ''}, {'text': 'a'*361}]:
            self.reply.read.return_value = self.page(NEXT, **bad)
            with self.assertRaises(ValueError):
                program(NEXT)
        self.reply.read.return_value = self.page(NEXT)
        self.reply.geturl.return_value = 'https://example.invalid/'
        with self.assertRaises(ValueError):
            program(NEXT)

    def test_live_cache_collection_is_strictly_scoped(self):
        url = f'/air/{NEXT}/0.mp3'
        self.assertEqual(address(url+'?prepared=1', START+45000), (NEXT, 0, True))
        self.assertEqual(address(url, NEXT+59999), (NEXT, 0, False))
        for path, now in [(url, START+44999), (url, NEXT+MINUTE), (url+'?prepared=1&text=Hi', NEXT),
                          (url+'?next=1', NEXT), (f'/air/{NEXT+1}/0.mp3', NEXT), (f'/air/{NEXT}/25.mp3', NEXT)]:
            with self.assertRaises(ValueError):
                address(path, now)

    def test_read_and_collect_verify_the_exact_stored_audio(self):
        path = f'{SITE}air/{NEXT}/0.mp3'
        self.reply.headers.replace_header('Content-Type', 'audio/mpeg')
        self.reply.read.return_value = CLIP[0]
        self.reply.status = 200
        self.reply.geturl.return_value = path+'?preload=1'
        self.assertFalse(stored(NEXT, 0))
        self.reply.headers['X-Desk-Audio'] = 'hit'
        self.assertTrue(stored(NEXT, 0))
        self.assertEqual(self.get.call_args.args[0].full_url, path+'?preload=1')
        self.assertFalse(stored(NEXT, 0, publish=True))
        self.reply.geturl.return_value = path+'?prepared=1'
        self.assertTrue(stored(NEXT, 0, publish=True))
        self.assertEqual(self.get.call_args.args[0].full_url, path+'?prepared=1')
        self.reply.status = 204
        self.assertFalse(stored(NEXT, 0, publish=True))
        self.reply.status = 200
        self.reply.read.return_value = b'bad'
        self.assertFalse(stored(NEXT, 0, publish=True))


class LivePreparation(unittest.TestCase):
    def setUp(self):
        self.now = START
        patch('prepare_live.now_ms', side_effect=lambda: self.now).start()
        self.addCleanup(patch.stopall)
        self.pages = {
            START: {0: ('alex', 'One.'), 10: ('muse', 'Two.'), 50: ('dot', 'Three.'), 55: ('alex', 'Close.')},
            NEXT: {0: ('alex', 'New score.'), 10: ('grok', 'New pick.')},
        }
        self.script = Mock(side_effect=self.pages.__getitem__)
        self.submit = Mock(side_effect=lambda *args: finished())
        self.idle = Mock(return_value=CLIP)
        self.audio = LiveAudio(self.submit, self.idle, self.script)
        self.saved = {}

        def store(start, at, *, publish=False):
            if publish:
                self.saved[start, at] = self.audio.recording(start, at, prepared=True)
            return bool(self.saved.get((start, at)))

        self.cache = Mock(side_effect=store)
        self.warm = LiveWarmer(self.audio, self.cache, lambda: self.now)
        self.addCleanup(self.warm.collect.shutdown)

    def step(self, count=1):
        for _ in range(count):
            self.warm.step()
            self.warm.collect.submit(lambda: None).result(timeout=1)

    def test_no_listener_required_through_rollover_and_idle_close(self):
        self.step(5)
        self.assertEqual(list(self.saved), [(START, n) for n in (0, 10, 50, 55)])
        self.assertEqual(self.warm.coverage, f'{START}:4/4')
        self.now = START+44999
        self.step()
        self.assertTrue(all(c.args[0] == START for c in self.script.call_args_list))
        self.assertNotIn(NEXT, self.warm.pages)
        self.now = START+45100
        self.cache.reset_mock()
        self.step(3)
        self.assertEqual(self.saved[NEXT, 0], CLIP)
        self.assertEqual(self.cache.call_count, 2)
        self.assertTrue(all(c.kwargs.get('publish') for c in self.cache.call_args_list))
        self.assertEqual(self.warm.coverage, f'{START}:4/4, {NEXT}:2/2')
        self.now = NEXT
        self.step(2)
        self.assertEqual(self.warm.coverage, f'{NEXT}:2/2')
        self.idle.assert_called_once_with('alex', 'Close.')
        self.assertEqual(self.submit.call_count, 5)
        self.assertEqual(self.audio.recording(NEXT, 0), CLIP)
        self.assertEqual(self.submit.call_count, 5)

    def test_restart_checks_storage_skips_expired_words_and_puts_opener_before_close(self):
        self.now = START+48200
        self.saved[START, 50] = CLIP
        self.step(5)
        self.assertEqual([call.args for call in self.submit.call_args_list],
                         [('alex', 'New score.'), ('grok', 'New pick.')])
        self.assertEqual(list(self.saved), [(START, 50), (NEXT, 0), (NEXT, 10)])
        self.idle.assert_not_called()

    def test_a_slow_optional_close_yields_the_voice_lane_to_the_next_minute(self):
        started, stop = Event(), Event()

        def closing(who, text, options):
            started.set()
            while not stop.wait(.005):
                if options.terminate:
                    raise RuntimeError('Interrupted')
            raise AssertionError('The close was not interrupted')

        lane = VoiceLane(lambda *args: CLIP, closing, lambda: SimpleNamespace(terminate=False))
        self.addCleanup(lane.pool.shutdown)
        self.addCleanup(stop.set)
        self.audio.idle = lane.prepare
        self.audio.submit = lane.submit
        self.now = START+38000
        self.saved[START, 50] = CLIP
        self.step()
        self.warm.step()
        self.assertTrue(started.wait(1))
        self.assertIsNone(self.audio.recording(START, 55))
        self.now = START+45100
        with ThreadPoolExecutor(1) as pool:
            try:
                pool.submit(self.step, 2).result(timeout=2)
            finally:
                stop.set()
        self.assertEqual(self.saved[NEXT, 0], CLIP)
        self.assertNotIn((START, 55), self.saved)
        self.assertIsNone(self.audio.recording(START, 55))

    def test_only_the_same_optional_speaker_and_wording_can_reuse_a_recording(self):
        self.assertIsNone(self.audio.recording(START, 55))
        self.submit.assert_not_called()
        self.assertEqual(self.audio.close(START), CLIP)
        self.pages[NEXT][55] = self.pages[START][55]
        self.assertEqual(self.audio.close(NEXT), CLIP)
        self.idle.assert_called_once_with('alex', 'Close.')
        self.pages[NEXT+MINUTE] = {55: ('alex', 'Updated score.')}
        self.assertEqual(self.audio.close(NEXT+MINUTE), CLIP)
        self.assertEqual(self.idle.call_count, 2)

    def test_failed_handoff_retries_from_memory_while_another_line_proceeds(self):
        real = self.cache.side_effect
        self.cache.side_effect = [False, False]
        self.step()
        self.cache.side_effect = real
        self.step()
        self.assertNotIn((START, 0), self.saved)
        self.assertIn((START, 10), self.saved)
        self.now += 2001
        self.step()
        self.assertIn((START, 0), self.saved)
        self.assertEqual(self.submit.call_count, 2)

    def test_a_storage_check_that_outlasts_the_cue_does_not_start_a_late_render(self):
        def slow(*args):
            self.now += 11000
            return False

        self.cache.side_effect = slow
        self.step()
        self.submit.assert_not_called()
        self.assertFalse(self.warm.pending)

    def test_slow_storage_does_not_block_recording_the_reply(self):
        release = Event()
        self.addCleanup(release.set)
        real = self.cache.side_effect

        def slow(start, at, *, publish=False):
            if publish:
                release.wait(2)
            return real(start, at, publish=publish)

        self.cache.side_effect = slow
        self.warm.step()
        self.warm.step()
        self.assertEqual(self.submit.call_count, 2)
        self.assertEqual(len(self.warm.pending), 2)
        self.assertFalse(self.saved)
        self.assertEqual(self.warm.coverage, f'{START}:0/4')
        release.set()
        self.warm.collect.submit(lambda: None).result(timeout=1)
        self.assertEqual(self.warm.coverage, f'{START}:2/4')
        self.step()
        self.assertIn((START, 10), self.saved)

    def test_a_late_program_and_bad_line_cannot_block_the_other_speakers(self):
        self.script.side_effect = [TimeoutError(), self.pages[START]]
        self.step()
        self.submit.assert_not_called()
        self.now += 2100
        self.script.side_effect = self.pages.__getitem__
        self.submit.side_effect = [ValueError('oversize'), finished(), finished()]
        self.step(2)
        self.assertIn((START, 10), self.saved)
        self.now += 30000
        self.step()
        self.assertNotIn((START, 0), self.saved)
        self.assertIn((START, 50), self.saved)

    def test_collection_never_joins_the_model_and_listener_shares_the_warm_job(self):
        began, gate = Event(), Future()
        self.submit.side_effect = lambda *args: (began.set(), gate)[1]
        with ThreadPoolExecutor(3) as pool:
            try:
                first = pool.submit(self.warm.step)
                self.assertTrue(began.wait(1))
                listener = pool.submit(self.audio.recording, START, 0)
                read = pool.submit(self.audio.recording, START, 0, True)
                self.assertIsNone(read.result(timeout=1))
            finally:
                gate.set_result(CLIP)
            first.result(timeout=1)
            self.assertEqual(listener.result(timeout=1), CLIP)
            self.assertEqual(self.audio.recording(START, 0, True), CLIP)
            self.submit.assert_called_once_with('alex', 'One.')


if __name__ == '__main__':
    unittest.main()
