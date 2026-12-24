"""Makes the spoken names from names.txt: say.mp3 (every recording, one after another) and say.js (spelling, start and end byte of each).

Usage: python build_say.py names.txt site_folder clips_folder kokoro-v1.0.onnx voices-v1.0.bin
Only names without a clip in clips_folder are recorded. To redo one, change it in names.txt and delete its clip.
Voice: Kokoro-82M (Apache 2.0) through kokoro-onnx, fed phonemes, not spelling, so that it can't guess wrongly.
"""
import json, re, subprocess, sys, unicodedata
from multiprocessing import Pool
from pathlib import Path

VOWELS = {'ɔːr': 'or', 'ɑːr': 'ar', 'ɜːr': 'ur', 'ɛər': 'air', 'ɪər': 'eer', 'ʊər': 'oor', 'ər': 'ur', 'iː': 'ee', 'uː': 'oo', 'ɔː': 'aw', 'ɑː': 'ah',
          'eɪ': 'ay', 'aɪ': 'eye', 'oʊ': 'oh', 'aʊ': 'ow', 'ɔɪ': 'oy', 'æ': 'a', 'ɛ': 'e', 'ɪ': 'i', 'ɒ': 'o', 'ʌ': 'u', 'ʊ': 'oo', 'ə': 'uh'}
SHORT = {'æ', 'ɛ', 'ɪ', 'ɒ', 'ʌ', 'ʊ'}
PLAIN_Y = {'m', 'fl', 'sk', 'sp', 'tr', 'pr', 'kr', 'str', 'fr'}  # MY, SKY; elsewhere RYE, NYE
CONS = {'dʒ': 'j', 'tʃ': 'ch', 'ʃ': 'sh', 'θ': 'th', 'ð': 'th', 'ŋ': 'ng', 'ɡ': 'g', 'j': 'y'}
ONSETS = {'pl', 'pr', 'bl', 'br', 'tr', 'dr', 'kl', 'kr', 'kw', 'ɡl', 'ɡr', 'fl', 'fr', 'θr', 'sp', 'st', 'sk', 'sm', 'sn', 'sl', 'str', 'skr', 'spr', 'kj', 'bj', 'mj', 'fj', 'pj', 'ɡj', 'tw'}
TOKEN = re.compile('|'.join(sorted(VOWELS, key=len, reverse=True)) + '|dʒ|tʃ|[ˈˌ]|.')
# Kokoro writes the long vowels and r in its own way, and puts the stress mark right before the vowel
VOICE = {'ɔːr': 'ɔɹ', 'ɑːr': 'ɑɹ', 'ɜːr': 'ɜɹ', 'ɛər': 'ɛɹ', 'ɪər': 'ɪɹ', 'ʊər': 'ʊɹ', 'ər': 'əɹ', 'iː': 'i', 'uː': 'u', 'ɔː': 'ɔ', 'ɑː': 'ɑ', 'eɪ': 'A', 'aɪ': 'I',
         'oʊ': 'O', 'aʊ': 'W', 'ɔɪ': 'Y', 'ɒ': 'ɑ', 'dʒ': 'ʤ', 'tʃ': 'ʧ', 'r': 'ɹ'}


def syllables(word):
    """Split one word of IPA into [stress, onset, vowel, coda] lists."""
    parts, stress, cons = [], '', []
    marked = False
    for t in TOKEN.findall(word):
        if t in 'ˈˌ':
            stress, marked = t, True
            if parts: parts[-1][3] += cons; cons = []
        elif t in VOWELS:
            if parts and not marked:
                cut = 0 if len(cons) <= 1 else len(cons) - 1
                while cut > 0 and ''.join(cons[cut - 1:]) in ONSETS: cut -= 1
                if len(cons) and cut == 0 and parts[-1][2] in SHORT and parts[-1][0]: cut = 1
                parts[-1][3] += cons[:cut]; cons = cons[cut:]
            parts.append([stress, cons, t, []]); stress, cons, marked = '', [], False
        else: cons.append(t)
    parts[-1][3] += cons
    return parts


