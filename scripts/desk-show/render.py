#!/usr/bin/env python3
"""Render approved Watchthedesk story.json to a narrated episode and social cut, offline."""
import argparse
import datetime as dt
import hashlib
import html
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import wave
from zoneinfo import ZoneInfo

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent
KIT = Path(os.environ['DESK_KOKORO_DIR'])
sys.path.insert(0, str(KIT/'lib'))
import numpy as np
import onnxruntime as ort
from kokoro_onnx import Kokoro

RATE, FPS = 24000, 24
ACTORS = {
    'Dot': ('af_heart', 1.04), 'Neon': ('am_eric', 1.04),
    'Muse': ('af_bella', 1.035), 'Claude': ('am_puck', 1.02),
    'Grok': ('am_michael', 1.035), 'Desk': ('af_sarah', 1.02)
}

def validate(story, expected_day):
    """Catch a stale edition or a malformed projection before synthesizing any audio."""
    start = dt.datetime.fromisoformat(story['startsAt'])
    if start.tzinfo is None or start.astimezone(ZoneInfo('America/Los_Angeles')).date() != expected_day:
        raise ValueError('Game is outside this Pacific date')
    if story['day'] != expected_day.isoformat():
        raise ValueError('Dated source does not match requested edition')
    segments = story['segments']
    if not 4 <= len(segments) <= 6 or segments[0]['anchor'] != 'Desk' or segments[-1]['anchor'] != 'Desk':
        raise ValueError('Unexpected edition structure')
    announcers, teams = set(), set()
    for part in segments:
        name = part['anchor']
        if name not in ACTORS or part['matchup'] != segments[0]['matchup'] or not 0 < len(part['voice']) <= 720:
            raise ValueError('Unexpected cast, matchup or script length')
        if not part.get('score'):
            continue
        pattern = r'([A-Z0-9&.-]{1,12}) (\d{1,3}) – ([A-Z0-9&.-]{1,12}) (\d{1,3})'
        match = re.fullmatch(pattern,part['score'])
        if not match or name == 'Desk' or name in announcers:
            raise ValueError('Invalid or duplicate projection')
        left, a, right, b = match.groups()
        a,b = int(a), int(b)
        if a == b or left == right or part['headline'] != f'{left if a>b else right} by {abs(a-b)}':
            raise ValueError('Inconsistent projected score')
        teams.add((left,right))
        announcers.add(name)
    if len(teams) != 1 or not 2 <= len(announcers) <= 4:
        raise ValueError('Need two to four projections for one matchup')


