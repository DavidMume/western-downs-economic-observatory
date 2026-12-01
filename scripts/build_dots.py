"""Exactly preserve each published Mesh Block count using variable remainder weights."""
from pathlib import Path
import pandas as pd,numpy as np,geopandas as gpd,json
from shapely.geometry import Point
from pyproj import Transformer
ROOT=Path(__file__).resolve().parents[1]
def main():
 frames=[pd.read_excel(ROOT/'data/raw/mesh-counts.xlsx',sheet_name=s,header=6,dtype={'MB_CODE_2021':str}) for s in ['Table 3','Table 3.1']]
 d=pd.concat(frames);d=d[d.MB_CODE_2021.str.fullmatch(r'\d{11}',na=False)]
 assert not d.MB_CODE_2021.duplicated().any()
 mb=gpd.read_parquet(ROOT/'data/geo/meshblocks.parquet').merge(d[['MB_CODE_2021','Person','Dwelling']],left_on='MB_CODE21',right_on='MB_CODE_2021',validate='one_to_one')
 assert mb.Person.notna().all()
 original=mb.to_crs(4326).set_index('MB_CODE21').geometry
 transform=Transformer.from_crs(3577,4326,always_xy=True)
 mb=mb.sort_values('MB_CODE21').to_crs(3577);rng=np.random.default_rng(37310);points=[]
 for _,r in mb.iterrows():
  n=int(r.Person);weights=[20]*(n//20)+([n%20] if n%20 else [])
  minx,miny,maxx,maxy=r.geometry.bounds
  for weight in weights:
   for attempt in range(100000):
    p=Point(rng.uniform(minx,maxx),rng.uniform(miny,maxy))
    if r.geometry.contains(p) and original.loc[r.MB_CODE21].contains(Point(*transform.transform(p.x,p.y))):break
   else:raise ValueError('Sampling failed')
   points.append({'geometry':p,'people':weight,'mb':r.MB_CODE21,'cat':r.MB_CAT21})
 dots=gpd.GeoDataFrame(points,crs=3577).to_crs(4326)
 assert dots.people.sum()==mb.Person.sum()
 (ROOT/'public/data/population-dots.geojson').write_text(dots.to_json(drop_id=True))
 stats=dict(byCategory={k:int(v) for k,v in mb.groupby('MB_CAT21').Person.sum().items() if v},population=int(mb.Person.sum()),dwellings=int(mb.Dwelling.sum()),dots=len(dots),seed=37310,peoplePerDot=20,residual=int(mb.Person.sum())-int(next(r for r in json.loads((ROOT/'data/processed/regions.json').read_text()) if r['code']=='LGA37310')['population']))
 (ROOT/'public/data/mesh-summary.json').write_text(json.dumps(stats,indent=2))
 mb.drop(columns='geometry').to_csv(ROOT/'public/data/meshblock-counts.csv',index=False)
 print(stats)
if __name__=='__main__':main()
