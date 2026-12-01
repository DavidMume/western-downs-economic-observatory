from pathlib import Path
import json,csv,shutil
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'public/data'
def main():
 def read(path):return json.loads((ROOT/path).read_text())
 data={'regions':read('data/processed/indicators.json'),'geography':read('public/data/geography.json'),'mesh':read('public/data/mesh-summary.json'),'sources':read('data/metadata/sources.json'),'projects':read('data/metadata/projects.json'),'strategy':read('data/metadata/strategy.json')}
 (OUT/'observatory.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')))
 shutil.copy(ROOT/'data/metadata/sources.json',OUT/'sources.json')
 with (OUT/'indicators.csv').open('w') as f:
  w=csv.writer(f,lineterminator="\n");w.writerow(['region','code','year','metric','value','unit','source'])
  for r in data['regions']:
   for h in r['history']:w.writerow([r['name'],r['code'],h['year'],'population',h['population'],'persons','ABS 2021 TSP T01; 2021 geography'])
   for key,unit in [('income','AUD/week'),('rent','AUD/week'),('dependency','per 100 persons aged 15-64'),('participation','percent'),('unemployment','percent'),('workplaceHHI','0-1')]:w.writerow([r['name'],r['code'],2021,key,r[key],unit,'ABS 2021 GCP/WPP; see methodology'])
 print('Exported',len(data['regions']),'regions')
if __name__=='__main__':main()
