# offline only, never loaded by the game. Turns the fetched map into src/environment/real.js; run after fetch.py b, land and infrastructure
# real map -> game frame. Streets keep their real shape and width; only the middle of long straights is taken out
from lib import *
import json,collections
CX,CZ=266,-92
sg0,sg1=(-154,198),(-232,565);v0,v1=(-409,689),(-825,334)
def U(a,b):l=math.dist(a,b);return((b[0]-a[0])/l,(b[1]-a[1])/l,l)
us=U(sg0,sg1);uv=U(v0,v1);SGC=[(5,45),(207,287)];VC=[(290,460)] # metres cut out of each straight
def fr(p,a,u):x,z=p[0]-a[0],p[1]-a[1];return x*u[0]+z*u[1],-x*u[1]+z*u[0] # along, right
def cut(t,C):
    s=0
    for a,b in C:
        if t>=b:s+=b-a
        elif t>a:return None
    return s
def mp(p,force=None):
    ts,os_=fr(p,sg0,us);tv,ov=fr(p,v0,uv)
    ds=abs(os_) if ts<us[2]+30 else 1e9;dv=abs(ov) if tv>-20 else 1e9
    inV=force=='v' or (force is None and ((dv<290 and ov<290 and tv>-20 and p[1]>150 and not ds<95) ))
    a=cut(ts,SGC) if not inV else 120
    if a is None:return None
    x,z=p[0]-us[0]*a,p[1]-us[1]*a
    if inV or (p[1]>620 and tv>-60 and False):
        c=cut(tv,VC)
        if c is None:return None
        x-=uv[0]*c;z-=uv[1]*c
    return(x+CX,z+CZ)
R0=[(-60,-101),(0,-104),(62,-95),(112,-64),(138,-22),(140,22),(124,68),(98,96),(55,109),(-31,109),(-66,115),(-105,135),(-143,174)]
R=[(x+CX,z+CZ) for x,z in R0]
for t in(47,110,165,200,290,330,375):R.append(mp((sg0[0]+us[0]*t,sg0[1]+us[1]*t)))
for p in((-248,590),(-256,628),(-272,656),(-300,684),(-334,713),(-362,718),(-392,703)):R.append((p[0]-us[0]*120+CX,p[1]-us[1]*120+CZ))
for t in(20,90,170,225):R.append(mp((v0[0]+uv[0]*t,v0[1]+uv[1]*t),'v'))
TAIL=[(-311,330),(-333,341),(-358,350),(-390,346),(-422,334),(-446,325),(-460,312),(-461,296),(-440,267),(-416,236),(-402,203),(-409,189),(-425,181),(-450,181),(-485,187),(-583,206)]
L=shapely.LineString([(10,-171),(110,-182)]+R+TAIL);print('section',round(L.length),[tuple(round(v) for v in p) for p in R])
def polys(g):return [g] if g.geom_type=='Polygon' else [q for q in getattr(g,'geoms',[]) for q in polys(q)]
def lines(g):return [g] if g.geom_type=='LineString' else [q for q in getattr(g,'geoms',[]) for q in lines(q)]
pal=shapely.Polygon([(-158,40),(-158,110),(-175,300),(-215,545),(-290,560),(-690,270),(-700,120),(-560,-60),(-250,-40)])
low=shapely.Polygon([(-350,560),(-262,560),(-262,650),(-350,690)]);out=[];col=shapely.Point(0,0).buffer(105)
for b in rd('b'):
    for q in polys(b['g']):
        c=q.centroid
        if not(-960<c.x<222 and -190<c.y<1000) or col.contains(c) or q.area<30:continue
        q=q.simplify(1.0 if q.area<2500 else 2);m=mp((c.x,c.y))
        if m is None or (m[1]<-112 and m[0]<185):continue
        P=[(x-c.x+m[0],z-c.y+m[1]) for x,z in q.exterior.coords][:-1]
        g=shapely.Polygon(P).buffer(0)
        if g.is_empty or g.geom_type!='Polygon' or g.distance(shapely.Point(-425,190))<62 or g.distance(shapely.Point(-368,208))<16 or g.distance(shapely.Point(-500,300))<75:continue
        d=g.distance(L);ruin=pal.contains(c) or low.contains(c) or b['class'] in('ruins',)
        if d<(6.5 if ruin else 8) or d>(230 if ruin else 105) or (d>60 and g.area<120):continue
        if ruin and any(g.intersects(o['g']) for o in out):continue
        if any(g.intersection(o['g']).area>.15*g.area for o in out):continue
        h=b['height'] or (b['num_floors'] or 0)*3.6 or 0
        if P and shapely.Polygon(P).exterior.is_ccw:P=P[::-1]
        out.append(dict(g=g,P=P,h=h,k='r' if ruin else {'church':'c'}.get(b['class'],'h'),n=b['n'],d=d,a=g.area))
