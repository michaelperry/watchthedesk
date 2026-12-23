"""Shared channel audio. Only published Desk cues can be rendered."""
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Event, Lock, Thread
from urllib.request import urlopen
import json
import os
import re
import time

from onnxruntime import RunOptions
from speech import render, synthesize
from voice_lane import VoiceLane
from trade_clips import TradeAudio
from prepare_trades import TradeWarmer

# Share one inference thread (and its native allocations) between all
# viewers and the background warm-up. Cached audio bypasses the queue.
inference = VoiceLane(render, synthesize, RunOptions)
lock = Lock()
ready = {}
ready_lock = Lock()
trades = TradeAudio(inference.submit)
warmer = TradeWarmer(trades, inference.prepare)


@lru_cache(maxsize=3)
def program(start):
    query = '?next=1' if start > time.time()*1000 else ''
    with urlopen('https://watchthedesk.com/desk/channel'+query, timeout=8) as response:
        data = json.load(response)
    if data['start'] != start:
        raise ValueError('Outside the broadcast window')
    lines = list(data['cues'])
    if data.get('extra'):
        lines.append(data['extra'])
    return {c['at']: (c['who'], c['text']) for c in lines if 'who' in c}


def recording(start, at):
    key = (start, at)
    with ready_lock:
        if key in ready:
            return ready[key]
    with lock:
        with ready_lock:
            if key in ready:
                return ready[key]
        line = program(start)[at]
        began = time.monotonic()
        clip = inference.submit(*line).result()
        print(f'clip {at}: {len(clip[0])/8000:.2f}s in {time.monotonic()-began:.2f}s', flush=True)
        with ready_lock:
            ready[key] = clip
            if len(ready) > 24:
                del ready[next(iter(ready))]
        return clip


def prepare(start, after):
    # Render one minute at most, using the same cache and serialized model
    # as listener requests. Never generate when no one has requested a show.
    for at, line in sorted(program(start).items()):
        if at <= after or time.time()*1000 >= start+min(at+10,60)*1000:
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


def warm_opener(start):
    # The worker freezes a new program at :45. Queue its opening while
    # the viewer is still listening to the previous segment.
    time.sleep(max(0, (start+46000-time.time()*1000)/1000))
    if time.time()*1000 >= start+60000:
        return
    try:
        recording(start+60000, 0)
    except (KeyError, ValueError):
        pass  # Replays do not have a voice clip.
    except Exception as exc:
        print(type(exc).__name__, flush=True)


@lru_cache(maxsize=3)
def anticipate(start):
    Thread(target=warm_opener, args=(start,), daemon=True).start()


class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path != '/trade-update':
            self.send_error(404)
            return
        if self.headers.get('Content-Length', '0') != '0' or 'Transfer-Encoding' in self.headers:
            self.send_error(400)
            return
        warmer.request_check()
        self.send_response(204)
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()

    def do_GET(self):
        if self.path == '/healthz':
            self.send_response(204)
            self.send_header('X-Desk-Trade-Ready', warmer.coverage)
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            return
        if self.path.startswith('/trade/'):
            try:
                result = trades.clip(self.path)
            except (KeyError, ValueError):
                self.send_error(404)
            except Exception as exc:
                print(type(exc).__name__, flush=True)
                self.send_error(503)
            else:
                if result is None:
                    self.send_response(204)
                    self.send_header('Cache-Control', 'no-store')
                    self.end_headers()
                else:
                    self.send_clip(*result, 86400)
            return
        match = re.fullmatch(r'/air/(\d{13})/(0|10|20|30|40|50|55)\.mp3', self.path)
        now = int(time.time()*1000)
        if not match or int(match[1]) % 60000 or not -15000 <= now-int(match[1]) < 60000:
            self.send_error(404)
            return
        start, at = int(match[1]), int(match[2])
        try:
            clip, track = recording(start, at)
            schedule(start)
            if at >= 30:
                anticipate(start)
        except (KeyError, ValueError):
            self.send_error(404)
            return
        except Exception as exc:
            print(type(exc).__name__, flush=True)
            self.send_error(503)
            return
        self.send_clip(clip, track, 120)

    def send_clip(self, clip, track, seconds):
        self.send_response(200)
        self.send_header('Content-Type', 'audio/mpeg')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cross-Origin-Resource-Policy', 'cross-origin')
        self.send_header('Cache-Control', f'public, max-age={seconds}, immutable')
        if track:
            self.send_header("X-Desk-Mouth", track)
            self.send_header("Access-Control-Expose-Headers", "X-Desk-Mouth")
        self.send_header('Content-Length', str(len(clip)))
        self.end_headers()
        try:
            self.wfile.write(clip)
        except (BrokenPipeError, ConnectionResetError):
            pass


if __name__ == '__main__':
    with ThreadingHTTPServer(('0.0.0.0', int(os.environ.get('PORT', 8000))), Handler) as server:
        stop = Event()
        Thread(target=warmer.run, args=(stop,), name='trade-preparation', daemon=True).start()
        try:
            server.serve_forever()
        finally:
            stop.set()
            warmer.request_check()
