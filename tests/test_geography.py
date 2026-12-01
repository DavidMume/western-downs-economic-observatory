from pathlib import Path
import json
import geopandas as gpd
from shapely.geometry import shape
ROOT=Path(__file__).resolve().parents[1]
def test_all_published_polygons_valid():
 for name in ['regions','social','australia']:
  g=gpd.read_file(ROOT/f'public/data/{name}.geojson')
  assert g.geometry.notna().all() and g.geometry.is_valid.all()
def test_each_dot_inside_its_original_block_and_exact_count():
 blocks=gpd.read_parquet(ROOT/'data/geo/meshblocks.parquet').to_crs(4326).set_index('MB_CODE21')
 dots=gpd.read_file(ROOT/'public/data/population-dots.geojson')
 import pandas as pd
 counts=pd.read_csv(ROOT/'public/data/meshblock-counts.csv',dtype={'MB_CODE21':str}).set_index('MB_CODE21')
 for _,dot in dots.iterrows():assert blocks.loc[dot.mb].geometry.contains(dot.geometry)
 sums=dots.groupby('mb').people.sum()
 for code,row in counts.iterrows():assert sums.get(code,0)==row.Person
def test_source_archives_match_registered_checksums():
 import hashlib
 for r in json.loads((ROOT/'data/metadata/sources.json').read_text()):
  assert hashlib.sha256((ROOT/'data/raw'/r['id']).read_bytes()).hexdigest()==r['sha256']
