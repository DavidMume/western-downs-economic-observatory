from download_data import ROOT, RAW, get, ABS, BOUND
import json,hashlib,datetime
from bs4 import BeautifulSoup
sources=json.loads((ROOT/'data/metadata/sources.json').read_text())
items=[('mesh-counts.xlsx',ABS+'/census/guide-census-data/mesh-block-counts/2021/Mesh%20Block%20Counts%2C%202021.xlsx','ABS','2021 usual residents and dwellings'),('MB_2021.zip',BOUND+'/MB_2021_AUST_SHP_GDA2020.zip','ABS','2021 ASGS Edition 3'),('2021_GCP_SA2_for_QLD_short-header.zip',ABS+'/census/find-census-data/datapacks/download/2021_GCP_SA2_for_QLD_short-header.zip','ABS','2021'),('strategy.pdf','https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/economic-development/economic-development-strategy-document-ver-22.02.23.pdf','WDRC','2023–2028'),('workforce.pdf','https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/economic-development/regional-workforce-plan/wdrc-2506034-regional-workforce-plan_web-version6.pdf','WDRC','2025–2028'),('developments.pdf','https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/western-downs-development-status-report-2026-v7.pdf','WDRC','2026')]
items+=[(f'{n}.xlsx',ABS+f'/statistics/people/population/regional-population/2024-25/{n}.xlsx','ABS','ERP at 30 June; Regional population 2024-25 (released 31 March 2026); 2025 preliminary; 2025 LGA boundaries') for n in ['32180DS0002_2024-25','32180DS0003_2001-25','32180DS0004_2001-25']]
SEIFA=ABS+'/statistics/people/people-and-communities/socio-economic-indexes-areas-seifa-australia/2021/'
items+=[(f'seifa-2021-{g.lower()}.xlsx',SEIFA+name,'ABS','SEIFA 2021 (Census 2021), released 27 April 2023; '+g+' indexes') for g,name in [('SA2','Statistical%20Area%20Level%202%2C%20Indexes%2C%20SEIFA%202021.xlsx'),('LGA','Local%20Government%20Area%2C%20Indexes%2C%20SEIFA%202021.xlsx')]]
CABEE='https://www.abs.gov.au/statistics/economy/business-indicators/counts-australian-businesses-including-entries-and-exits/jul2021-jun2025/'
items+=[('cabee-8165DC10-jun2021-jun2025.xlsx',CABEE+'8165DC10.xlsx','ABS','Counts of Australian Businesses, July 2021 - June 2025 (released December 2025); data cube 10, businesses by industry division by LGA by employment size, at 30 June'),
 ('salm-smoothed-lga-asgs2025-jun2026.xlsx','https://www.dewr.gov.au/download/17069/salm-smoothed-lga-datafiles-asgs-2025-june-quarter-2026/43877/salm-smoothed-lga-datafiles-asgs-2025-june-quarter-2026/xlsx','DEWR','Small Area Labour Markets, smoothed LGA estimates (ASGS 2025), to June quarter 2026'),
 ('rta-bond-statistics.xlsx','https://www.rta.qld.gov.au/sites/default/files/2023-04/rta-bond-statistics.xlsx','RTA','Median weekly rents from new bond lodgements, quarterly'),
 ('qgso-projections-lga-2021-2046.xlsx','https://www.qgso.qld.gov.au/issues/5281/qld-population-projections-regions-tables-lgas-qld-low-med-high-series-2021-2046.xlsx','QGSO','Queensland Government population projections, LGA low/medium/high series, 2021-2046')]
LIC={'ABS':'CC BY 4.0','DEWR':'CC BY 4.0 (Commonwealth of Australia)','QGSO':'CC BY 4.0 (State of Queensland)','RTA':'CC BY 4.0 (State of Queensland, Residential Tenancies Authority)'}
for name,url,inst,period in items:
 p=RAW/name
 try:
  if not p.exists():print('Downloading',name,flush=True);p.write_bytes(get(url))
  r=dict(id=name,name=name,institution=inst,original_url=url,download_url=url,publication_date=None,reference_period=period,downloaded_at=next((s["downloaded_at"] for s in sources if s["id"]==name and s["sha256"]==hashlib.sha256(p.read_bytes()).hexdigest()),datetime.datetime.now(datetime.timezone.utc).isoformat()),license=LIC.get(inst,'Council copyright; source extracts only, no document republication'),coverage='Australia/Queensland/Western Downs',units='Persons/dwellings/geometry/document',sha256=hashlib.sha256(p.read_bytes()).hexdigest(),bytes=p.stat().st_size,transformations='Region subset or evidence extraction',limitations='Reference-period snapshot; project status can change')
  sources=[s for s in sources if s['id']!=name]+[r]
  print(name,p.stat().st_size,flush=True)
 except Exception as e:print('Unavailable',name,type(e).__name__,flush=True)
 (ROOT/'data/metadata/sources.json').write_text(json.dumps(sources,indent=2))
