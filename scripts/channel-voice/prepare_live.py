"""Record the committed broadcast once, including minutes with no listeners."""
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
import json
import re
from threading import Lock
from time import monotonic, time
from urllib.request import Request, urlopen

from trade_clips import CAST, with_presenter
from presenters import LEAD_SUFFIX

SITE = 'https://watchthedesk.com/desk/'
MINUTE = 60000
OFFSETS = (0, 10, 20, 30, 40, 50, 55)
AIR = re.compile(r'/air/([0-9]{13})/(0|10|20|30|40|50|55)' + LEAD_SUFFIX + r'\.mp3(\?prepared=1)?')


def now_ms():
    return int(time()*1000)


def expires(start, at):
    # The close can only use idle time before the next script locks.
    return start+(45000 if at == 55 else (at+10)*1000)


def address(path, now):
    match = AIR.fullmatch(path)
    if match:
        start, at = int(match[1]), int(match[2])
        if not start % MINUTE and -15000 <= now-start < MINUTE:
            if match[3]:
                return start, at, bool(match[4]), match[3]
            return start, at, bool(match[4])
    raise ValueError('Outside the broadcast window')


@lru_cache(maxsize=3)
def program(start):
    # The site decides the script. Never infer it from the scoreboard or
    # allow a listener to specify the voice, words or URL.
    url = SITE+'channel'+('?next=1' if start > now_ms() else '')
    req = Request(url, headers={'Accept': 'application/json', 'Cache-Control': 'no-cache'})
    with urlopen(req, timeout=4) as response:
        if response.geturl() != url or response.headers.get_content_type() != 'application/json':
            raise ValueError('Unexpected program source')
        raw = response.read(2097153)
    if len(raw) > 2097152:
        raise ValueError('Oversize program')
    data = json.loads(raw)
    if data.get('start') != start or data.get('end') != start+MINUTE:
        raise ValueError('Unpublished minute')
    cues = data['cues']
    if not isinstance(cues, list) or not 1 <= len(cues) <= 6:
        raise ValueError('Invalid rundown')
    lines = {}
    for cue in cues + ([data['extra']] if data.get('extra') else []):
        at, who, text = cue.get('at'), cue.get('who'), cue.get('text')
        if (type(at) is not int or at not in OFFSETS or at in lines or
                not cue.get('game') or cue.get('video') or who not in CAST or
                not isinstance(text, str) or not 0 < len(text) <= 360):
            raise ValueError('Invalid cue')
        lines[at] = (who, text)
    return lines


def stored(start, at, *, publish=False):
    # Only the site writes its two rotating audio slots. Neither path can
    # trigger synthesis, even across a rolling restart of the voice service.
    url = f'{SITE}air/{start}/{at}.mp3'+('?prepared=1' if publish else '?preload=1')
    with urlopen(Request(url, headers={'Accept': 'audio/mpeg'}), timeout=5 if publish else 2) as response:
        return (response.geturl() == url and response.status == 200 and
                response.headers.get('X-Desk-Audio') in ('hit', 'stored') and
                response.headers.get_content_type() == 'audio/mpeg' and
                1024 <= len(response.read(120001)) <= 120000)


class LiveAudio:
    def __init__(self, submit, idle, script=program):
        self.submit, self.idle, self.script = submit, idle, script
        self.ready = {}
        self.closes = OrderedDict()
        self.guard, self.pending = Lock(), {}

    def _remember(self, key, clip, began):
        start, at = key[:2]
        with self.guard:
            self.ready[key] = clip
            if len(self.ready) > 64:
                del self.ready[next(iter(self.ready))]
        lead = (start+at*1000-now_ms())/1000
        presenter = ' ' + key[2] if len(key) == 3 else ''
        print(f'clip {at}{presenter}: {len(clip[0])/8000:.2f}s in {monotonic()-began:.2f}s, lead {lead:.2f}s', flush=True)
        return clip

    def close(self, start):
        # Only the producer calls this. Never hold the foreground lock.
        # A new live line or a listener can interrupt the idle model.
        line = self.script(start)[55]
        began = monotonic()
        clip = self.closes.get(line)
        if clip is None:
            clip = self.idle(*line)
            if clip is None:
                return None
            self.closes[line] = clip
            if len(self.closes) > 64:
                self.closes.popitem(last=False)
        self.closes.move_to_end(line)
        return self._remember((start, 55), clip, began)

    def recording(self, start, at, prepared=False, lead=None, *, background=False):
        key = (start, at, lead) if lead else (start, at)
        with self.guard:
            if prepared or at == 55 or key in self.ready:
                return self.ready.get(key)
            pending = self.pending.get(key)
        if pending is not None:
            return pending.result()
        # VoiceLane already serializes inference. Queue each published
        # recording once. A listener retry (including a direct fallback)
        # must join the original job, never wait behind the next speaker.
        line = with_presenter(self.script(start)[at], lead)
        with self.guard:
            if key in self.ready:
                return self.ready[key]
            pending = self.pending.get(key)
            first = pending is None
            if first:
                if background and now_ms() >= expires(start, at):
                    return None
                # At most one outstanding turn per alternate presenter.
                # Leave room for the producer's next scheduled recording.
                if lead and any(k[2:] == (lead,) for k in self.pending):
                    raise TimeoutError('Presenter busy')
                began = monotonic()
                pending = self.pending[key] = self.submit(*line)
        if not first:
            return pending.result()
        try:
            return self._remember(key, pending.result(), began)
        finally:
            with self.guard:
                del self.pending[key]


