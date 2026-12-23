"""Read-only narration of published paper trades, isolated from the live cache."""
from concurrent.futures import ThreadPoolExecutor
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
        self.serial = ThreadPoolExecutor(max_workers=1, thread_name_prefix='trade-queue')
        self.pending = {}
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

    def _render(self, key):
        try:
            clip = self._produce(key)
            with self.guard:
                self.ready[key] = clip
                if len(self.ready) > 48:
                    self.ready.popitem(last=False)
            return clip
        finally:
            with self.guard:
                self.pending.pop(key, None)

    def clip(self, path):
        match = KEY.fullmatch(path)
        if not match:
            raise ValueError('Invalid trade clip')
        key = match[1]
        # Two selections can wait behind the current recording. Submit only
        # one at a time to the shared voice model so a new live cue can cut
        # in between them. Requests for the same line share a single job.
        with self.guard:
            if key in self.ready:
                self.ready.move_to_end(key)
                return self.ready[key]
            if key not in self.pending:
                if len(self.pending) >= 3:
                    raise TimeoutError('Busy')
                self.pending[key] = self.serial.submit(self._render, key)
            job = self.pending[key]
        return job.result(timeout=9)
