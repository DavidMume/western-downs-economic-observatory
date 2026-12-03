"""Offline public-artifact contract: fail closed on inconsistent data."""
from pathlib import Path
import json,math,csv
ROOT=Path(__file__).resolve().parents[1]
def main():
 p=ROOT/'public/data';d=json.loads((p/'observatory.json').read_text())
 assert len({r['code'] for r in d['regions']})==len(d['regions'])==5
 assert next(r for r in d['regions'] if r['code']=='LGA37310')['population']==33843
 for r in d['regions']:
  assert r['population']>0 and 0<r['dependency']<150
  assert 0<=r['unemployment']<=100 and 0<=r['participation']<=100
  assert [h['year'] for h in r['history']]==[2011,2016,2021]
  assert len(r['industries'])==19
  for basis in ['resident','workplace']:
   total=sum(s[basis] for s in r['industries']);assert total==r[basis+'ClassifiedTotal']
   assert 1/19<=r[basis+'HHI']<=1
   for s in r['industries']:assert s[basis]>=0 and math.isfinite(s[basis+'LQ'])
  for s in r['industries']:
   v=s['shiftShare'];assert math.isclose(v['state']+v['mix']+v['competitive'],v['change'],abs_tol=1e-7)
 wd=next(r for r in d['regions'] if r['code']=='LGA37310')
 assert wd['erp']['erp2025']==35452 and wd['erp']['erp2024']+wd['erp']['change']==wd['erp']['erp2025']
 assert wd['participation']==59.6 and wd['unemployment']==4.6  # ABS G43 published rates
 dots=json.loads((p/'population-dots.geojson').read_text())['features']
 assert sum(f['properties']['people'] for f in dots)==d['mesh']['population']
 assert all(1<=f['properties']['people']<=20 for f in dots)
 for file in ['regions.geojson','social.geojson','australia.geojson']:
  geo=json.loads((p/file).read_text());assert geo['features']
  assert all(f['geometry'] is not None for f in geo['features'])
 assert all(s.get('sha256') and len(s['sha256'])==64 for s in d['sources'])
 assert all(x['coordinates'] is None and x['jobs'] is None for x in d['projects'])
 dev=d['development']
 assert dev['businesses']['LGA37310']['2025']['total']==5215 and abs(dev['businesses']['3']['2025']['sumOfRows']/dev['businesses']['3']['2025']['total']-1)<0.001
 assert all(dev['projections'][c]['medium']['2021']==r['erp']['series']['2021'] for r in d['regions'] for c in [r['code']])
 for m in dev['matrix']['industries']:
  assert m['quadrant']==('specialised' if m['lq']>=1 else 'under')+('-growing' if m['relGrowth']>=0 else '-lagging')
  assert math.isclose(m['relGrowth'],m['growth']-m['qldGrowth'])
 assert len(dev['matrix']['industries'])==19 and len(dev['salm']['quarters'])==len(dev['salm']['LGA37310']['rate'])
 assert len(dev['rents']['quarters'])==len(dev['rents']['LGA37310']['All dwellings'])
 co=d['council'];G={t['id']:t for t in co['targets']}
 assert len(co['targets'])==14 and len(co['pillars'])==5 and len(co['principles'])==6
 assert co['approvals']['2021–22']==21.5 and co['census']['wd']['postschool']==42.2 and co['census']['wd']['participation']==wd['participation']
 assert all(t['status']!='comparable' or t['latest'] for t in co['targets'])  # comparable means an observation exists
 assert all(not t.get('gap') or t['status'] in ('comparable','awaiting') for t in co['targets'])
 print('PASS: council tracker (baselines, statuses, gaps only where comparable);',end=' ')
 print('PASS: codes, uniqueness, periods, denominators, ranges, shift-share identities, exact dot weights, geometry presence, source checksums, unknown project fields')
if __name__=='__main__':main()
