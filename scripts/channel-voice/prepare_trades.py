"""Prepare published trade lines without needing a listener or a second model."""
from threading import Event
from time import monotonic
from urllib.request import Request, urlopen

from trade_clips import read_program, verified_line


def stored(key, *, publish=False):
    # The website alone writes its private bucket. A read-only check never
    # calls this service. Once ready, the prepared-only URL lets the site
    # retrieve an existing clip without starting a second render elsewhere.
    url = 'https://watchthedesk.com/desk/trade-audio/' + key + '.mp3'
    url += '?prepared=1' if publish else '?preload=1'
    req = Request(url, headers={'Accept': 'audio/mpeg'})
    with urlopen(req, timeout=8 if publish else 4) as response:
        if response.geturl() != url:
            raise ValueError('Unexpected audio source')
        if response.status == 204:
            return False
        return (response.status == 200 and
                response.headers.get_content_type() == 'audio/mpeg' and
                response.headers.get('X-Desk-Audio') in ('hit', 'stored') and
                1024 <= len(response.read(160001)) <= 160000)


class TradeWarmer:
    def __init__(self, trades, generate, catalog=read_program, cache=stored, clock=monotonic):
        self.trades, self.generate = trades, generate
        self.catalog, self.cache, self.clock = catalog, cache, clock
        self.day, self.lines = '', {}
        self.done, self.missing, self.retry = set(), set(), {}
        self.recent = set()
        self.refresh_at = 0
        self.changed = Event()
        self.checked_at = float('-inf')
        self.coverage = '0/0'

    def request_check(self):
        # The only input from a commit is a wake-up. The trusted catalog
        # remains the sole source of speakers, text and content IDs.
        self.changed.set()

    def wait_for_change(self, delay):
        if self.changed.wait(delay):
            self.changed.clear()
            # Coalesce bursts (e.g. several hosts settling one game).
            self.refresh_at = min(self.refresh_at, self.checked_at + 3)

    def refresh(self):
        now = self.clock()
        self.checked_at = now
        day, lines = self.catalog()
        if day != self.day:
            self.day, self.lines = day, {}
            self.done.clear()
            self.missing.clear()
            self.retry.clear()
            self.recent.clear()
        # Take the latest catalog as a whole. A revised price or reason gets
        # a new ID. Dropped lines and older standings leave the queue.
        self.done.intersection_update(lines)
        # A listener or another instance can finish a recording while
        # the live show has the model. Recheck a miss once per catalog
        # refresh, while keeping short retries off the network.
        self.missing.clear()
        self.retry = {k: t for k, t in self.retry.items() if k in lines}
        # A live segment can occupy more than one refresh interval.
        # Preserve new work across interruptions until storage confirms it.
        # On startup use the site's normal opener-first order.
        self.recent.intersection_update(lines)
        if self.lines:
            self.recent.update(lines.keys() - self.lines.keys())
        first = {k: v for k, v in lines.items() if k in self.recent}
        self.lines = {**first, **lines}
        self.trades.update(lines, now)
        self.refresh_at = now + (16 if lines else 45)
        self.coverage = f'{len(self.done)}/{len(lines)}'

    def step(self):
        if self.clock() >= self.refresh_at:
            self.refresh()
        now = self.clock()
        key = next((k for k in self.lines
                    if k not in self.done and now >= self.retry.get(k, 0)), None)
        if key is None:
            return max(.1, min(5, self.refresh_at-now))
        try:
            item = self.lines[key]
            verified_line(key, item)
            if key not in self.missing and not self.cache(key):
                self.missing.add(key)
            if key in self.missing:
                if not self.trades.prepare(key, item, self.generate):
                    return .25  # A foreground recording has priority.
                if not self.cache(key, publish=True):
                    raise IOError('Trade storage unavailable')
                self.missing.discard(key)
            self.done.add(key)
            self.recent.discard(key)
            self.retry.pop(key, None)
            self.coverage = f'{len(self.done)}/{len(self.lines)}'
            if len(self.done) == len(self.lines) or len(self.done) % 25 == 1:
                print('Trade audio ready', self.coverage, flush=True)
            return .05
        except Exception as exc:
            # One unavailable recording cannot stall the rest of the board.
            print('Trade audio deferred', type(exc).__name__, flush=True)
            self.retry[key] = self.clock()+60
            self.missing.discard(key)
            return 1

    def run(self, stop):
        while not stop.is_set():
            try:
                delay = self.step()
            except Exception as exc:
                print('Trade catalog deferred', type(exc).__name__, flush=True)
                delay = 16
            self.wait_for_change(delay)