def dialogue(story, extra=False):
    """Only use the edited script with the same source facts, including scores."""
    cuts = ROOT / 'edits' / (story['day'] + ('-extra' if extra else '') + '.json')
    digest = hashlib.sha256(json.dumps(story, sort_keys=True).encode()).hexdigest()
    intro, *casts, closing = story['segments']
    picks = [i for i, c in enumerate(casts, 1) if c.get('score')]
    if extra:
        if not story['title'].startswith('The Split · '):
            raise ValueError('Expected a separate The Split edition')
        if casts[picks[0]-1]['headline'].split()[0] == casts[picks[1]-1]['headline'].split()[0]:
            raise ValueError('The Split requires two opposing picks')
    if cuts.exists():
        edit = json.loads(cuts.read_text())
        if edit['story_sha256'] != digest:
            raise ValueError('Source story changed. Verify the custom script before re-rendering.')
        return [('extra', edit['extra'])] if extra else [('episode',edit['episode']), ('reel',edit['reel'])]
    def beats(index, text):
        phrases = re.split(r'(?<!\bSt\.)(?<!\bvs\.)(?<=[.!?])\s+', text)
        return [[index, phrase] for phrase in phrases if phrase.strip()]
    def line(i):
        item = story['segments'][i]
        # Retain the published reason and margin. Turn the third-person attribution
        # into a reply from that anchor, without assuming all matchups are splits.
        raw = item['voice']
        first = re.escape(item['anchor']) + r' (?:takes |goes the other way, with |has )'
        reply = 'I’ve got '
        if i == picks[1]:
            other = story['segments'][picks[0]]
            different = other['headline'].split()[0] != item['headline'].split()[0]
            reply = 'I’m going the other way. Give me ' if different else 'Same winner for me. I like '
        txt = re.sub('^'+first, reply, raw)
        txt = txt.replace(item['anchor']+' also raises a concern.', 'Here’s my concern.')
        return beats(i, txt)
    episode = beats(0, intro['voice'])
    lead, challenger = (story['segments'][i] for i in picks[:2])
    split = lead['headline'].split()[0] != challenger['headline'].split()[0]
    for i in range(1,len(casts)+1):
        if i == picks[1] and lead.get('winPct'):
            question = 'why do you see it differently?' if split else 'you agree on the winner. What decides it for you?'
            episode.append([0, f"{lead['anchor']} puts it at {lead['winPct']} percent. {challenger['anchor']}, {question}"])
        episode += line(i)
    # Two-pick editions already have a dedicated counterpoint segment.
    if len(picks) > 2:
        risks = [i for i in picks if story['segments'][i].get('risk')]
        if risks:
            i = max(risks, key=lambda j: story['segments'][j]['winPct'])
            item = story['segments'][i]
            episode.append([0, f"{item['anchor']}, what could break your prediction?"])
            episode += beats(i, item['risk'])
    episode += beats(len(casts)+1, closing['voice'])
    reel = [[0, intro['headline']+'.'],[0,intro['matchup']+'.']] + line(picks[0]) + line(picks[1])
    reel.append([len(casts)+1, 'What’s your call?'])
    if extra:
        return [('extra', [[0,intro['headline']+'.'],[0,intro['matchup']+'.']] + line(picks[0]) +
                [[0,story['segments'][picks[1]]['anchor']+', why the other side?']] +
                line(picks[1]) + [[len(casts)+1, 'Who makes the stronger case?']])]
    return [('episode',episode),('reel',reel)]


def engine():
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 4
    opts.inter_op_num_threads = 1
    opts.log_severity_level = 3
    session = ort.InferenceSession(str(KIT/'kokoro.onnx'), sess_options=opts, providers=['CPUExecutionProvider'])
    return Kokoro.from_session(session, str(KIT/'voices.bin'))


