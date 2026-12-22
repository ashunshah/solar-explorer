# Constellations: sky.json (stars with distances, stick figures, areas) and figure art in sky/.
# Stars: HYG database (CC BY-SA 4.0). Lines, names and art placement: Stellarium "modern" sky culture (CC BY-SA 4.0; art Free Art License). Borders: d3-celestial (BSD).
import csv, json, math, sys
from PIL import Image
HYG, SC, CEL, OUT = sys.argv[1:5]; R = math.pi / 180
sc = json.load(open(f'{SC}/index.json')); fine = {f['id']: f for f in json.load(open(f'{CEL}/constellations.bounds.json'))['features']}
S = {}; by = {}
for r in csv.DictReader(open(HYG)):
    if not r['hip'] or r['proper'] == 'Sol': continue
    h = int(r['hip']); d = float(r['dist']); s = dict(ra=float(r['ra']) * 15, de=float(r['dec']), m=float(r['mag']), bv=float(r['ci'] or .6), ly=d * 3.26156 if d < 90000 else 0, n=r['proper'], con=r['con'], ly_ok=d < 90000)
    if h not in S or s['m'] < S[h]['m']: S[h] = s
for h, s in S.items(): by.setdefault(s['con'], []).append(h)
def vec(ra, de): return (math.cos(de*R)*math.cos(ra*R), math.cos(de*R)*math.sin(ra*R), math.sin(de*R))
def area(rings):   # area on the sphere, by cutting each edge into short pieces: integral of sin(dec) d(ra)
    t = 0
    for ring in rings:
        for (a, b), (c, d) in zip(ring, ring[1:] + ring[:1]):
            q = (c - a + 180) % 360 - 180; t += sum(math.sin((b + (d - b) * (i + .5) / 40) * R) * q / 40 for i in range(40))
    return abs(t) * 180 / math.pi
out = {}; miss = []
for c in sc['constellations']:
    k = c['id'].split()[-1]; L = [[h for h in l if isinstance(h, int)] for l in c['lines']]; hs = []
    for l in L:
        for h in l:
            if h not in S: miss.append((k, h))
            elif h not in hs: hs.append(h)
    # members first in line order, then other stars of the constellation that the eye can see
    ex = sorted((h for h in by.get(k, []) if h not in hs and S[h]['m'] < 5.3), key=lambda h: S[h]['m'])[:60]
    v = [sum(x) for x in zip(*(vec(S[h]['ra'], S[h]['de']) for h in hs))]; n = math.sqrt(sum(x*x for x in v)); v = [x/n for x in v]
    f = [f for i, f in fine.items() if i[:3] == k]; A = 0
    for g in f:
        G = g['geometry']; P = [G['coordinates']] if G['type'] == 'Polygon' else G['coordinates']; A += sum(area([p[0]]) for p in P)
    o = dict(c=[round(math.degrees(math.atan2(v[1], v[0])) % 360, 2), round(math.degrees(math.asin(v[2])), 2)], a=round(A), l=[[hs.index(h) for h in l if h in hs] for l in L],
             s=[[round(S[h]['ra'], 2), round(S[h]['de'], 2), round(S[h]['m'], 2), round(S[h]['bv'], 2), round(S[h]['ly']), S[h]['n'], h] for h in hs + ex], n=len(hs))
    if 'image' in c:
        im = Image.open(f"{SC}/{c['image']['file']}").convert('L'); w, h0 = c['image']['size']; q = Image.open(f"{SC}/{c['image']['file']}"); print(k, q.mode, q.size, end='; ') if k in ('Aql', 'Ori') else 0
        q = q.convert('RGB'); q.resize((384, 384), Image.LANCZOS).save(f'{OUT}/sky/{k.lower()}.webp', quality=78, method=6)
        o['i'] = [[round(a['pos'][0] / w, 4), round(a['pos'][1] / h0, 4), round(S[a['hip']]['ra'], 2), round(S[a['hip']]['de'], 2)] for a in c['image']['anchors']]
    out[k.lower()] = o
# south pole region wraps: Octans and Ursa Minor contain a pole, so take what is left of the sphere
AREA = 'Hya 1303 Vir 1294 UMa 1280 Cet 1231 Her 1225 Eri 1138 Peg 1121 Dra 1083 Cen 1060 Aqr 980 Oph 948 Leo 947 Boo 907 Psc 889 Sgr 867 Cyg 804 Tau 797 Cam 757 And 722 Pup 673 Aur 657 Aql 652 Ser 637 Per 615 Cas 598 Ori 594 Cep 588 Lyn 545 Lib 538 Gem 514 Cnc 506 Vel 500 Sco 497 Car 494 Mon 482 Scl 475 Phe 469 CVn 465 Ari 441 Cap 414 For 398 Com 386 CMa 380 Pav 378 Gru 366 Lup 334 Sex 314 Tuc 295 Ind 294 Oct 291 Lep 290 Lyr 286 Crt 282 Col 270 Vul 268 UMi 256 Tel 252 Hor 249 Pic 247 PsA 245 Hyi 243 Ant 239 Ara 237 LMi 232 Pyx 221 Mic 210 Aps 206 Lac 201 Del 189 Crv 184 CMi 183 Dor 179 CrB 179 Nor 165 Men 153 Vol 141 Mus 138 Tri 132 Cha 132 CrA 128 Cae 125 Ret 114 TrA 110 Sct 109 Cir 93 Sge 80 Equ 72 Cru 68'.split()
for r, (k, a) in enumerate(zip(AREA[::2], AREA[1::2])): o = out[k.lower()]; abs(o['a'] - int(a)) > 6 and print('area', k, o['a'], a); o['a'] = int(a); o['rank'] = r + 1
print('missing', miss, 'total', sum(o['a'] for o in out.values()))
for k in ('ori', 'hya', 'cru', 'uma', 'umi', 'oct', 'ser', 'vir'): print(k, out[k]['a'], out[k]['c'], out[k]['n'], len(out[k]['s']))
json.dump(out, open(f'{OUT}/sky.json', 'w'), separators=(',', ':'), ensure_ascii=False)
