"""Records the texts that the site reads aloud: read-<n>.mp3 (several pages each), talk.mp3 (quiz phrases) and read.js.

Usage: python build_read.py folder_with_the_txt_files site_folder clips_folder kokoro-v1.0.onnx voices-v1.0.bin
Needs misaki, spacy and en_core_web_sm for turning text into phonemes; names use the table in names.txt.
Only sentences without a clip are recorded, so a changed sentence is recorded again by itself.
"""
import hashlib, json, re, subprocess, sys
from multiprocessing import Pool
from pathlib import Path

import build_say
from build_say import LEAD, start, voice

RATE, GAP, PER_PACK = 24000, .32, 16
EXTRA = {'Neil': 'nˈil', 'Michael': 'mˈIkəl', 'Perseverance': 'pˌɜɹsəvˈɪɹəns', 'Ingenuity': 'ˌɪnʤənˈuəti', 'Voyager': 'vˈYəʤəɹ', 'brightest': 'bɹˈItəst', 'colour': 'kˈʌləɹ', 'colours': 'kˈʌləɹz', 'colourful': 'kˈʌləɹfəl', 'Hubble': 'hˈʌbəl', 'Burney': 'bˈɜɹni'}


def table(path): return [l.split('|') for l in path.read_text().splitlines() if l and l[0] != '#']


# a text with ' / ' in it is a story: each part goes with one step on screen, so it is lit up as a whole
def sentences(text): return text.split(' / ') if ' / ' in text else re.findall(r'[^.!?]+[.!?]*', text)


def record(job):
    import numpy as np
    phonemes, target = job
    a, _ = build_say.kokoro.create(LEAD + phonemes, voice='af_heart', speed=.86, is_phonemes=True, trim=False)
    a = np.asarray(a, dtype=np.float32); w = RATE // 100
    e = np.sqrt(np.mean(a[:len(a) // w * w].reshape(-1, w) ** 2, axis=1)); quiet = e < .015 * e.max()
    # the first long silence after the counting is the gap before the sentence
    run = 0; best = (0, 0)
    for i, q in enumerate(quiet[:200]):
        run = run + 1 if q else 0
        if 80 < i - run + 1 < 180 and run > best[0]: best = (run, i + 1)
    assert best[0] >= 12, f'no clear gap: {phonemes}'
    end = np.flatnonzero(e > .008 * e.max())[-1] + 1
    a = a[max(0, best[1] - 3) * w:(end + 6) * w]; a = a * (.85 / np.abs(a).max()); a[:w] *= np.linspace(0, 1, w); a[-3 * w:] *= np.linspace(1, 0, 3 * w)
    Path(target).write_bytes((a * 32767).astype('<i2').tobytes())


def mp3(pcm):
    return subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '32k', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], input=pcm, capture_output=True, check=True).stdout


def main():
    from misaki import en
    src, site, clips = map(Path, sys.argv[1:4]); clips.mkdir(exist_ok=True)
    names = {r[0]: voice(r[1]) for r in table(src / 'names.txt')} | EXTRA
    find = re.compile(r"(?<![\w’'])(" + '|'.join(sorted(map(re.escape, names), key=len, reverse=True)) + r')(?!\w)')

    missing = set()

    def unknown(w): missing.add(w.text); return '', 1
    g2p = en.G2P(trf=False, british=False, fallback=unknown)
    say = lambda s: g2p(find.sub(lambda m: f'[{m[1]}](/{names[m[1]]}/)', s))[0]
    clip = lambda p: clips / (hashlib.sha1(p.encode()).hexdigest()[:16] + '.pcm')
    pages = {k: [(s.strip(), say(s.strip())) for s in sentences(t)] for k, t in table(src / 'read.txt')}
    talk = {k: say(t) for k, t in table(src / 'phrases.txt')}
    if missing: raise SystemExit(f'add a pronunciation for {sorted(missing)}')
    todo = sorted({p for v in pages.values() for _, p in v} | set(talk.values()), key=len, reverse=True)
    todo = [(p, str(clip(p))) for p in todo if not clip(p).exists()]; print(len(todo), 'to record', flush=True)
    if todo:
        with Pool(4, start, sys.argv[4:6]) as pool:
            for n, _ in enumerate(pool.imap_unordered(record, todo)):
                if n % 50 == 0: print(n, flush=True)
    for old in site.glob('read-*.mp3'): old.unlink()
    index, pack, n = {}, b'', 0; items = list(pages.items()); gap = b'\0\0' * int(GAP * RATE)
    for i, (k, v) in enumerate(items):
        pcm, at = b'\0\0' * int(.1 * RATE), []
        for _, p in v: at.append(round(len(pcm) / 2 / RATE, 2)); pcm += clip(p).read_bytes() + gap
        b = mp3(pcm); index[k] = [n, len(pack), len(pack) + len(b), [[s, t] for (s, _), t in zip(v, at)], round(len(pcm) / 2 / RATE, 2)]; pack += b
        if i % PER_PACK == PER_PACK - 1 or i == len(items) - 1: (site / f'read-{n}.mp3').write_bytes(pack); pack = b''; n += 1
    data, phrases = b'', {}
    for k, p in talk.items(): b = mp3(b'\0\0' * int(.05 * RATE) + clip(p).read_bytes() + b'\0\0' * int(.05 * RATE)); phrases[k] = [len(data), len(data) + len(b)]; data += b
    (site / 'talk.mp3').write_bytes(data)
    js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    (site / 'read.js').write_text('// Made by tools/build_read.py from tools/read.txt and tools/phrases.txt.\n// READ: page -> [number of its read-<n>.mp3, first byte, last byte, [[sentence, start in seconds], ...], length in seconds]. TALK: phrase -> bytes in talk.mp3\nconst READ = ' + js(index) + ';\nconst TALK = ' + js(phrases) + ';\n')


if __name__ == '__main__': main()
