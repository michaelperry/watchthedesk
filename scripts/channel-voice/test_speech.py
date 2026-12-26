import re
import unittest
from unittest.mock import Mock, patch

from speech import CAST, phonemes, render, timing_track, spoken_text


class SpeechTest(unittest.TestCase):
    def test_commit_signal_accepts_no_data_and_only_wakes_the_catalog(self):
        from server import Handler
        with patch('server.warmer') as warmer:
            for path, headers, error in [
                ('/trade-update?text=hello', {}, 404),
                ('/trade-update', {'Content-Length': '8'}, 400),
                ('/trade-update', {'Transfer-Encoding': 'chunked'}, 400),
            ]:
                request = Mock(path=path, headers=headers)
                Handler.do_POST(request)
                request.send_error.assert_called_once_with(error)
            warmer.request_check.assert_not_called()
            request = Mock(path='/trade-update', headers={'Content-Length': '0'})
            Handler.do_POST(request)
            warmer.request_check.assert_called_once_with()
            request.send_response.assert_called_once_with(204)
            request.send_header.assert_called_once_with('Cache-Control', 'no-store')

    def test_cast_and_alignment(self):
        text = 'Can Murray score twenty five points against the Clippers?'
        leads = {'alex', 'lena', 'marcus', 'maya', 'june', 'diego'}
        self.assertEqual(set(CAST), leads | {'grok', 'claude', 'muse', 'dot'})
        self.assertEqual(len(set(CAST.values())), len(CAST))
        clips = set()
        for who in CAST:
            audio, track = render(who, text)
            self.assertNotIn(audio, clips)
            clips.add(audio)
            self.assertGreater(len(audio), 8000)
            self.assertLess(len(audio), 120000)
            self.assertIs(render(who, text)[0], audio)
            if who in leads:
                self.assertIn('m', track)
                self.assertRegex(track, r'^(?:[maefostrqx]\d+)+$')
                seconds = sum(map(int, re.findall(r'\d+', track))) / 40
                self.assertAlmostEqual(seconds, len(audio)/8000, delta=.1)
            else:
                self.assertEqual(track, '')

    def test_spoken_numbers(self):
        self.assertEqual(phonemes('Division I team'), phonemes('Division One team'))
        self.assertEqual(phonemes('I had them at 55%.'), phonemes('I had them at 55 percent.'))
        self.assertEqual(phonemes('The price was 61¢.'), phonemes('The price was 61 cents.'))
        self.assertEqual(timing_track('pmf', [2, 3, 4, 5, 6]), 'x2m7f5x6')

    def test_college_names(self):
        for school in ('UNLV', 'BYU', 'UCLA', 'USC', 'SMU', 'TCU', 'UMBC', 'UTSA'):
            with self.subTest(school=school):
                self.assertEqual(phonemes(school + ' wins.'), phonemes(' '.join(school) + ' wins.'))
        self.assertEqual(phonemes("UNLV’s defense"), phonemes("U N L V's defense"))
        self.assertEqual(spoken_text('UNLV vs. USC'), 'U N L V versus U S C')
        self.assertEqual(spoken_text('UTEP, UConn, UNLVX and Miami (OH)'), 'UTEP, UConn, UNLVX and Miami (OH)')
        self.assertEqual(spoken_text('62.0 points, 62.05 percent'), '62 points, 62.05 percent')

    def test_towson(self):
        self.assertIn('tˈWsən', phonemes('I gave Towson 32 percent.'))
        self.assertIn('tˈWsənz', phonemes('Towson’s line'))
        self.assertEqual(spoken_text('Towson Tigers'), 'Towson Tigers')

    def test_market_broadcast(self):
        self.assertEqual(phonemes('Seattle Kraken'), phonemes('Seattle Kracken'))
        self.assertEqual(phonemes('Pregame odds'), phonemes('Pre-game odds'))
        self.assertEqual(spoken_text('10 per game. The Kraken’s pregame line.'),
                         '10 per game. The Kracken’s pre-game line.')
        self.assertEqual(spoken_text('Krakens and pregameplay'), 'Krakens and pregameplay')

    def test_invalid_line(self):
        for who, line in [('other', 'hello'), ('alex', ''), ('grok', 'a'*361)]:
            with self.assertRaises(ValueError):
                render(who, line)
