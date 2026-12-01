"""Discover original ABS download links, cache bytes and record provenance."""
from pathlib import Path
import requests, hashlib, json, datetime, re
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]
RAW=ROOT/'data/raw'; RAW.mkdir(parents=True,exist_ok=True)
ABS='https://www.abs.gov.au'
PACKS=ABS+'/census/find-census-data/datapacks'
BOUND=ABS+'/statistics/standards/australian-statistical-geography-standard-asgs/edition-3-july-2021-june-2026/access-and-downloads/digital-boundary-files'
def get(url):
 r=requests.get(url,timeout=180); r.raise_for_status(); return r.content
def main():
 links=[a.get('href','') for a in BeautifulSoup(get(PACKS),'html.parser').find_all('a')]
 sources=[]
 for kind in ['GCP','TSP','WPP']:
  for geo in ['LGA','STE']:
   name=f'2021_{kind}_{geo}_for_QLD_short-header.zip'
   href=next(x for x in links if x.endswith('/'+name))
   sources.append((name,ABS+href,PACKS,'2021 Census; TSP includes harmonised 2011 and 2016','ABS CC BY 4.0; Census random adjustment'))
 blinks=[a.get('href','') for a in BeautifulSoup(get(BOUND),'html.parser').find_all('a')]
 for prefix in ['LGA_2021_AUST_GDA2020_SHP','SA2_2021_AUST_GDA2020_SHP','STE_2021_AUST_GDA2020_SHP']:
  href=next(x for x in blinks if prefix.split('_2021')[0]+'_2021_AUST' in x and 'GDA2020' in x and 'SHP' in x and x.endswith('.zip'))
  sources.append((prefix+'.zip',href if href.startswith('http') else ABS+href,BOUND,'ASGS Edition 3; 2021','ABS CC BY 4.0'))
 old=json.loads((ROOT/"data/metadata/sources.json").read_text()) if (ROOT/"data/metadata/sources.json").exists() else []
 records=[r for r in old if r["id"] not in {s[0] for s in sources}]
 for name,url,page,period,licence in sources:
  path=RAW/name
  if not path.exists():
   print('Downloading',name,flush=True); path.write_bytes(get(url))
  records.append(dict(id=name,name=name,institution='Australian Bureau of Statistics',original_url=page,download_url=url,reference_period=('2011, 2016, 2021 Census on 2021 geography' if '_TSP_' in name else '2021 Census' if '_GCP_' in name or '_WPP_' in name else period),publication_date=None,publication_date_note='See source release; archive timestamp is not a publication date',downloaded_at=next((r["downloaded_at"] for r in old if r["id"]==name and r["sha256"]==hashlib.sha256(path.read_bytes()).hexdigest()),datetime.datetime.now(datetime.timezone.utc).isoformat()),license=licence,coverage='Queensland or Australia; subsets exported',units='Persons, dwellings, AUD or geometry; table-specific',sha256=hashlib.sha256(path.read_bytes()).hexdigest(),bytes=path.stat().st_size,transformations='See scripts/process_data.py and process_geography.py',limitations='Census is a snapshot, not current ERP; residence and workplace profiles are separate'))
  print(name,path.stat().st_size,flush=True)
 (ROOT/'data/metadata/sources.json').write_text(json.dumps(records,indent=2))
if __name__=='__main__': main()
