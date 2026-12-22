import numpy as np,os,sys
from PIL import Image,ImageEnhance,ImageOps
from multiprocessing import Pool
Image.MAX_IMAGE_PIXELS=None
W='/home/user/wak/textures/';H='/home/user/celestiaproject/celestiacontent/textures/';G='/tmp/dl/tg/package/example/';O='/home/user/site/'
def tint(im,rgb,k):  # colourise a grey map toward a published hue
    g=ImageOps.grayscale(im);return Image.blend(im,ImageOps.colorize(g,(8,6,5),(255,255,255),mid=rgb,midpoint=130),k)
def bright(im,b,c=1,s=1):
    im=ImageEnhance.Brightness(im).enhance(b);im=ImageEnhance.Contrast(im).enhance(c);return ImageEnhance.Color(im).enhance(s)
J={}
for i in 'mercury venus moon mars sun callisto europa enceladus tethys dione rhea iapetus mimas triton pluto charon titania oberon umbriel ariel miranda phobos deimos phoebe ceres vesta uranus'.split(): J[i]=(W+i+'-2048.webp',2048)
for i in 'jupiter ganymede saturn'.split(): J[i]=(H+'hires/'+i+'.jpg',4096 if i!='saturn' else 2048)
J['io']=(H+'hires/io.png',4096);J['titan']=(W+'titan-2048.webp',2048);J['neptune']=(H+'medres/neptune.jpg',2048)
J['earth']=(G+'img/earth-blue-marble.jpg',4096);J['earth-night']=(G+'img/earth-night.jpg',2048);J['earth-clouds']=(G+'clouds/clouds.png',2048)
for i in 'atlas epimetheus helene hyperion janus nix pandora prometheus telesto'.split(): J[i]=(H+'medres/'+i+'.jpg',1024 if i!='hyperion' else 2048)
for i in 'amalthea calypso daphnis hydra larissa metis pan proteus puck thebe'.split(): J[i]=(H+'lores/'+i+'.jpg',1024)
F={'uranus':lambda m:Image.blend(bright(m,1.0,.45,.42),Image.new('RGB',m.size,(178,220,224)),.45),'europa':lambda m:tint(bright(m,1.12,1.35),(176,150,122),.75),'enceladus':lambda m:bright(m,1.55,1.15,.6),'tethys':lambda m:bright(m,1.3,1.1,.7),'dione':lambda m:bright(m,1.2,1.1,.7),'rhea':lambda m:bright(m,1.2,1.1,.6),'triton':lambda m:bright(m,1.05,1.05,.55),'callisto':lambda m:tint(bright(m,1.7,1.1),(140,122,104),.7),'titan':lambda m:tint(bright(m,.95,.75),(196,140,66),.92),'ganymede':lambda m:bright(m,.95,1.25),'mars':lambda m:bright(m,1.05,1.05,.9),'venus':lambda m:bright(m,1.05),'moon':lambda m:bright(m,.95,1.15),'ariel':lambda m:bright(m,1.25,1.3),'umbriel':lambda m:bright(m,.9,1.25),'phoebe':lambda m:bright(m,1.1),'io':lambda m:bright(m,.98,1.2,1.35),'larissa':lambda m:bright(m,1.3),'metis':lambda m:tint(bright(m,1.3),(150,100,75),.7),'thebe':lambda m:tint(bright(m,1.3),(150,95,70),.7),'amalthea':lambda m:tint(m,(170,92,62),.8),'jupiter':lambda m:bright(m,.78,1.35,1.5),'saturn':lambda m:bright(m,.97,1.15,1.1)}
for i in 'epimetheus helene prometheus telesto calypso pandora janus daphnis'.split(): F[i]=lambda m:bright(m,.72,1.6)
SH=dict(phobos=(1,.877,.7),deimos=(1,.73,.64),hyperion=(1,.74,.57),amalthea=(1,.58,.51),janus=(1,.91,.75),epimetheus=(1,.88,.82),pan=(1,.9,.6),daphnis=(1,.86,.57),atlas=(1,.87,.46),prometheus=(1,.61,.41),pandora=(1,.78,.6),telesto=(1,.72,.6),calypso=(1,.61,.41),helene=(1,.87,.59),larissa=(1,.94,.78),nix=(1,.67,.62),hydra=(1,.71,.61),thebe=(1,.84,.72),metis=(1,.67,.57),saturn=(1,1,.902),jupiter=(1,1,.935),ceres=(1,1,.925),vesta=(1,.97,.8))
LON=dict(earth=20,moon=0,jupiter=-20,pluto=175,mars=-70,io=40,iapetus=20,mimas=-110,europa=90,charon=0,ganymede=170,neptune=140,saturn=0)
def sphere(im,i,n=400):
    a=np.asarray(im.resize((1600,800),Image.LANCZOS)).astype('float32')/255;a=a**2.2
    ax,_,az=SH.get(i,(1,1,1));N=n*2;r=.96
    y,x=np.mgrid[1:-1:N*1j,-1:1:N*1j].astype('float32');x/=r;y/=r*az
    q=1-x*x-y*y;m=q>0;z=np.sqrt(np.clip(q,0,1))
    t=np.radians(12);y2=y*np.cos(t)+z*np.sin(t);z2=z*np.cos(t)-y*np.sin(t)
    lat=np.arcsin(np.clip(y2,-1,1));lon=np.arctan2(x,z2)+np.radians(LON.get(i,0))
    u=((lon/(2*np.pi)+.5)%1*1599).astype(int);v=((.5-lat/np.pi)*799).clip(0,799).astype(int);c=a[v,u]
    L=np.array([-.55,.42,.72]);L/=np.linalg.norm(L)
    d=x*L[0]+y*L[1]+z*L[2];d=np.clip(d*1.1+.05,0,1)**.8*1.25+.012
    if i=='sun': d=.75+.5*z
    c=np.clip(c*d[...,None],0,1)**(1/2.2)
    out=np.dstack([c*255,(m*255)]).astype('uint8');return Image.fromarray(out,'RGBA').resize((n,n),Image.LANCZOS)
def run(i):
    p,w=J[i];im=Image.open(p)
    if i=='earth-clouds':
        im=im.convert('RGBA').resize((w,w//2),Image.LANCZOS);im.getchannel('A').save(O+f'tex/{i}.webp',quality=80);return i
    im=im.convert('RGB')
    if im.width>w: im=im.resize((w,w//2),Image.LANCZOS)
    if i in F: im=F[i](im)
    im.save(O+f'tex/{i}.webp',quality=84)
    if i=='earth-night':return i
    im.resize((512,256),Image.LANCZOS).save(O+f'sm/{i}.webp',quality=82);sphere(im,i).save(O+f'img/{i}.webp',quality=86);return i
if __name__=='__main__':
    with Pool(4) as P: print(P.map(run,list(J),chunksize=1).__len__())
    im=Image.open(W+'saturn-ring-2048.webp').convert('RGBA');im.resize((2048,4)).save(O+'tex/saturn-ring.png')
