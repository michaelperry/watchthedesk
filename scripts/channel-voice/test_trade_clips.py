from concurrent.futures import Future, ThreadPoolExecutor
from hashlib import sha256
import threading
import time
import unittest
from unittest.mock import Mock
from trade_clips import TradeAudio


def address(who, text):
    key = sha256((who+'\n'+text).encode()).hexdigest()
    return key, f'/trade/{key}.mp3'


class TestTrades(unittest.TestCase):
    def setUp(self):
        self.line = {'who': 'alex', 'text': 'I took under 5.5 goals.'}
        self.key, self.path = address(**self.line)
        self.reader = Mock(return_value={self.key: self.line})
        self.result = Future()
        self.result.set_result((b'clip', 'm1a4'))
        self.submit = Mock(return_value=self.result)
        self.clock = 100
        self.voice = TradeAudio(self.submit, self.reader, lambda: self.clock)
        self.addCleanup(self.voice.serial.shutdown)

    def test_clip(self):
        for _ in range(3):
            self.assertEqual(self.voice.clip(self.path), (b'clip', 'm1a4'))
        self.reader.assert_called_once()
        self.submit.assert_called_once_with('alex', self.line['text'])

    def test_no_input(self):
        for path in (self.path + '?text=test', self.path + '/', '/trade/../abc.mp3', '/trade/test',
                     self.path + '?prepared=1&text=test', self.path + '?prepared=0'):
            with self.assertRaises(ValueError):
                self.voice.clip(path)
        self.reader.assert_not_called()
        self.submit.assert_not_called()

    def test_presenter_is_selected_after_verifying_the_same_receipt(self):
        for name in ('lena', 'marcus', 'maya', 'june', 'diego', 'lena', 'alex'):
            path = self.path if name == 'alex' else self.path.replace('.mp3', f'-{name}.mp3')
            self.voice.clip(path)
        self.assertEqual([c.args for c in self.submit.call_args_list],
                         [(s, self.line['text']) for s in ('lena', 'marcus', 'maya', 'june', 'diego', 'alex')])
        with self.assertRaises(ValueError):
            self.voice.clip(self.path.replace('.mp3', '-dot.mp3'))

    def test_cross_instance_handoff_only_reads_ready_clips(self):
        prepared = self.path + '?prepared=1'
        self.assertIsNone(self.voice.clip(prepared))
        self.voice.pending[self.key] = Mock()
        self.assertIsNone(self.voice.clip(prepared))
        self.voice.pending.pop(self.key).result.assert_not_called()
        self.reader.assert_not_called()
        self.submit.assert_not_called()
        self.voice.remember(self.key, self.result.result())
        self.assertEqual(self.voice.clip(prepared), self.result.result())
        self.assertEqual(self.voice.clip(self.path), self.result.result())
        self.submit.assert_not_called()

    def test_missing(self):
        for i in range(40):
            with self.assertRaises(KeyError):
                self.voice.clip(address('alex', str(i))[1])
        self.reader.assert_called_once()
        self.submit.assert_not_called()
        self.clock += 6
        self.voice.clip(self.path)
        self.reader.assert_called_once()
        self.submit.assert_called_once()

    def test_mismatch(self):
        self.line['text'] = 'Changed'
        with self.assertRaises(ValueError):
            self.voice.clip(self.path)
        self.submit.assert_not_called()

    def test_no_inference_flood(self):
        start, finish = threading.Event(), threading.Event()
        def get(*args):
            start.set()
            finish.wait(2)
            return self.result
        self.submit.side_effect = get
        with ThreadPoolExecutor(2) as pool:
            a = pool.submit(self.voice.clip, self.path)
            self.assertTrue(start.wait(1))
            b = pool.submit(self.voice.clip, self.path)
            finish.set()
            self.assertEqual(a.result(), b.result())
        self.submit.assert_called_once()

    def test_bursts_wait_behind_a_single_model_submission(self):
        wait = threading.Event()
        self.addCleanup(wait.set)
        def submit(*args):
            wait.wait(3)
            return self.result
        self.submit.side_effect = submit
        paths = []
        for who in ['dot', 'claude', 'grok', 'alex']:
            key, path = address(who, 'A new pick.')
            self.reader.return_value[key] = {'who': who, 'text': 'A new pick.'}
            paths.append(path)
        with ThreadPoolExecutor(4) as pool:
            jobs = [pool.submit(self.voice.clip, path) for path in paths[:3]]
            deadline = time.monotonic() + 2
            while (len(self.voice.pending) < 3 or not self.submit.called) and time.monotonic() < deadline:
                wait.wait(.005)
            self.assertEqual(len(self.voice.pending), 3)
            self.submit.assert_called_once()
            with self.assertRaises(TimeoutError):
                self.voice.clip(paths[3])
            duplicate = pool.submit(self.voice.clip, paths[1])
            wait.set()
            for job in jobs:
                self.assertEqual(job.result(), duplicate.result())
        self.assertEqual(self.submit.call_count, 3)
        self.assertFalse(self.voice.pending)
        self.assertEqual(self.voice.clip(paths[3]), self.result.result())

    def test_failed_job_does_not_block_replay(self):
        self.submit.side_effect = [RuntimeError('Busy'), self.result]
        with self.assertRaises(RuntimeError):
            self.voice.clip(self.path)
        self.assertEqual(self.voice.clip(self.path), self.result.result())


if __name__ == '__main__':
    unittest.main()