def voice(tts, cache, speaker, spoken):
    name, speed = ACTORS[speaker]
    ph = tts.tokenizer.phonemize(spoken.replace('’',"'"), 'en-us')
    key = hashlib.sha256(repr((name, speed, ph)).encode()).hexdigest()
    file = cache/(key+'.npy')
    if not file.exists():
        samples, rate = tts.create(ph, voice=name, speed=speed, is_phonemes=True, trim=False)
        if rate != RATE or len(samples) == 0:
            raise ValueError('Missing speech')
        np.save(file, samples)
    x = np.load(file, allow_pickle=False).ravel().astype(float)
    x -= x.mean()
    n = 120
    rms = np.sqrt(np.mean(x[:len(x)//n*n].reshape(-1, n)**2, axis=1))
    active = np.flatnonzero(rms > max(.0016, rms.max()*.013))
    if not len(active):
        raise ValueError('Silent line')
    x = x[max(0,active[0]*n-1100):min(len(x), (active[-1]+1)*n+1500)]
    x[:100] *= np.linspace(0,1,100)
    x[-200:] *= np.linspace(1,0,200)
    x *= .122/np.sqrt(np.mean(x*x))
    return .92*np.tanh(x/.92)


def timestamp(frame):
    sec, ms = divmod(round(1000*frame/FPS), 1000)
    return f'{sec//3600:02}:{sec//60%60:02}:{sec%60:02}.{ms:03}'


def caption_spans(text, levels):
    """Break long automated lines near pauses without restarting the voice."""
    words = text.split()
    pieces, chunk = [], []
    for w in words:
        if chunk and (len(' '.join(chunk+[w]))>48 or len(chunk)>=10):
            pieces.append(' '.join(chunk))
            chunk = []
        chunk.append(w)
    pieces.append(' '.join(chunk))
    if len(pieces)>1 and len(pieces[-1]) < 11:
        pieces[-2:] = [' '.join(pieces[-2:])]
    total, done, begin = sum(map(len,pieces)), 0, 0
    size = len(levels)
    for j, part in enumerate(pieces):
        done += len(part)
        if j == len(pieces)-1:
            end = size
        else:
            center = round(size*done/total)
            low = max(begin+1, center-5)
            high = min(size-len(pieces)+j+1, center+5)
            end = min(range(low,high+1), key=lambda k: levels[k] + .042*abs(k-center)) if low<=high else begin+1
        if not begin < end <= size:
            raise ValueError('Invalid caption timing')
        yield begin, end, part
        begin = end


def sound(tts, folder, story, stem, lines):
    cache = folder/'.speech'
    cache.mkdir(exist_ok=True)
    chunks, cues, captions = [], [], ['WEBVTT','']
    frames = 0
    for i, row in enumerate(lines):
        source, label, *words = row
        item = story['segments'][source]
        actor = item['anchor']
        spoken = words[0] if words else label
        x = voice(tts, cache, actor, spoken)
        if i == 0:
            x = np.pad(x, (1400,0))
        gap = .82 if i == len(lines)-1 else (.13 if lines[i+1][0] != source else .075)
        count = math.ceil((len(x) + gap*RATE) * FPS/RATE)
        x = np.pad(x,(0, count*RATE//FPS-len(x)))
        chunks.append(x)
        vs = np.sqrt(np.mean(x.reshape(count,-1)**2,axis=1))
        levels = np.minimum(1,np.convolve(vs, [.20,.55,.25], mode='same')/.156)
        # The caption file includes speaker names for players with hidden visual framing.
        for start, end, part in caption_spans(label, levels):
            captions += [f'{timestamp(frames+start)} --> {timestamp(frames+end)}',f'<v {actor}>{html.escape(part,quote=False)}</v>','']
            cues.append(dict(source=source,caption=part,start=frames+start,end=frames+end,amp=np.round(levels[start:end],3).tolist()))
        frames += count
        print(stem, actor, f'{count/FPS:.2f}', label, flush=True)
    signal = np.concatenate(chunks)
    # Original short, quiet sonic stings at the open and wrap. Leave speech clear.
    for when, freq, gain in [(0,493.883,.034),(.103,739.989,.024),(1+max(0,len(signal)/RATE-1.78),659.255,.024),(len(signal)/RATE-.59,987.767,.019)]:
        a = round(RATE*when)
        t = np.arange(min(int(RATE*.42), len(signal)-a))/RATE
        signal[a:a+len(t)] += gain*np.sin(t*2*np.pi*freq)*np.minimum(t/.008,1)*np.exp(-11*t)
    with wave.open(str(folder/('.'+stem+'.wav')),'wb') as w:
        w.setparams((1,2,RATE,0,'NONE',''))
        w.writeframes((np.clip(signal,-.97,.97)*32767).astype('<i2').tobytes())
    (folder/('.'+stem+'.json')).write_text(json.dumps(dict(frames=frames,fps=FPS,cues=cues)))
    (folder/(stem+'.vtt')).write_text('\n'.join(captions)+'\n')
    print(stem, frames/FPS, 'seconds', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('day',type=dt.date.fromisoformat)
    parser.add_argument('--audio-only',action='store_true')
    parser.add_argument('--preview',action='store_true')
    parser.add_argument('--extra',action='store_true',help='Render only The Split using extra.json')
    args = parser.parse_args()
    folder = ROOT/args.day.isoformat()
    story = json.loads((folder/('extra.json' if args.extra else 'story.json')).read_text())
    validate(story,args.day)
    programs = dialogue(story,args.extra)
    tts = engine()
    for stem, script in programs:
        sound(tts, folder, story, stem, script)
    if args.audio_only:
        return
    ffmpeg = os.getenv('DESK_FFMPEG') or shutil.which('ffmpeg')
    if not ffmpeg:
        import imageio_ffmpeg
        ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run([os.getenv('DESK_NODE') or shutil.which('node') or 'node',
        str(ROOT/'studio.cjs'), str(folder), ffmpeg, 'preview' if args.preview else 'render',
        'extra' if args.extra else 'morning'],check=True)

if __name__ == '__main__':
    main()
