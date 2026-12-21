"""Shared channel audio. Only published Desk cues can be rendered."""
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Lock, Thread
from urllib.request import urlopen
import json
import os
import re
import time

import lameenc
import numpy as np
import onnxruntime as ort
from piper_tts import PiperVoice, PiperConfig, SynthesisConfig

# Piper LibriTTS-R medium, trained on LibriTTS-R (CC BY 4.0).
# https://www.openslr.org/141/  https://huggingface.co/rhasspy/piper-voices
CAST = {'alex': 0, 'grok': 3, 'claude': 6}
RATE = 22050
lock = Lock()
# Serve completed clips without waiting on another speaker's inference.
ready = {}
ready_lock = Lock()
opts = ort.SessionOptions()
opts.intra_op_num_threads = opts.inter_op_num_threads = 1
opts.enable_cpu_mem_arena = opts.enable_mem_pattern = False
with open('voice.onnx.json') as config:
    voice = PiperVoice(ort.InferenceSession('voice.onnx', sess_options=opts,
                       providers=['CPUExecutionProvider']), PiperConfig.from_dict(json.load(config)))


@lru_cache(maxsize=128)
def render(who, text):
    if who not in CAST or not 0 < len(text) <= 360:
        raise ValueError('Invalid line')
    text = re.sub(r'(?<=\d)%', ' percent', text).replace('’', "'").replace('−', '-')
    config = SynthesisConfig(speaker_id=CAST[who], length_scale=1.04, sentence_silence=.14)
    samples = np.concatenate([part.audio_float_array for part in voice.synthesize(text, config)])
    if not len(samples) or not np.isfinite(samples).all():
        raise ValueError('Invalid audio')
    if len(samples) > RATE * 9.7:
        samples = np.interp(np.linspace(0, len(samples)-1, int(RATE*9.7)), np.arange(len(samples)), samples)
    encoder = lameenc.Encoder()
    encoder.set_channels(1)
    encoder.set_in_sample_rate(RATE)
    encoder.set_bit_rate(64)
    encoder.set_quality(3)
    pcm = (np.clip(samples, -1, 1) * 30500).astype('<i2').tobytes()
    return bytes(encoder.encode(pcm) + encoder.flush())


@lru_cache(maxsize=3)
def program(start):
    query = '?next=1' if start > time.time()*1000 else ''
    with urlopen('https://watchthedesk.com/desk/channel'+query, timeout=8) as response:
        data = json.load(response)
    if data['start'] != start:
        raise ValueError('Outside the broadcast window')
    return {c['at']: (c['who'], c['text']) for c in data['cues'] if 'who' in c}


def recording(start, at):
    key = (start, at)
    with ready_lock:
        if key in ready:
            return ready[key]
    with lock:
        with ready_lock:
            if key in ready:
                return ready[key]
        clip = render(*program(start)[at])
        with ready_lock:
            ready[key] = clip
            if len(ready) > 24:
                del ready[next(iter(ready))]
        return clip


def prepare(start, after):
    # Render one minute at most, using the same cache and serialized model
    # as listener requests. Never generate when no one has requested a show.
    for at, line in sorted(program(start).items()):
        if at <= after or time.time()*1000 >= start+(at+10)*1000:
            continue
        try:
            recording(start, at)
        except Exception as exc:
            print(type(exc).__name__, flush=True)
        time.sleep(.05)  # Let waiting HTTP handlers collect completed clips.


@lru_cache(maxsize=3)
def schedule(start):
    after = max(0, int((time.time()*1000-start)//10000)*10)
    Thread(target=prepare, args=(start, after), daemon=True).start()


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/healthz':
            self.send_response(204)
            self.end_headers()
            return
        match = re.fullmatch(r'/air/(\d{13})/(0|10|20|30|40|50)\.mp3', self.path)
        now = int(time.time()*1000)
        if not match or int(match[1]) % 60000 or not -15000 <= now-int(match[1]) < 60000:
            self.send_error(404)
            return
        start, at = int(match[1]), int(match[2])
        try:
            clip = recording(start, at)
            schedule(start)
        except (KeyError, ValueError):
            self.send_error(404)
            return
        except Exception as exc:
            print(type(exc).__name__, flush=True)
            self.send_error(503)
            return
        self.send_response(200)
        self.send_header('Content-Type', 'audio/mpeg')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cross-Origin-Resource-Policy', 'cross-origin')
        self.send_header('Cache-Control', 'public, max-age=120, immutable')
        self.send_header('Content-Length', str(len(clip)))
        self.end_headers()
        try:
            self.wfile.write(clip)
        except (BrokenPipeError, ConnectionResetError):
            pass


if __name__ == '__main__':
    ThreadingHTTPServer(('0.0.0.0', int(os.environ.get('PORT', 8000))), Handler).serve_forever()
