"""Independent raw workbook check of every published dot weight and locality marker."""
from pathlib import Path
import json, collections
import pandas as pd
import geopandas as gpd
from shapely.geometry import shape, Point
ROOT=Path(__file__).resolve().parents[1]
def main():
    raw=pd.concat([pd.read_excel(ROOT/'data/raw/mesh-counts.xlsx',sheet_name=s,header=6,dtype={'MB_CODE_2021':str}) for s in ['Table 3','Table 3.1']])
    raw=raw[raw.MB_CODE_2021.str.fullmatch(r'\d{11}',na=False)].set_index('MB_CODE_2021')
    selected=pd.read_csv(ROOT/'public/data/meshblock-counts.csv',dtype={'MB_CODE21':str})
    sums=collections.Counter()
    dots=json.loads((ROOT/'public/data/population-dots.geojson').read_text())['features']
    blocks=gpd.read_parquet(ROOT/'data/geo/meshblocks.parquet').to_crs(4326).set_index('MB_CODE21')
    lgas=json.loads((ROOT/'public/data/regions.geojson').read_text())['features']
    lga=shape(next(f for f in lgas if f['properties']['LGA_CODE21']=='37310')['geometry'])
    for f in dots:
        mb=f['properties']['mb'];n=f['properties']['people'];p=shape(f['geometry'])
        assert 1<=n<=20 and blocks.loc[mb].geometry.contains(p) and lga.covers(p)
        sums[mb]+=n
    for mb in selected.MB_CODE21:assert sums[mb]==raw.loc[mb,'Person'],mb
    total=int(raw.loc[selected.MB_CODE21,'Person'].sum());assert sum(sums.values())==total==33818
    d=json.loads((ROOT/'public/data/observatory.json').read_text())
    markers=[dict(name=p['name'],inside_simplified_lga=lga.covers(Point(p['lng'],p['lat'])),coordinate_status='Approximate locality; original point provenance not independently reproduced') for p in d['council']['places']]
    result=dict(meshblocks_checked=len(selected),dots_checked=len(dots),raw_person_sum=total,dot_weight_sum=sum(sums.values()),
      census_lga=d['regions'][0]['population'],difference=total-33843,
      difference_cause='Not established; no assumption of perturbation or rounding',markers=markers,
      limitation='Containment uses archived processed block geometries and published simplified LGA. Does not independently reconstruct all ASGS boundary processing or verify marker positions as venue coordinates.')
    (ROOT/'docs/FORENSIC_GIS_CHECK.json').write_text(json.dumps(result,indent=2)+'\n');print(json.dumps(result,indent=2))
if __name__=='__main__':main()
