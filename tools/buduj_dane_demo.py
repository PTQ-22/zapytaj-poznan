import json,re,math,collections,sys
B='<lokalnie>/hackathon/'
s=json.load(open(B+'dane_publiczne/sewik_poznan.json'))
g=json.load(open(B+'dane_publiczne/rowery.geojson'))
old=json.load(open(B+'makieta2/data.json'))
p3=re.compile(r"^(\d+)\*(\d+)'(\d{3})$")
def conv(v):
    v=str(v); m=p3.match(v)
    if m:
        t=int(m.group(3))
        return None if t>=600 else int(m.group(1))+int(m.group(2))/60+t/36000
    try:
        f=float(v); return f if 10<f<60 else None
    except: return None
KX,KY=67900,111200
bx=(16.7333,17.0717,52.2919,52.5093)
BIKE={'IS101','IS201'}; SC={'IS240','IS241'}
ev=[]
for e in s:
    pj=set(e['poj'])
    if not pj&(BIKE|SC): continue
    x,y=conv(e['x']),conv(e['y'])
    if x is None or y is None or not(bx[0]<=x<=bx[1] and bx[2]<=y<=bx[3]): continue
    sev=max([{'RL':1,'RC':2,'ZM':3,'ZC':3}.get(o.get('obr'),0) for o in e['os']]+[0])
    ev.append(dict(x=x,y=y,yr=int(e['dt'][:4]),dt=e['dt'][:10],sc=0 if pj&BIKE else 1,bike=bool(pj&BIKE),sev=sev,ul=e['ul'],os=e['os'],poj=e['poj']))
print('zdarzenia z GPS',len(ev))
def lines(geom):
    c=geom['coordinates']
    return [c] if geom['type']=='LineString' else c if geom['type']=='MultiLineString' else []
def dseg(px,py,a,b):
    ax,ay=(a[0]-px)*KX,(a[1]-py)*KY; bx_,by_=(b[0]-px)*KX,(b[1]-py)*KY
    dx,dy=bx_-ax,by_-ay; L=dx*dx+dy*dy
    t=0 if L==0 else max(0,min(1,-(ax*dx+ay*dy)/L))
    return math.hypot(ax+t*dx,ay+t*dy)
cr=[]
for f in g['features']:
    if f['properties'].get('OPIS_NAZWA')!='Przejazd': continue
    ls=lines(f['geometry']); pts=[p for l in ls for p in l]
    if not pts: continue
    cr.append(dict(id=f['properties']['OBJECT_ID'],ls=ls,cx=sum(p[0] for p in pts)/len(pts),cy=sum(p[1] for p in pts)/len(pts),a=0,b=0,sa=0,sb=0))
print('przejazdy',len(cr))
grid=collections.defaultdict(list)
for i,c in enumerate(cr): grid[(int(c['cx']*500),int(c['cy']*800))].append(i)
for e in ev:
    if not e['bike']: continue
    best=None;bd=20
    gx,gy=int(e['x']*500),int(e['y']*800)
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for i in grid.get((gx+dx,gy+dy),[]):
                c=cr[i]
                d=min(dseg(e['x'],e['y'],l[k],l[k+1]) for l in c['ls'] for k in range(len(l)-1)) if any(len(l)>1 for l in c['ls']) else 99
                if d<=bd: bd=d;best=i
    if best is not None:
        c=cr[best]; e['cr']=c['id']; e['d']=bd
        if e['yr']<=2021: c['a']+=1; c['sa']+=e['sev']>=2
        else: c['b']+=1; c['sb']+=e['sev']>=2
hot=[c for c in cr if c['a']>=3]
print('>=3 wczesniej',len(hot),'z pozniejszym',sum(c['b']>0 for c in hot),'srednio',sum(c['b'] for c in hot)/len(hot))
low=[c for c in cr if 1<=c['a']<=2]; print('1-2 wczesniej',len(low),'srednio',sum(c['b'] for c in low)/len(low))
print('wszystkie zdarzenia rowerowe 2022-24 przypisane',sum(c['b'] for c in cr),'w hot',sum(c['b'] for c in hot))
sr=[e for e in ev if e.get('cr')==13503]
for e in sorted(sr,key=lambda e:e['dt']): print(e['dt'],round(e['d'],1),e['sev'],e['ul'],e['poj'])
def ctxof(c):
    o=[]
    for f in g['features']:
        for l in lines(f['geometry']):
            if any(math.hypot((p[0]-c['cx'])*KX,(p[1]-c['cy'])*KY)<260 for p in l):
                o.append([1 if f['properties'].get('OBJECT_ID')==c['id'] else 2 if f['properties'].get('OPIS_NAZWA')=='Przejazd' else 0,[[round(p[0],5),round(p[1],5)] for p in l]])
    return o
P=[]
for c in sorted(hot,key=lambda c:-(c['a']+c['b'])):
    E=sorted([e for e in ev if e.get('cr')==c['id']],key=lambda e:e['dt'])
    ul=collections.Counter(e['ul'].title() for e in E).most_common(2)
    name=' / '.join(u for u,_ in ul)
    if c['id']==13503: name='Rondo Śródka'
    P.append(dict(id=c['id'],n=name,c=[round(c['cx'],6),round(c['cy'],6)],a=c['a'],b=c['b'],sa=c['sa'],sb=c['sb'],
      zd=[[round(e['x'],6),round(e['y'],6),e['yr'],e['sev'],len(e['poj'])] for e in E],ctx=ctxof(c)))
    print(c['id'],name,c['a'],c['b'],c['sa'],c['sb'])
out=dict(osiedla=old['osiedla'],mieszkancy=old['mieszkancy'],
 zdarzenia=[[round(e['x'],5),round(e['y'],5),e['yr'],e['sc'],e['sev']] for e in ev],przejazdy=P)
json.dump(out,open(B+'demo/data.json','w'),ensure_ascii=False,separators=(',',':'))
import os;print(os.path.getsize(B+'demo/data.json'))