class LiveWarmer:
    def __init__(self, audio, cache=stored, clock=now_ms):
        self.audio, self.cache, self.clock = audio, cache, clock
        self.started = clock()
        # Collect the previous line while the one model records the next.
        self.collect = ThreadPoolExecutor(max_workers=1, thread_name_prefix='live-storage')
        self.pages, self.pending, self.retry, self.done = {}, {}, {}, set()

    @property
    def coverage(self):
        # Collection often finishes while the next speaker is still being
        # rendered. Report confirmed uploads without blocking the health check.
        confirmed = self.done.copy()
        for key, job in self.pending.copy().items():
            if job.done() and not job.cancelled() and not job.exception() and job.result():
                confirmed.add(key)
        return ', '.join(
            f'{start}:{sum((start, at) in confirmed for at in lines)}/{len(lines)}'
            for start, lines in sorted(self.pages.copy().items())
            if self.clock() < start+MINUTE) or '0/0'

    def _publish(self, start, at):
        return (self.clock() < start+MINUTE and
                self.cache(start, at, publish=True))

    def _close(self, start):
        if self._check(start, 55):
            return True
        if self.clock() >= expires(start, 55):
            return False
        if self.audio.recording(start, 55) is None and self.audio.close(start) is None:
            return False
        return self._publish(start, 55)

    def _check(self, start, at):
        # For a minute locked since this single renderer started, all
        # demand and warm-up work already shares its memory. Only a
        # recovering process needs the network round trip before recording.
        if start-15000 > self.started:
            return False
        if self.audio.recording(start, at, prepared=True) is not None:
            return False
        try:
            return self.cache(start, at)
        except Exception:
            # Storage can fail independently of the renderer. Keep the
            # recording available to the normal direct listener fallback.
            return False

    def step(self):
        now = self.clock()
        current = now-now % MINUTE
        # Enter just inside the public window, never move the lock earlier.
        lock_at = current+45100
        starts = [current, current+MINUTE] if now >= lock_at else [current]
        self.pages = {s: page for s, page in self.pages.items() if s in starts}
        self.retry = {k: t for k, t in self.retry.items() if k[0] in starts and t > now}
        self.done = {k for k in self.done if k[0] in starts}
        for key, job in list(self.pending.items()):
            if key[0] not in starts:
                job.cancel()
                del self.pending[key]
            elif job.done():
                del self.pending[key]
                if not job.exception() and job.result():
                    self.done.add(key)
                else:
                    self.retry[key] = now+2000

        for start in starts:
            if start in self.pages or (start, None) in self.retry:
                continue
            try:
                self.pages[start] = self.audio.script(start)
            except Exception as exc:
                print('Live program deferred', type(exc).__name__, flush=True)
                self.retry[start, None] = self.clock()+2000
        # Recover mid-minute without spending the next speaker's time on
        # elapsed lines. A new opener outranks the previous optional close.
        todo = [(s, at) for s, lines in self.pages.items() for at in lines
                if (s, at) not in self.done and (s, at) not in self.pending
                and (s, at) not in self.retry and self.clock() < expires(s, at)]
        if todo:
            start, at = key = min(todo)
            try:
                if at == 55:
                    self.pending[key] = self.collect.submit(self._close, start)
                elif self._check(start, at):
                    self.done.add(key)
                elif self.audio.recording(start, at, background=True) is not None:
                    self.pending[key] = self.collect.submit(self._publish, start, at)
            except Exception as exc:
                print('Live clip deferred', at, type(exc).__name__, flush=True)
                self.retry[key] = self.clock()+5000
            return .01
        wake = min([lock_at if now < lock_at else current+MINUTE, *self.retry.values()])
        return max(.01, min(.25 if self.pending else 5, (wake-self.clock())/1000))

    def run(self, stop):
        while not stop.is_set():
            try:
                delay = self.step()
            except Exception as exc:
                print('Live preparation deferred', type(exc).__name__, flush=True)
                delay = 2
            stop.wait(delay)
        self.collect.shutdown(wait=False, cancel_futures=True)
