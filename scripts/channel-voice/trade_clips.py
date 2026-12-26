"""Read-only narration of published paper trades, isolated from the live cache."""
from concurrent.futures import ThreadPoolExecutor
from collections import OrderedDict
from hashlib import sha256
import json
import re
from threading import Lock
from time import monotonic
from urllib.request import Request, urlopen
from presenters import LEAD_SUFFIX, PRESENTERS, presenter_name

CATALOG = 'https://watchthedesk.com/desk/trade-lines'
KEY = re.compile(r'/trade/([0-9a-f]{64})' + LEAD_SUFFIX + r'\.mp3(\?prepared=1)?')
CAST = frozenset(('alex', 'claude', 'dot', 'muse', 'grok'))


def with_presenter(line, lead):
    """Only a published lead line or a direct handoff can vary by viewer."""
    who, text = line
    if not lead:
        return line
    if lead not in PRESENTERS:
        raise ValueError('Unknown presenter')
    if who == 'alex':
        return lead, text
    if text.startswith('Alex,'):
        return who, presenter_name(lead) + text[4:]
    raise ValueError('Not a lead line')


def read_program():
    req = Request(CATALOG, headers={'Accept': 'application/json', 'Cache-Control': 'no-cache'})
    with urlopen(req, timeout=4) as response:
        if response.geturl() != CATALOG or response.headers.get_content_type() != 'application/json':
            raise ValueError('Unexpected program source')
        raw = response.read(524289)
    if len(raw) > 524288:
        raise ValueError('Invalid program')
    program = json.loads(raw)
    if (not isinstance(program.get('lines'), dict) or
            not re.fullmatch(r'\d{4}-\d\d-\d\d', program.get('day', ''))):
        raise ValueError('Invalid program')
    return program['day'], program['lines']


def read_catalog():
    return read_program()[1]


def verified_line(key, item):
    if not isinstance(item, dict):
        raise ValueError('Invalid clip')
    who, text = item.get('who'), item.get('text')
    if (not isinstance(who, str) or who not in CAST or
            not isinstance(text, str) or not 0 < len(text) <= 185 or
            sha256((who+'\n'+text).encode()).hexdigest() != key):
        raise ValueError('Unpublished line')
    return who, text


class TradeAudio:
    def __init__(self, submit, catalog=read_catalog, clock=monotonic):
        self.submit = submit
        self.catalog, self.clock = catalog, clock
        self.lines, self.loaded = {}, float('-inf')
        self.guard = Lock()
        self.serial = ThreadPoolExecutor(max_workers=1, thread_name_prefix='trade-queue')
        self.pending = {}
        self.ready = OrderedDict()

    def update(self, lines, checked):
        with self.guard:
            if checked >= self.loaded:
                self.loaded, self.lines = checked, lines

    def _produce(self, key, lead):
        now = self.clock()
        with self.guard:
            refresh = now - self.loaded >= (20 if key in self.lines else 5)
        if refresh:
            self.update({}, now)
            self.update(self.catalog(), now)
        who, text = with_presenter(verified_line(key, self.lines[key]), lead)
        return self.submit(who, text).result()

    def remember(self, key, clip):
        with self.guard:
            self.ready[key] = clip
            self.ready.move_to_end(key)
            if len(self.ready) > 128:
                self.ready.popitem(last=False)

    def prepare(self, key, item, generate):
        who, text = verified_line(key, item)
        with self.guard:
            if key in self.ready:
                return True
            if self.pending:
                return False
        clip = generate(who, text)
        if clip is None:
            return False
        self.remember(key, clip)
        return True

    def _render(self, key, receipt, lead):
        try:
            clip = self._produce(receipt, lead)
            self.remember(key, clip)
            return clip
        finally:
            with self.guard:
                self.pending.pop(key, None)

    def clip(self, path):
        match = KEY.fullmatch(path)
        if not match:
            raise ValueError('Invalid trade clip')
        receipt, lead, prepared = match.groups()
        key = (receipt, lead) if lead else receipt
        # Two selections can wait behind the current recording. Submit only
        # one at a time to the shared voice model so a new live cue can cut
        # in between them. Requests for the same line share a single job.
        with self.guard:
            if key in self.ready:
                self.ready.move_to_end(key)
                return self.ready[key]
            # A retiring process may ask the website to collect a clip
            # that lives in its own memory. On a replacement process this
            # must be an immediate miss, never a new foreground request.
            if prepared:
                return None
            if key not in self.pending:
                if len(self.pending) >= 3:
                    raise TimeoutError('Busy')
                self.pending[key] = self.serial.submit(self._render, key, receipt, lead)
            job = self.pending[key]
        return job.result(timeout=9)
