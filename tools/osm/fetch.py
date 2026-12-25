# offline only, never loaded by the game. Fetches open map data for central Rome from the public Overture bucket (OpenStreetMap, ODbL) into $OSM_DATA.
# python fetch.py b|r|land|land_use|infrastructure|water     (b buildings, r roads); needs pyarrow
import pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc,pyarrow.parquet as pq,sys,os
o=os.environ.get('OSM_DATA','osm-data');os.makedirs(o,exist_ok=True);REL=os.environ.get('OVERTURE','2026-12-16.0');k=sys.argv[1]
W,S,E,N=12.4560,41.8780,12.4980,41.9010
th,ty={'b':('buildings','building'),'r':('transportation','segment')}.get(k,('base',k))
s=fs.S3FileSystem(anonymous=True,region='us-west-2',proxy_options=os.environ.get('HTTPS_PROXY'),tls_ca_file_path=os.environ.get('SSL_CERT_FILE'))
d=ds.dataset(f'overturemaps-us-west-2/release/{REL}/theme={th}/type={ty}/',filesystem=s,format='parquet');n=set(d.schema.names)
f=(pc.field('bbox','xmin')<E)&(pc.field('bbox','xmax')>W)&(pc.field('bbox','ymin')<N)&(pc.field('bbox','ymax')>S)
T=d.to_table(columns=[c for c in['id','names','class','subtype','height','num_floors','geometry']if c in n],filter=f);pq.write_table(T,f'{o}/{k}.parquet');print(k,T.num_rows)
