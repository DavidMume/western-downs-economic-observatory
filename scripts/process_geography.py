"""ASGS 2021 geometries only. Seeded aggregate dots, never household locations."""
from pathlib import Path
import geopandas as gpd,pandas as pd,numpy as np,json
from shapely.geometry import Point,mapping
from process_data import table
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'public/data';OUT.mkdir(exist_ok=True)
def write(g,name,tolerance,grid=None):
 g=g[g.geometry.notna() & ~g.geometry.is_empty].copy();g.geometry=g.geometry.make_valid();g=g.to_crs(3577);g.geometry=g.geometry.simplify(tolerance,preserve_topology=True);g=g.to_crs(4326);g.geometry=g.geometry.make_valid()
 # Context-only layers can be snapped to a coarser grid (degrees) to cut download size; statistical layers are not.
 if grid:g.geometry=g.geometry.set_precision(grid).make_valid();g=g[~g.geometry.is_empty]
 assert g.geometry.is_valid.all()
 (OUT/name).write_text(g.to_json(drop_id=True))
def main():
 lga=gpd.read_file(ROOT/'data/raw/LGA_2021_AUST_GDA2020_SHP.zip')
 wd=lga[lga.LGA_CODE21=='37310'].copy(); region=wd.geometry.iloc[0]
 comparisons=lga[lga.LGA_CODE21.isin(['37310','36910','34860','36630'])][['LGA_CODE21','LGA_NAME21','AREASQKM21','geometry']]
 write(comparisons,'regions.geojson',250)
 states=gpd.read_file(ROOT/'data/raw/STE_2021_AUST_GDA2020_SHP.zip')[['STE_CODE21','STE_NAME21','geometry']]
 write(states,'australia.geojson',6000,grid=0.01)
 sa=gpd.read_file(ROOT/'data/raw/SA2_2021_AUST_GDA2020_SHP.zip',bbox=tuple(wd.total_bounds))
 sa=sa[sa.geometry.representative_point().within(region)].copy()
 print('SA2',sa.SA2_NAME21.tolist(),flush=True)
 for tableid,fields in [('G01',{'Tot_P_P':'population'}),('G02',{'Median_tot_hhd_inc_weekly':'income','Median_rent_weekly':'rent'}),('G43',{'Percent_Unem_loyment_P':'unemployment','Percnt_LabForc_prticipation_P':'participation'})]:
  d=table('GCP','SA2',tableid);d.index=d.index.str.replace('SA2','',regex=False)
  for col,key in fields.items():sa[key]=sa.SA2_CODE21.map(d[col])
 sa=sa[['SA2_CODE21','SA2_NAME21','population','income','rent','unemployment','participation','geometry']]
 sa['density']=sa.population/sa.to_crs(3577).area*1e6
 write(sa,'social.geojson',100)
 mb=gpd.read_file(ROOT/'data/raw/MB_2021.zip',bbox=tuple(wd.total_bounds))
 mb=mb[mb.geometry.representative_point().within(region)].copy()
 # Mesh-block assignment follows fully nested 2021 geometry. Assert boundary nesting.
 fractions=mb.to_crs(3577).intersection(wd.to_crs(3577).geometry.iloc[0]).area/mb.to_crs(3577).area
 assert (fractions>0.999).all(),fractions.min()
 print('MB',len(mb),flush=True)
 mb[['MB_CODE21','SA2_CODE21','MB_CAT21','AREASQKM21','geometry']].to_parquet(ROOT/'data/geo/meshblocks.parquet')
 area=float(wd.AREASQKM21.iloc[0]);(OUT/'geography.json').write_text(json.dumps({'area':area,'bounds':wd.total_bounds.tolist(),'meshblocks':len(mb),'sa2':len(sa)}))
if __name__=='__main__':main()