print(len(out),collections.Counter(o['k'] for o in out));print([(o['n'],round(o['d']),round(o['a']),round(o['h'],1),[round(v) for v in o['g'].centroid.coords[0]]) for o in out if o['n'] or o['a']>2500])
T=[]
for r in rd('land'):
    pts=[]
    if r['class']=='tree' and r['g'].geom_type=='Point':pts=[r['g'].coords[0]]
    elif r['class']=='tree_row':
        for l in lines(r['g']):pts+=[l.interpolate(i*9).coords[0] for i in range(int(l.length/9)+1)]
    for p in pts:
        if not(-960<p[0]<330 and -190<p[1]<1000):continue
        m=mp(p)
        if m and not(m[1]<-125 and m[0]<185) and 9<shapely.Point(m).distance(L)<230 and not any(o['g'].contains(shapely.Point(m)) for o in out):T.append(m)
W=[]
for r in rd('infrastructure'):
    if r['class'] not in('wall','retaining_wall','city_wall'):continue
    for l in lines(r['g']):
        if l.length<8:continue
        l=l.simplify(1.2);c=l.interpolate(.5,normalized=True);m=mp((c.x,c.y))
        if m is None or (m[1]<-112 and m[0]<185) or not(-960<c.x<222 and -190<c.y<1000):continue
        P=[(x-c.x+m[0],z-c.y+m[1]) for x,z in l.coords];g=shapely.LineString(P);d=g.distance(L)
        if d<8.6 or d>95 or shapely.Point(m).distance(shapely.Point(CX,CZ))<110:continue
        W.append(P)
print('trees',len(T),'walls',len(W))
# Trastevere: from Via della Lungaretta over Piazza di Santa Maria to Piazza Sant'Egidio, one to one, only moved. TL is the ride there (road.js) in game metres
DX,DZ=933,255
TL=shapely.LineString([(-686,290),(-690,306),(-698,317),(-709,321.6),(-722,321.2),(-734,320.2),(-770,317.6),(-794,316.2),(-811,314.6),(-825,311.8),(-842,309.3),(-865,308),(-890,306.2),(-910,303.8),(-930,301.9),(-949,301.2),(-962,301.6),(-973,299),(-981,290),(-985,275),(-990,255),(-997,232),(-1006,208),(-1003,182)])
sq=shapely.Point(-882,328).buffer(40);tr=[]
for b in rd('b'):
    for q in polys(b['g']):
        c=q.centroid
        if q.area<14 or (b['n']=='Basilica di Santa Maria in Trastevere') or (-1857<c.x<-1843 and 72<c.y<95):continue # the basilica is built by hand
        q=shapely.transform(q.simplify(.5),lambda a:a+[DX,DZ]);c=q.centroid;d=q.distance(TL)
        if c.x>-712 or c.y<243 or d>34 and not q.intersects(sq) or d>12 and q.area<40:continue
        if d<3.75: # the lanes are a little wider than the real ones, so that two Vespas fit
            i=shapely.shortest_line(TL,q).coords;m=math.dist(*i)
            if m<.05:print('on the road',b['n'],round(c.x),round(c.y),round(q.intersection(TL).length,1))
            e=TL.interpolate(TL.project(c));l=math.dist((e.x,e.y),(c.x,c.y));u=((c.x-e.x)/l,(c.y-e.y)/l)
            for k in range(28):
                if q.distance(TL)>=3.75:break
                q=shapely.transform(q,lambda a:a+[u[0]*.25,u[1]*.25])
            if q.distance(TL)<3.6:print('dropped',b['n'],round(q.distance(TL),1),round(c.x),round(c.y),round(q.area));continue
        P=list(q.exterior.coords)[:-1]
        if not q.exterior.is_ccw:P=P[::-1]
        tr.append(dict(g=shapely.Polygon(P),P=P,h=b['height'] or (b['num_floors'] or 0)*3.6 or 0,k='C' if b['class']=='church' else 't',n=b['n']))
S=shapely.STRtree([o['g'] for o in tr]);eye=[TL.interpolate(i*5) for i in range(int(TL.length/5)+1)];V=[];see=0
for j,o in enumerate(tr): # which walls can be seen from the ride: 1 seen, 0 not
    v=''
    for i,p in enumerate(o['P']):
        q=o['P'][(i+1)%len(o['P'])];l=math.dist(p,q);n=((q[1]-p[1])/l,-(q[0]-p[0])/l);k=0
        for t in(.2,.5,.8):
            m=(p[0]+(q[0]-p[0])*t+n[0]*.7,p[1]+(q[1]-p[1])*t+n[1]*.7)
            for e in eye:
                D=(e.x-m[0],e.y-m[1])
                if k or math.hypot(*D)>75 or D[0]*n[0]+D[1]*n[1]<=.12*math.hypot(*D):continue
                r=shapely.LineString([m,(e.x,e.y)]);k=not any(tr[w]['g'].buffer(-.3).intersects(r) for w in S.query(r))
        v+='1' if k else '0';see+=k*l
    V.append(v)
print('Trastevere',len(tr),'walls seen',round(see),'m',[(o['k'],o['n'],[round(x) for x in o['g'].centroid.coords[0]]) for o in tr if o['n']])
TT=[]
for r in rd('land'):
    if r['class']=='tree' and r['g'].geom_type=='Point':
        p=(r['g'].x+DX,r['g'].y+DZ);e=shapely.Point(p)
        if p[0]<-712 and p[1]>243 and 4.6<e.distance(TL)<60 and not any(o['g'].contains(e) for o in tr):TT.append(p)
