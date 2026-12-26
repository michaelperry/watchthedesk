"""Shared channel audio. Only published Desk cues can be rendered."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from threading import Event, Thread
import os

from prepare_live import LiveAudio, LiveWarmer, address, now_ms
from onnxruntime import RunOptions
from speech import render, synthesize
from voice_lane import VoiceLane
from presenters import PRESENTERS, presenter_name
from trade_clips import TradeAudio
from prepare_trades import TradeWarmer

# Share one inference thread (and its native allocations) between all
# viewers and the background warm-up. Cached audio bypasses the queue.
inference = VoiceLane(render, synthesize, RunOptions)
live = LiveAudio(inference.submit, inference.prepare)
broadcast = LiveWarmer(live)
trades = TradeAudio(inference.submit)
warmer = TradeWarmer(trades, inference.prepare)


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
            self.send_header('X-Desk-Live-Ready', broadcast.coverage)
            seats = ['alex', *PRESENTERS]
            self.send_header('X-Desk-Presenters', ','.join(seats))
            self.send_header('X-Desk-Presenter-Names', ','.join(map(presenter_name, seats)))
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
        try:
            result = live.recording(*address(self.path, now_ms()))
        except (KeyError, ValueError):
            self.send_error(404)
            return
        except Exception as exc:
            print(type(exc).__name__, flush=True)
            self.send_error(503)
            return
        if result is None:
            self.send_response(204)
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            return
        self.send_clip(*result, 120)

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
        Thread(target=broadcast.run, args=(stop,), name='live-preparation', daemon=True).start()
        Thread(target=warmer.run, args=(stop,), name='trade-preparation', daemon=True).start()
        try:
            server.serve_forever()
        finally:
            stop.set()
            warmer.request_check()
