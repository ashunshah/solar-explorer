# Photos for the deep-space section: web copies, thumbnails, and flattened "face-on" versions used to place the 3D galaxy particles.
from PIL import Image, ImageFilter, ImageChops
import math, sys
SRC, OUT = sys.argv[1], sys.argv[2]
def load(f):
    a = Image.open(f'{SRC}/{f}.png').convert('RGBA'); b = Image.new('RGBA', a.size, (0, 0, 0, 255)); b.alpha_composite(a); return b.convert('RGB')
PHOTOS = {'andromeda': 'm31', 'triangulum': 'm33', 'sombrero': 'm104', 'centaurus-a': 'n5128', 'm83': 'm83', 'antennae': 'n4038-9', 'cartwheel': 'p2248', 'black-eye': 'm64', 'spanish-dancer': 'n1566', 'veil': 'n6960', 'rcw-86': 'rcw86', 'pencil': 'n2736'}
CROP = {'sombrero': .3, 'black-eye': .36, 'm83': .3, 'centaurus-a': .34, 'antennae': .36, 'triangulum': .4, 'spanish-dancer': .42, 'andromeda': .4}
MID = {}
# centre x,y and visible semi-major axis as fractions of the image; position angle (north to east) and tilt in degrees
DISC = {'triangulum': (.513, .487, .42, 58, 54), 'm83': (.504, .487, .30, 45, 24), 'black-eye': (.491, .487, .36, 112, 60), 'spanish-dancer': (.483, .478, .38, 30, 31), 'cartwheel': (.665, .63, .33, 125, 40)}
for k, f in PHOTOS.items():
    im = load(f); im.save(f'{OUT}/{k}.webp', quality=88, method=6)
    w = im.width; cx, cy = (DISC[k][0], DISC[k][1]) if k in DISC else (.5, .48); r = CROP.get(k, .47)
    im.crop([int(v * w) for v in (cx - r, cy - r, cx + r, cy + r)]).resize((160, 160), Image.LANCZOS).save(f'{OUT}/t-{ {"veil": "veil-nebula", "pencil": "vela-pencil"}.get(k, k)}.webp', quality=84)
    if k not in DISC: continue
    cx, cy, a, pa, inc = DISC[k]; n = 512
    s = im.filter(ImageFilter.MinFilter(5 if w >= 1024 else 3)).filter(ImageFilter.MaxFilter(5 if w >= 1024 else 3)).filter(ImageFilter.MedianFilter(5 if w >= 512 else 3))   # drop foreground stars
    # output (u,v) face-on, u along the major axis -> image offset
    t = math.radians(pa); mj = (-math.sin(t), -math.cos(t)); mn = (-mj[1], mj[0]); c = math.cos(math.radians(inc)); q = 2 * a * w / n
    A = (mj[0] * q, mn[0] * c * q); B = (mj[1] * q, mn[1] * c * q)
    d = s.transform((n, n), Image.AFFINE, (A[0], A[1], cx * w - (A[0] + A[1]) * n / 2, B[0], B[1], cy * w - (B[0] + B[1]) * n / 2), Image.BICUBIC)
    m = Image.radial_gradient('L').resize((n, n)).point(lambda v: 255 if v < 150 else max(0, int(255 * (180 - v) / 30)))    # fade at the rim
    Image.composite(d, Image.new('RGB', (n, n)), m).save(f'{OUT}/{k}-disc.webp', quality=88)
