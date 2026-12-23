from concurrent.futures import ThreadPoolExecutor
from email.message import Message
from hashlib import sha256
from threading import Event
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from prepare_trades import TradeWarmer, stored
from trade_clips import TradeAudio
from voice_lane import VoiceLane


def line(who, text):
    key = sha256((who+'\n'+text).encode()).hexdigest()
    return key, {'who': who, 'text': text}


class WarmTrades(unittest.TestCase):
    def setUp(self):
        self.now = 100
        self.day = '2026-12-22'
        self.first, self.one = line('alex', 'I took the under.')
        self.second, self.two = line('claude', 'I took the under.')
        self.lines = {self.first: self.one, self.second: self.two}
        self.clip = (b'mp3', 'm1a4')
        self.saved = {}
        self.generate = Mock(return_value=self.clip)
        self.demand = Mock()
        self.trades = TradeAudio(self.demand, clock=lambda: self.now)
        self.addCleanup(self.trades.serial.shutdown)

        def storage(key, publish=False):
            if publish:
                clip = self.trades.clip('/trade/'+key+'.mp3?prepared=1')
                if clip is not None:
                    self.saved[key] = clip
            return key in self.saved

        self.storage = Mock(side_effect=storage)
        self.warmer = TradeWarmer(self.trades, self.generate, lambda: (self.day, self.lines),
                                  self.storage, lambda: self.now)

    def test_before_any_listener_and_after_restart(self):
        self.warmer.step()
        self.assertEqual(self.saved, {self.first: self.clip})
        self.assertEqual(self.warmer.coverage, '1/2')
        self.generate.assert_called_once_with('alex', 'I took the under.')
        self.trades.ready.clear()
        self.warmer.done.clear()
        self.warmer.step()
        self.assertEqual(self.generate.call_count, 1)
        self.warmer.step()
        self.assertEqual(self.warmer.coverage, '2/2')
        self.assertEqual(self.generate.call_count, 2)
        self.warmer.step()
        self.assertEqual(self.generate.call_count, 2)
        self.demand.assert_not_called()

    def test_new_receipt_jumps_the_backlog_and_retracted_lines_leave(self):
        self.warmer.step()
        key, revised = line('alex', 'The price was 48 cents.')
        self.lines = {self.second: self.two, key: revised}
        self.now += 17
        self.warmer.step()
        self.assertEqual(self.warmer.done, {key})
        self.generate.assert_called_with('alex', revised['text'])
        self.day = '2026-12-23'
        self.lines = {}
        self.now += 17
        self.warmer.step()
        self.assertEqual(self.warmer.coverage, '0/0')
        self.assertFalse(self.warmer.missing)

    def test_commit_wakes_an_empty_slate_and_coalesces_without_trusting_the_sender(self):
        self.lines = {}
        self.warmer.catalog = Mock(side_effect=lambda: (self.day, self.lines))
        self.warmer.step()
        self.assertEqual(self.warmer.refresh_at, self.now+45)
        self.now += 7
        self.lines = {self.first: self.one}
        self.warmer.request_check()
        self.warmer.wait_for_change(0)
        self.warmer.step()
        self.assertIn(self.first, self.saved)
        self.lines[self.second] = self.two
        for _ in range(25):
            self.warmer.request_check()
            self.warmer.wait_for_change(0)
            self.warmer.step()
        self.assertEqual(self.warmer.catalog.call_count, 2)
        self.now += 3
        self.warmer.step()
        self.assertEqual(self.warmer.catalog.call_count, 3)
        self.assertEqual(self.warmer.coverage, '2/2')
        self.assertEqual(self.generate.call_count, 2)

    def test_missed_signal_falls_back_to_the_regular_catalog_check(self):
        self.warmer.step()
        self.warmer.step()
        key, new = line('muse', 'I sold that pick.')
        self.lines = {key: new}
        self.warmer.wait_for_change(0)
        self.now += 16
        self.warmer.step()
        self.assertIn(key, self.saved)
        self.assertEqual(self.warmer.coverage, '1/1')

    def test_corrupt_catalog_never_publishes_and_does_not_block_other_hosts(self):
        self.lines[self.first] = dict(self.one, who='muse')
        self.warmer.step()
        self.generate.assert_not_called()
        self.storage.assert_not_called()
        self.warmer.step()
        self.assertEqual(set(self.saved), {self.second})

    def test_new_receipts_keep_priority_across_live_interruptions_and_catalog_refreshes(self):
        self.warmer.step()
        buy, reason = line('muse', 'I bought the under.')
        price, detail = line('muse', 'I paid 45 cents per share.')
        self.lines = {self.second: self.two, buy: reason, price: detail}
        self.generate.side_effect = [None, None, self.clip, self.clip, self.clip]
        for _ in range(3):
            self.now += 17
            self.warmer.step()
        self.assertIn(buy, self.saved)
        self.assertNotIn(self.second, self.saved)
        self.assertEqual(self.warmer.recent, {price})
        self.now += 17
        self.warmer.step()
        self.assertIn(price, self.saved)
        self.assertNotIn(self.second, self.saved)
        self.assertFalse(self.warmer.recent)
        self.warmer.step()
        self.assertIn(self.second, self.saved)
        self.assertEqual(self.warmer.coverage, '3/3')

    def test_withdrawn_receipts_lose_priority_even_during_live_coverage(self):
        self.warmer.step()
        buy, reason = line('dot', 'I bought the over.')
        self.lines = {self.second: self.two, buy: reason}
        self.generate.side_effect = [None, self.clip]
        self.now += 17
        self.warmer.step()
        self.assertEqual(self.warmer.recent, {buy})
        self.lines = {self.second: self.two}
        self.now += 17
        self.warmer.step()
        self.assertFalse(self.warmer.recent)
        self.assertNotIn(buy, self.saved)
        self.assertIn(self.second, self.saved)

    def test_foreground_can_delay_a_miss_without_repeating_storage_or_dropping_it(self):
        self.generate.side_effect = [None, self.clip]
        self.warmer.step()
        self.assertFalse(self.saved)
        self.warmer.step()
        self.assertEqual(set(self.saved), {self.first})
        self.assertEqual(self.storage.call_count, 2)

    def test_external_completion_during_live_coverage_avoids_repeat_synthesis(self):
        self.generate.return_value = None
        self.warmer.step()
        self.assertEqual(self.warmer.missing, {self.first})
        self.saved[self.first] = self.clip
        self.now += 17
        self.warmer.step()
        self.assertEqual(self.warmer.done, {self.first})
        self.assertFalse(self.warmer.missing)
        self.assertEqual(self.generate.call_count, 1)
        self.assertEqual(self.storage.call_count, 2)
        self.storage.assert_called_with(self.first)

    def test_failed_handoff_retries_from_memory(self):
        publish = self.storage.side_effect
        self.storage.side_effect = [False, TimeoutError()]
        self.warmer.step()
        self.assertFalse(self.warmer.done)
        self.storage.side_effect = publish
        self.warmer.step()
        self.assertEqual(set(self.saved), {self.second})
        self.now += 61
        self.warmer.step()
        self.assertEqual(set(self.saved), {self.first, self.second})
        self.assertEqual(self.generate.call_count, 2)
        self.demand.assert_not_called()

    @patch('prepare_trades.urlopen')
    def test_storage_probe_is_read_only_and_requires_valid_audio(self, get):
        reply = get.return_value.__enter__.return_value
        reply.headers = Message()
        reply.headers['Content-Type'] = 'audio/mpeg'
        url = 'https://watchthedesk.com/desk/trade-audio/'+self.first+'.mp3'
        reply.geturl.return_value = url+'?preload=1'
        reply.status = 204
        self.assertFalse(stored(self.first))
        self.assertEqual(get.call_args.args[0].full_url, url+'?preload=1')
        reply.status = 200
        reply.headers['X-Desk-Audio'] = 'hit'
        reply.read.return_value = b'a'*1024
        self.assertTrue(stored(self.first))
        reply.read.return_value = b'a'*100
        self.assertFalse(stored(self.first))
        reply.geturl.return_value = url+'?prepared=1'
        reply.status = 204
        self.assertFalse(stored(self.first, publish=True))
        self.assertEqual(get.call_args.args[0].full_url, url+'?prepared=1')
        reply.status = 200
        reply.read.return_value = b'a'*4096
        self.assertTrue(stored(self.first, publish=True))
        self.assertEqual(get.call_args.args[0].full_url, url+'?prepared=1')


