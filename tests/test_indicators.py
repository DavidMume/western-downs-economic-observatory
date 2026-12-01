import sys,math,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from calculate_indicators import shift_share
ROOT=Path(__file__).resolve().parents[1]
def test_shift_share_identity():
 r=shift_share(100,130,1000,1100,10000,12000)
 assert math.isclose(r['state']+r['mix']+r['competitive'],r['change'])
 assert math.isclose(r['change'],30)
def test_zero_local_employment():
 r=shift_share(0,30,1000,1100,10000,12000)
 assert r['competitive']==30
 assert r['state']==r['mix']==0
def test_queensland_self_lq():
 rows=json.loads((ROOT/'data/processed/indicators.json').read_text())
 for s in next(r for r in rows if r['code']=='3')['industries']:
  assert math.isclose(s['residentLQ'],1)
  assert math.isclose(s['workplaceLQ'],1)
def test_shift_share_all_published_industries():
 for r in json.loads((ROOT/'data/processed/indicators.json').read_text()):
  for s in r['industries']:
   v=s['shiftShare'];assert math.isclose(v['state']+v['mix']+v['competitive'],v['change'],abs_tol=1e-8)
