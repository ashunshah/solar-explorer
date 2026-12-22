# Nebula photos: cropped web copies, thumbnails, and star-free versions used as the gas in the 3D views.
from PIL import Image, ImageFilter, ImageChops
import sys
SRC, OUT = sys.argv[1], sys.argv[2]
def load(f):
    a = Image.open(f'{SRC}/{f}.png').convert('RGBA'); b = Image.new('RGBA', a.size, (0, 0, 0, 255)); b.alpha_composite(a); return b.convert('RGB')
# source file, crop box in source pixels (None = all), thumbnail centre x,y and half-width as fractions of the crop, build a star-free copy?
N = {'orion-nebula': ('m42', (370, 120, 930, 680), (.47, .45, .36), 1), 'eagle-nebula': ('m16', (232, 206, 808, 782), (.5, .5, .32), 0),
     'carina-nebula': ('etaCarinae', (170, 60, 860, 750), (.5, .55, .38), 1), 'trifid-nebula': ('m20', (20, 40, 500, 520), (.46, .52, .36), 1),
     'horsehead-nebula': ('ic434', (90, 300, 450, 660), (.55, .5, .24), 1), 'rosette-nebula': ('n2244', None, (.5, .5, .46), 1),
     'pleiades': ('pleiades', (62, 62, 962, 962), (.52, .46, .42), 1), 'helix-nebula': ('n7293', None, (.48, .5, .34), 0),
     'cats-eye-nebula': ('n6543', None, (.5, .5, .3), 0), 'butterfly-nebula': ('n6302', (90, 90, 422, 422), (.52, .5, .36), 0)}
for k, (f, box, (cx, cy, r), gas) in N.items():
    im = load(f); im = im.crop(box) if box else im; w = im.width
    im.save(f'{OUT}/{k}.webp', quality=90, method=6)
    im.crop([int(v * w) for v in (cx - r, cy - r, cx + r, cy + r)]).resize((160, 160), Image.LANCZOS).save(f'{OUT}/t-{k}.webp', quality=84)
    if not gas: continue
    s = im.resize((512, 512), Image.LANCZOS); o = s
    for n in (9, 5): o = o.filter(ImageFilter.MinFilter(n)).filter(ImageFilter.MaxFilter(n)).filter(ImageFilter.GaussianBlur(2))
    m = ImageChops.difference(ImageChops.lighter(s, o), o).convert('L').point(lambda v: 255 if v > 26 else 0).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.5))
    Image.composite(o, s, m).save(f'{OUT}/{k}-gas.webp', quality=88, method=6)