class LivePriority(unittest.TestCase):
    def setUp(self):
        self.started, self.release = Event(), Event()
        self.foreground = Mock(return_value=b'live')
        self.lane = VoiceLane(self.foreground, self.work, lambda: SimpleNamespace(terminate=False))
        self.pool = ThreadPoolExecutor(1)
        self.addCleanup(self.lane.pool.shutdown)
        self.addCleanup(self.pool.shutdown)
        self.addCleanup(self.release.set)

    def work(self, who, text, options):
        self.started.set()
        while not self.release.wait(.005):
            if options.terminate:
                raise RuntimeError('Interrupted')
        return b'warm'

    def test_live_speech_displaces_speculation_then_it_can_resume(self):
        job = self.pool.submit(self.lane.prepare, 'dot', 'A trade.')
        self.assertTrue(self.started.wait(1))
        live = self.lane.submit('alex', 'Current score.')
        self.assertEqual(live.result(1), b'live')
        self.assertIsNone(job.result(1))
        self.release.set()
        self.assertEqual(self.lane.prepare('dot', 'A trade.'), b'warm')

    def test_same_voice_and_exact_words_share_the_pending_recording(self):
        job = self.pool.submit(self.lane.prepare, 'dot', 'A trade.')
        self.assertTrue(self.started.wait(1))
        foreground = self.lane.submit('dot', 'A trade.')
        self.assertIsNone(self.lane.prepare('muse', 'Another.'))
        self.release.set()
        self.assertEqual(foreground.result(1), b'warm')
        self.assertEqual(job.result(1), b'warm')
        self.foreground.assert_not_called()

    def test_foreground_never_waits_for_a_new_background_job(self):
        def block(*args):
            self.started.set()
            self.release.wait(2)
            return b'live'
        self.foreground.side_effect = block
        live = self.lane.submit('alex', 'Current score.')
        self.assertTrue(self.started.wait(1))
        self.assertIsNone(self.lane.prepare('claude', 'Paper trade.'))
        self.release.set()
        self.assertEqual(live.result(1), b'live')


if __name__ == '__main__':
    unittest.main()
