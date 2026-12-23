from concurrent.futures import Future, ThreadPoolExecutor
from hashlib import sha256
import threading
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

    def test_clip(self):
        for _ in range(3):
            self.assertEqual(self.voice.clip(self.path), (b'clip', 'm1a4'))
        self.reader.assert_called_once()
        self.submit.assert_called_once_with('alex', self.line['text'])

    def test_no_input(self):
        for path in (self.path + '?text=test', self.path + '/', '/trade/../abc.mp3', '/trade/test'):
            with self.assertRaises(ValueError):
                self.voice.clip(path)
        self.reader.assert_not_called()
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
            with self.assertRaises(TimeoutError):
                self.voice.clip(address('dot', 'Different')[1])
            finish.set()
            self.assertEqual(a.result(), b.result())
        self.submit.assert_called_once()


if __name__ == '__main__':
    unittest.main()
