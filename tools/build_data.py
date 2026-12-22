import json,re
D='/tmp/dl/wak/package/dist/data/'
rows=json.load(open('/tmp/rows.json'));disc=json.load(open('/tmp/disc.json'))
s=open(D+'estimated-moons.js',encoding='utf8').read();est={}
for r in json.loads(re.sub(r',\s*\]',']',s[s.index('['):s.rindex(']')+1])): est[r[0]]=(r[3]/10,r[4])
gmtxt=open('/tmp/dl/wak/package/dist/stops.js').read();gm={k:float(v.replace('_','')) for k,v in re.findall(r'^    (\w+): ([\d_.e-]+),',gmtxt[:gmtxt.index('const ESCAPE')],re.M)}
out=[]
for r in rows:
    if r[4] in('orcus','quaoar','gonggong'): continue
    o=r[9];rad,rf=r[10],0
    if rad is None and r[0] in est and est[r[0]][0]: rad,rf=est[r[0]][0],1
    elif rad is not None and r[12]: rf=1
    d=disc.get(r[0]) or {}
    m=dict(id=r[0],n=r[1] or r[2],num=r[3],p=r[4],y=r[6],by=(r[7] or '').replace(' and ',' and ') or None,g=r[18],r=rad)
    if r[1] and r[2]: m['d']=r[2]
    if rf: m['est']=1
    if o:
        m['o']=[o[2],o[3],o[4],o[5],o[6],o[7],o[8],o[9] or 0,o[10] or 0]
        if len(o)>12: m['pole']=[o[12],o[13]]
    if r[0] in gm: m['gm']=gm[r[0]]
    if d.get('o'): m['why']=d['o']
    out.append(m)
json_lines='[\n'+',\n'.join(json.dumps(m,ensure_ascii=False,separators=(',',':')) for m in out)+'\n]\n'
open('/home/user/site/moons.json','w').write(json_lines)
t=open(D+'stars.js',encoding='utf8').read();t=t[t.index('`')+1:];t=t[:t.index('`')]
S=[]
for l in t.strip().split('\n'):
    f=l.split('|');mag=int(f[8])/100
    if mag<=5.6: S.append([round(int(f[4])/240/10,2),round(int(f[5])/3600,2),mag,int(f[9])/100 if f[9] else .5])
open('/home/user/site/stars.json','w').write('[\n'+',\n'.join(json.dumps(x,separators=(',',':')) for x in S)+'\n]\n')
import collections,os
print(len(out),collections.Counter(m['p'] for m in out),len(S),S[:2],sum(1 for m in out if not m['r']),[m['n'] for m in out if not m['r']][:12])
for k in ('valetudo','sycorax','neso','hippocamp','adrastea','s-2025-u-1'): print([m for m in out if m['id']==k])
big=sorted([m for m in out if m['r']],key=lambda m:-m['r']);print([(m['n'],m['r']) for m in big[:24]])
print({p:max((m['o'][0],m['n']) for m in out if m['p']==p and 'o' in m) for p in('jupiter','saturn','uranus','neptune')})
print({p:sum(1 for m in out if m['p']==p and 'o' in m and m['o'][4]>90 and 'pole' not in m) for p in('jupiter','saturn','uranus','neptune')})
print(sum(os.path.getsize('/home/user/site/'+f) for f in('moons.json','stars.json')))
