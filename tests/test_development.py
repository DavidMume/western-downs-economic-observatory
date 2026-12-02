import json,math
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
D=json.loads((ROOT/'data/processed/development.json').read_text())
R={r['code']:r for r in json.loads((ROOT/'data/processed/indicators.json').read_text())}
def test_relative_growth_is_shift_share_residual_rate():
 wd={i['id']:i for i in R['LGA37310']['industries']}
 for m in D['matrix']['industries']:
  assert math.isclose(m['relGrowth']/100*wd[m['id']]['history']['2011'],wd[m['id']]['shiftShare']['competitive'],abs_tol=1e-6)
def test_quadrant_boundaries_are_lq1_and_zero_gap():
 for m in D['matrix']['industries']:
  assert m['quadrant'].startswith('specialised' if m['lq']>=1 else 'under')
  assert m['quadrant'].endswith('growing' if m['relGrowth']>=0 else 'lagging')
def test_projection_series_order_and_base():
 for c,p in D['projections'].items():
  if c=='edition':continue
  assert p['low']['2021']==p['medium']['2021']==p['high']['2021']
  assert p['low']['2046']<=p['medium']['2046']<=p['high']['2046']
def test_business_size_bands_add_up():
 for c,years in D['businesses'].items():
  for y,b in years.items():
   # ABS perturbs cells independently, so size bands and industry totals agree only approximately.
   assert math.isclose(sum(b['size'].values()),b['sumOfRows'],rel_tol=0.01)
