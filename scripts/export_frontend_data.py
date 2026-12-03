from pathlib import Path
import json,csv,shutil
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'public/data'
def main():
 def read(path):return json.loads((ROOT/path).read_text())
 regions=read('data/processed/indicators.json');erp=read('data/processed/erp.json')
 seifa=read('data/processed/seifa.json')
 for r in regions:r['erp']=erp[r['code']];r['seifa']=seifa['lga'].get(r['code'])  # None for Queensland: SEIFA has no state score
 data={'regions':regions,'geography':read('public/data/geography.json'),'mesh':read('public/data/mesh-summary.json'),'sources':read('data/metadata/sources.json'),'projects':read('data/metadata/projects.json'),'strategy':read('data/metadata/strategy.json'),
  # SA2 values used in the narrative (whole-SA2 Census 2021 and SEIFA 2021; not town estimates).
  'social':[{k:f['properties'].get(k) for k in ['SA2_CODE21','income','rent','participation','unemployment','irsd']}|{'name':f['properties']['SA2_NAME21'],'decileAus':f['properties'].get('irsdDecile'),'decileQld':f['properties'].get('irsdDecileQld')} for f in read('public/data/social.geojson')['features']]}
 dev=read('data/processed/development.json')
 # Only what the site shows: SALM rates (counts stay in data/processed), rents, projections, businesses, matrix.
 dev['salm']={k:(v if k=='quarters' else {'rate':v['rate']}) for k,v in dev['salm'].items()}
 data['development']=dev
 # Council strategy tracker (scripts/process_strategy.py): targets, reconciliation, visitor economy, programmes, partners.
 data['council']=read('data/processed/strategy-tracker.json')
 reg=read('data/metadata/indicator_registry.json');data['registry']=reg
 # docs/INDICATOR_REGISTRY.csv is generated from the same registry the site uses, so they cannot drift apart.
 with (ROOT/'docs/INDICATOR_REGISTRY.csv').open('w',newline='') as f:
  w=csv.writer(f,lineterminator='\n');cols=['id','dimension','en','es','unit','source','url','geography','period','period_es','frequency','comparison','status','method','limitation_en','limitation_es']
  w.writerow(cols);[w.writerow([r[c] for c in cols]) for r in reg]
 (OUT/'observatory.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
 shutil.copy(ROOT/'data/metadata/sources.json',OUT/'sources.json')
 with (OUT/'indicators.csv').open('w') as f:
  w=csv.writer(f,lineterminator="\n");w.writerow(['region','code','year','metric','value','unit','source'])
  for r in data['regions']:
   for h in r['history']:w.writerow([r['name'],r['code'],h['year'],'population',h['population'],'persons','ABS 2021 TSP T01; 2021 geography'])
   for y,v in r['erp']['series'].items():w.writerow([r['name'],r['code'],y,'erp',v,'persons','ABS Regional population 2024-25 (3218.0); ERP at 30 June; 2025 preliminary; 2025 LGA boundaries'])
   for key,unit in [('income','AUD/week'),('rent','AUD/week'),('dependency','per 100 persons aged 15-64'),('participation','percent'),('unemployment','percent'),('workplaceHHI','0-1')]:w.writerow([r['name'],r['code'],2021,key,r[key],unit,'ABS 2021 GCP/WPP; see methodology'])
 print('Exported',len(data['regions']),'regions')
if __name__=='__main__':main()
