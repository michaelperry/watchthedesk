"""Read-only narration of published paper trades, isolated from the live cache."""
from concurrent.futures import Future
from collections import OrderedDict
from hashlib import sha256
import json
import re
from threading import Lock
from time import monotonic
from urllib.request import Request, urlopen

CATALOG = 'https://watchthedesk.com/desk/trade-lines'
KEY = re.compile(r'/trade/([0-9a-f]{64})\.mp3')
CAST = frozenset(('alex', 'claude', 'dot', 'muse', 'grok'))


def read_catalog():
    req = Request(CATALOG, headers={'Accept': 'application/json'})
    with urlopen(req, timeout=4) as response:
        if response.geturl() != CATALOG or response.headers.get_content_type() != 'application/json':
            raise ValueError('Unexpected program source')
        raw = response.read(524289)
    if len(raw) > 524288:
        raise ValueError('Invalid program')
    lines = json.loads(raw)['lines']
    if not isinstance(lines, dict):
        raise ValueError('Invalid program')
    return lines


class TradeAudio:
    def __init__(self, submit, catalog=read_catalog, clock=monotonic):
        self.submit = submit
        self.catalog, self.clock = catalog, clock
        self.lines, self.loaded = {}, float('-inf')
        self.guard = Lock()
        self.active = None
        self.ready = OrderedDict()

    def _produce(self, key):
        now = self.clock()
        if now - self.loaded >= (20 if key in self.lines else 5):
            self.loaded = now
            self.lines = {}
            self.lines = self.catalog()
        item = self.lines[key]
        if not isinstance(item, dict):
            raise ValueError('Invalid clip')
        who, text = item.get('who'), item.get('text')
        if (not isinstance(who, str) or who not in CAST or
                not isinstance(text, str) or not 0 < len(text) <= 185 or
                sha256((who+'\n'+text).encode()).hexdigest() != key):
            raise ValueError('Unpublished line')
        return self.submit(who, text).result()

    def clip(self, path):
        match = KEY.fullmatch(path)
        if not match:
            raise ValueError('Invalid trade clip')
        key = match[1]
        # Only one speculative job may share the cast's single inference
        # thread. Other listeners of that exact line join the same job.
        with self.guard:
            if key in self.ready:
                self.ready.move_to_end(key)
                return self.ready[key]
            first = self.active is None
            if first:
                self.active, self.job = key, Future()
            elif self.active != key:
                raise TimeoutError('Busy')
            job = self.job
        if first:
            try:
                clip = self._produce(key)
                with self.guard:
                    self.ready[key] = clip
                    if len(self.ready) > 48:
                        self.ready.popitem(last=False)
                job.set_result(clip)
            except Exception as exc:
                job.set_exception(exc)
            finally:
                with self.guard:
                    self.active = None
        return job.result(timeout=12)
