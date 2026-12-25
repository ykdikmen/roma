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
f=lambda P:[round(v*10) for p in P for v in p]
js="/* Real streets: building outlines, trees and walls between the Colosseum and the Circus Maximus, baked from OpenStreetMap data (Overture Maps, ODbL). Decimetres in the game's own frame; the middle of long straights is cut out. Not hand-edited. */\nconst REAL={b:"+json.dumps([[o['k'],round(o['h'],1),*f(o['P'])] for o in out],separators=(',',':'))+",\nt:"+json.dumps(f(T),separators=(',',':'))+",\nw:"+json.dumps([f(p) for p in W],separators=(',',':'))+"};\n"
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/environment/real.js'),'w').write(js);print('bytes',len(js))