T+=TT;print('trees there',len(TT));out+=tr
# Tiber Island: its real quay and houses, turned 25 degrees to lie along the game's river; IC metres are taken out of the long hospital
TH=math.radians(25);PV=(-1067,122);PG=(-583,203);TA=(-1080,58);UA=(-.87,-.493);IC=(150,262)
def im(p,c=True):
    x,z=p
    if c:
        t=(x-TA[0])*UA[0]+(z-TA[1])*UA[1];q=min(max(t-IC[0],0),IC[1]-IC[0]);x-=UA[0]*q;z-=UA[1]*q
    x-=PV[0];z-=PV[1];return(PG[0]+x*math.cos(TH)-z*math.sin(TH),PG[1]+x*math.sin(TH)+z*math.cos(TH))
isl=[q for r in rd('land') if r['n']=='Isola Tiberina' for q in polys(r['g'])][0].intersection(shapely.box(-1352,-200,-1000,200))
QY=shapely.Polygon([im(p) for p in isl.exterior.coords]).buffer(0).simplify(1);QY=max(polys(QY),key=lambda q:q.area);ib=[]
for b in rd('b'):
    for q in polys(b['g']):
        if not isl.buffer(3).contains(q.centroid) or q.area<25 or b['class']=='roof':continue
        p=shapely.Polygon([im(c) for c in q.exterior.coords]).buffer(0).simplify(.6)
        for g in polys(p):
            if g.area<20:continue
            P=list(g.exterior.coords)[:-1];P=P if g.exterior.is_ccw else P[::-1]
            n=b['n'];h=23 if 'Caetani' in n else 15 if 'Fatebene' in n or 'Calibita' in n else 14 if 'Bartolomeo' in n else 12 if 'Oratorio' in n else 8.5
            ib.append(dict(g=g,P=P,h=h,k='I',n=n))
PLT=shapely.unary_union([o['g'] for o in ib]+[shapely.Polygon([im(c) for c in [(-1207,-55),(-1162,-28),(-1176,-8),(-1200,-20),(-1236,-24),(-1262,-40),(-1215,-62)]]).buffer(0)]).buffer(4,join_style='mitre').buffer(-1.5).intersection(QY.buffer(-1.5)).simplify(1);PLT=max(polys(PLT),key=lambda q:q.area)
EY=[(-505-i*8,198+i*.53) for i in range(19)]+[(-684,240),(-686,280)]
for o in ib:
    v=''
    for i,p in enumerate(o['P']):
        q=o['P'][(i+1)%len(o['P'])];l=math.dist(p,q);n=((q[1]-p[1])/l,-(q[0]-p[0])/l);k=0
        for t in(.25,.75):
            m=(p[0]+(q[0]-p[0])*t+n[0]*.7,p[1]+(q[1]-p[1])*t+n[1]*.7)
            for e in EY:
                D=(e[0]-m[0],e[1]-m[1])
                if k or D[0]*n[0]+D[1]*n[1]<=.1*math.hypot(*D):continue
                r=shapely.LineString([m,e]);k=not any(w['h']>=o['h']-1 and w['g'].buffer(-.4).intersects(r) for w in ib)
        v+='1' if k else '0'
    V.append(v)
out+=ib;ring=lambda g:(lambda c:c if g.exterior.is_ccw else c[::-1])(list(g.exterior.coords)[:-1])
print('island',len(ib),round(QY.area),[round(v) for v in QY.bounds],[(o['n'][:14],[round(x) for x in o['g'].centroid.coords[0]]) for o in ib if o['n']])
PT={k:[round(v,1) for v in im(p)] for k,p in dict(cestW=(-1243,54),cestE=(-1221,-22),fabW=(-1178,-73),fabE=(-1134,-123),camp=(-1158.5,-22),front=(-1171,-19.5),weirA=(-1192,24),weirB=(-1168,68)).items()};print(PT)
f=lambda P:[round(v*10) for p in P for v in p]
js="/* Real streets: building outlines, trees and walls between the Colosseum and the Circus Maximus (b, t, w) and in Trastevere (kinds t and C in b, with v: which of their walls can be seen from the ride) and of Tiber Island (kind I, also with v; i: quay and platform), baked from OpenStreetMap data (Overture Maps, ODbL). Decimetres in the game's own frame; the middle of long straights is cut out. Not hand-edited. */\nconst REAL={b:"+json.dumps([[o['k'],round(o['h'],1),*f(o['P'])] for o in out],separators=(',',':'))+",\nv:"+json.dumps(V,separators=(',',':'))+",\nt:"+json.dumps(f(T),separators=(',',':'))+",\nw:"+json.dumps([f(p) for p in W],separators=(',',':'))+",\ni:"+json.dumps([f(ring(QY)),f(ring(PLT))],separators=(',',':'))+"};\n"
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/environment/real.js'),'w').write(js);print('bytes',len(js))
IB=ib
