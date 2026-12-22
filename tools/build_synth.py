import numpy as np,sys
sys.path.insert(0,'/home/user')
import build_img as B
from PIL import Image
def fbm(P,seed,o=6,f0=1.5):
    R=np.random.default_rng(seed);out=0;amp=1;f=f0
    for _ in range(o):
        g=R.random((32,32,32)).astype('float32');q=P*f+7;i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);s=0
        for a in(0,1):
            for b in(0,1):
                for c in(0,1):
                    s=s+g[(i[...,0]+a)%32,(i[...,1]+b)%32,(i[...,2]+c)%32]*(t[...,0] if a else 1-t[...,0])*(t[...,1] if b else 1-t[...,1])*(t[...,2] if c else 1-t[...,2])
        out=out+amp*(s-.5);amp*=.55;f*=2.1
    return out
w,h=1024,512
lon=(np.arange(w)/w*2-1)*np.pi;lat=(.5-(np.arange(h)+.5)/h)*np.pi
lo,la=np.meshgrid(lon,lat);P=np.dstack([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)]).astype('float32')
def make(i,rgb,seed,cr,amp,ax=(1,1,1),patch=None):
    H=fbm(P,seed);v=1+amp*H
    R=np.random.default_rng(seed+9)
    for k in range(cr):
        c=R.normal(size=3);c/=np.linalg.norm(c);r=.03+.16*R.random()**4
        d=np.arccos(np.clip(P@c.astype('float32'),-1,1))/r
        side=(P@np.cross(c,[.3,.9,.2]).astype('float32'))/r
        v+=np.where(d<1,.22*side*(d)-.07,0)+.10*np.exp(-((d-1.03)/.13)**2)
    c=np.array(rgb)[None,None]/255*v[...,None]
    if patch: m=1/(1+np.exp(-(H-.12)*22));c=c*(1-m[...,None]*.6)+np.array(patch)/255*m[...,None]*.6
    im=Image.fromarray((np.clip(c,0,1)*255).astype('uint8'));B.SH[i]=ax
    im.save(B.O+f'tex/{i}.webp',quality=84);im.resize((512,256),Image.LANCZOS).save(B.O+f'sm/{i}.webp',quality=80);B.sphere(im,i).save(B.O+f'img/{i}.webp',quality=86)
make('haumea',(205,207,212),3,25,.28,(1,.62,.44),(150,95,80));make('makemake',(196,140,104),5,18,.35,(1,1,.99),(225,200,175));make('eris',(214,212,206),8,30,.22)
make('rock',(140,130,120),11,90,.5,(1,.82,.74));make('dysnomia',(120,116,112),15,60,.4)
