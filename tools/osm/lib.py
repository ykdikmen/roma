# offline only, never loaded by the game. Reads what fetch.py stored; needs pyarrow, shapely, pillow
import pyarrow.parquet as pq,shapely,math,os
from PIL import Image
o=os.environ.get('OSM_DATA','osm-data');LA,LO=41.8902,12.4922;KX=111320*math.cos(math.radians(LA));KY=110950
def xy(c):return((c[0]-LO)*KX,(LA-c[1])*KY)
def rd(k):
    R=pq.read_table(f'{o}/{k}.parquet').to_pylist()
    for r in R:r['g']=shapely.transform(shapely.force_2d(shapely.from_wkb(r['geometry'])),lambda a:[[*xy(c)] for c in a]);r['n']=(r.get('names') or {}).get('primary') or '';r.pop('geometry')
    return R
T={}
def dem(x,z):
    lo=LO+x/KX;la=LA-z/KY;n=2**15;fx=(lo+180)/360*n;fy=(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n;px=fx*256-.5;py=fy*256-.5
    def g(i,j):
        k=(i>>8,j>>8)
        if k not in T:T[k]=Image.open(f'{o}/dem_{k[0]}_{k[1]}.png').convert('RGB').load()
        r,q,b=T[k][i&255,j&255];return r*256+q+b/256-32768
    i,j=int(px),int(py);a,b=px-i,py-j;return(g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b