def respell(ipa):
    words = []
    for w in ipa.split():
        out = []
        for stress, on, v, coda in syllables(w):
            o, c, s = ''.join(CONS.get(x, x) for x in on), ''.join(CONS.get(x, x) for x in coda), VOWELS[v]
            if v == 'aɪ' and o: s, c = ('i' + c + 'e', '') if c else ('y' if o in PLAIN_Y else 'ye', '')
            if v == 'ə' and c: s = 'u'
            if v == 'ɒ' and not c: s = 'ah'
            if v in ('ɛ', 'ɪ') and not c: s += 'h'
            t = o + s + c
            out.append(t.upper() if stress == 'ˈ' else t)
        words.append('-'.join(out))
    return ' '.join(words)


def voice(ipa):
    out = []
    for w in ipa.split():
        out.append(''.join(''.join(VOICE.get(x, x) for x in on) + st + VOICE.get(v, v) + ''.join(VOICE.get(x, x) for x in co) for st, on, v, co in syllables(w)))
    return ' '.join(out)


def slug(name):
    s = unicodedata.normalize('NFD', name.lower().replace('*', ' star').replace('ʻ', '').replace('’', ''))
    return re.sub(r'[^a-z0-9]+', '-', ''.join(c for c in s if not unicodedata.combining(c))).strip('-')


LEAD = 'wˈʌn, tˈu, θɹˈi. '  # Kokoro adds a stray sound before a lone word, so it counts to three first and that part is cut off


def start(model, voices):
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    global kokoro
    o = ort.SessionOptions(); o.intra_op_num_threads = 1
    kokoro = Kokoro.from_session(ort.InferenceSession(model, o, providers=['CPUExecutionProvider']), voices)


def record(job):
    import numpy as np
    ipa, target = job
    a, rate = kokoro.create(LEAD + voice(ipa) + '.', voice='af_heart', speed=.8, is_phonemes=True, trim=False)
    a = np.asarray(a, dtype=np.float32); w = rate // 100
    e = np.sqrt(np.mean(a[:len(a) // w * w].reshape(-1, w) ** 2, axis=1)); quiet = e < .015 * e.max()
    # the longest silence after the counting is the gap before the name
    best, run = (0, 0), 0
    for i, q in enumerate(quiet):
        run = run + 1 if q else 0
        if 90 < i - run + 1 < 190 and run > best[0]: best = (run, i + 1)
    assert best[0] >= 15, f'no clear gap: {target}'
    end = np.flatnonzero(e > .008 * e.max())[-1] + 1
    a = a[max(0, best[1] - 3) * w:(end + 8) * w]
    a *= .89 / np.abs(a).max(); n = int(.03 * rate); a[-n:] *= np.linspace(1, 0, n); a[:w] *= np.linspace(0, 1, w)
    a = np.concatenate([np.zeros(int(.06 * rate), np.float32), a, np.zeros(int(.1 * rate), np.float32)])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '48k', target], input=a.tobytes(), check=True)


def main():
    src, site = Path(sys.argv[1]), Path(sys.argv[2])
    names = [l.split('|') for l in src.read_text().splitlines() if l and l[0] != '#']
    say = {r[0]: r[2] if len(r) > 2 else respell(r[1]) for r in names}
    assert len(say) == len(names) == len({slug(n) for n in say}), 'a name is listed twice'
    clips = Path(sys.argv[3]); clips.mkdir(exist_ok=True); clip = lambda r: clips / (slug(r[0]) + '.mp3')
    todo = [(r[1], str(clip(r))) for r in names if not clip(r).exists()]
    if todo:
        with Pool(4, start, sys.argv[4:6]) as pool:
            for _ in pool.imap_unordered(record, todo): pass
    data, index = b'', {}
    for r in names:
        # bare frames, without the headers that ffmpeg adds to each file
        b = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(clip(r)), '-c', 'copy', '-write_xing', '0', '-id3v2_version', '0', '-f', 'mp3', '-'], capture_output=True, check=True).stdout
        index[r[0]] = [say[r[0]], len(data), len(data) + len(b)]; data += b
    (site / 'say.mp3').write_bytes(data)
    (site / 'say.js').write_text('// How to say each name, and where its recording is in say.mp3. Made by tools/build_say.py from tools/names.txt\nconst SAY = ' + json.dumps(index, ensure_ascii=False, separators=(',', ':')) + ';\n')


if __name__ == '__main__': main()
