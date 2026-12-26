"""One studio voice per host. Only server-selected program lines are accepted."""
from functools import lru_cache
import json
import re

import lameenc
import numpy as np
import onnxruntime as ort
from piper_tts.phonemize_espeak import EspeakPhonemizer
from presenters import PRESENTERS

RATE = 24000
CAST = {'alex': 'af_heart', 'grok': 'am_michael', 'claude': 'am_puck',
        'muse': 'af_sarah', 'dot': 'am_onyx',
        **{name: style for name, (style, _) in PRESENTERS.items()}}
# Different voices and natural cadences at synthesis time. The model's
# existing duration ceiling still applies to a longer scheduled line.
LEAD_TEMPO = {name: tempo for name, (_, tempo) in PRESENTERS.items()}
styles = {name: np.fromfile(key+'.bin', dtype=np.float32).reshape(-1, 1, 256)
          for name, key in CAST.items()}
with open('tokenizer.json') as f:
    vocab = json.load(f)['model']['vocab']
phonemizer = EspeakPhonemizer()
opts = ort.SessionOptions()
opts.intra_op_num_threads = opts.inter_op_num_threads = 1
# Large vocoder workspaces are reused across recordings. A new system
# allocation per convolution can fragment the heap by over a gigabyte.
opts.enable_cpu_mem_arena = True
opts.enable_mem_pattern = False
voice = ort.InferenceSession('voice.onnx', sess_options=opts, providers=['CPUExecutionProvider'])


# Explicit spellings only. Several schools (e.g. UTEP) use a spoken
# word. Expanding every capitalized word also breaks ordinary team names.
INITIALISMS = frozenset("""
    UNLV USC UCLA BYU SMU TCU LSU UCF UMBC UTSA VCU UC IU UT NC
    UNM UNC UNCG UNCW UNF UNH UNR UTRGV UAB UIC UCI UCSB UCSD
    USF FIU FAU FSU FDU CSU OSU PSU ASU WSU MSU KSU ISU NDSU
    SDSU SJSU NMSU WVU JMU WKU MTSU ECU ETSU SIU UAPB ULM
    UALR UTA SFA UWM LIU NJIT UMKC IUPUI UCD
    NFL NBA NHL MLB WNBA NCAA ESPN AFC NFC SEC ACC AAC MVP OT
""".split())
INITIALS = re.compile(r'\b[A-Z]{2,6}\b')


def spoken_text(text):
    # Keep team spellings in captions. The phonemizer otherwise gives
    # Kraken a long A and can make "pregame" sound like "per game".
    text = re.sub(r'\bKraken\b', 'Kracken', text)
    text = re.sub(r'\bpregame\b', 'pre-game', text, flags=re.I)
    text = INITIALS.sub(lambda m: ' '.join(m[0]) if m[0] in INITIALISMS else m[0], text)
    text = re.sub(r'\bvs\.?(?=\s)', 'versus', text, flags=re.I)
    text = re.sub(r'\b(\d+)\.0\b', r'\1', text)
    return text


def phonemes(text, language='en-us'):
    text = spoken_text(text)
    text = re.sub(r'(?<=\d)%', ' percent', text).replace('’', "'").replace('−', '-')
    text = re.sub(r'\b(\d+)¢', r'\1 cents', text)
    text = re.sub(r'(?<=\d)[–-](?=\d)', ' to ', text)
    text = re.sub(r'\bJr\.(?=,| )', 'Junior', text)
    text = re.sub(r'\bDivision I\b', 'Division One', text)
    text = re.sub(r'\b76ers\b', 'Sixers', text)
    text = re.sub(r'\b49ers\b', 'forty niners', text)
    text = re.sub(r'\bMurray\b', 'Murry', text)
    text = re.sub(r'\bGrok\b', 'Grock', text)
    text = re.sub(r'\bPolymarket\b', 'Poly Market', text)
    ipa = ' '.join(''.join(line) for line in phonemizer.phonemize(language, text))
    if language == 'en':
        ipa = ipa.replace('əʊ', 'Q')
    for src, dst in [('tʃ', 'ʧ'), ('dʒ', 'ʤ'), ('oʊ', 'O'), ('aɪ', 'I'), ('aʊ', 'W'),
                     ('ɔɪ', 'Y'), ('eɪ', 'A'), ('ɐ', 'ə'), ('ː', '')]:
        ipa = ipa.replace(src, dst)
    # Towson starts like "town" without the n. Match just the name,
    # including the possessive, after the phonemizer's diphthong mapping.
    if re.search(r'\bTowson\b', text, re.I):
        ipa = re.sub(r'\bt([ˈˌ]?)Osən(?=z?\b)', r't\1Wsən', ipa)
    return ''.join(c for c in ipa if c in vocab)


# The browser only needs visible articulations. Run lengths are 25 ms each,
# including punctuation and both boundary tokens. No second alignment model.
SHAPES = {c: kind for kind, group in {
    'm': 'mbp', 'f': 'fv', 's': 'szʃʒʧʤ', 'o': 'wʊuOɔWQɒ', 'e': 'iɪɛA',
    'a': 'æɑaʌI', 't': 'ltdnθð', 'r': 'ɹɜɚ', 'q': 'əᵻY'
}.items() for c in group}


def timing_track(phones, frames):
    runs = []
    for phone, n in zip('$'+phones+'$', frames, strict=True):
        kind = SHAPES.get(phone, 'x')
        if runs and runs[-1][0] == kind:
            runs[-1][1] += int(n)
        else:
            runs.append([kind, int(n)])
    return ''.join(k+str(n) for k, n in runs)


@lru_cache(maxsize=128)
def render(who, text):
    return synthesize(who, text)


def synthesize(who, text, options=None):
    if who not in CAST or not 0 < len(text) <= 360:
        raise ValueError('Invalid line')
    phones = phonemes(text, 'en' if CAST[who].startswith('b') else 'en-us')
    if not 0 < len(phones) <= 300:
        raise ValueError('Invalid pronunciation')
    tokens = [0, *(vocab[c] for c in phones), 0]
    wave, frames = voice.run(None, {
        'input_ids': np.array([tokens], dtype=np.int64),
        'style': styles[who][len(phones)-1],
        'speed': np.array([LEAD_TEMPO.get(who, .97)], dtype=np.float32),
    }, run_options=options)
    samples = wave[0]
    if not np.isfinite(samples).all() or len(samples) != int(frames.sum()) * 600:
        raise ValueError('Invalid audio')
    # Level the active speech, leaving the natural attack and breath intact.
    rms = np.sqrt(np.mean(samples**2))
    gain = min(.078/max(rms, .001), .95/max(np.max(np.abs(samples)), .01))
    pcm = (samples * gain * 32767).astype('<i2').tobytes()
    encoder = lameenc.Encoder()
    encoder.set_channels(1)
    encoder.set_in_sample_rate(RATE)
    encoder.set_bit_rate(64)
    encoder.set_quality(2)
    audio = bytes(encoder.encode(pcm) + encoder.flush())
    return audio, timing_track(phones, frames) if who == 'alex' or who in LEAD_TEMPO else ''
