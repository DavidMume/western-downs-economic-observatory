"""Sources for the Council strategy tracker: cache bytes and record provenance (same format as download_extra.py).

The Council's web server refuses scripted requests for the Tourism & Destination Events Strategy PDF ("Access
Denied"), so that file is placed in data/raw by hand from the URL below; this script then only checksums it.
"""
from download_data import ROOT, RAW, get
import json, hashlib, datetime
sources = json.loads((ROOT/'data/metadata/sources.json').read_text())
API = 'https://data.api.abs.gov.au/rest/data/ABS,'
CABEE = 'https://www.abs.gov.au/statistics/economy/business-indicators/counts-australian-businesses-including-entries-and-exits/'
# Residential building approvals, Western Downs (LGA 37310), value of building jobs, all sectors and types of work.
# One file per LGA-boundary vintage; each later vintage revises the months it shares with the previous one.
items = [(f'abs-ba-lga{v}-wd.csv', API + f'BA_LGA{v}/2.9..100..37310.M?format=csvfilewithlabels', 'ABS',
          f'Building Approvals by LGA ({v} boundaries), monthly, value of residential building jobs (A$ thousand), Western Downs') for v in range(2018, 2027)]
items += [(f'abs-ba-units-lga{v}-wd.csv', API + f'BA_LGA{v}/1.9.TOT.100..37310.M?format=csvfilewithlabels', 'ABS',
           f'Building Approvals by LGA ({v} boundaries), monthly, number of residential dwelling units, total work, Western Downs') for v in range(2018, 2027)]
items += [
 ('qgso-youth-unemployment-sa4.csv', 'https://www.qgso.qld.gov.au/issues/9666/employment-growth-unemployment-rate-participation-rate-youth-unemployment-rate-qld-sa4-201212-202610.csv', 'QGSO',
  'Modelled youth unemployment rate (15-24), 12-month moving average, Queensland SA4 (ASGS 2016), Dec 2012 to Oct 2026; ABS Regional Labour Force and Queensland Treasury estimates'),
 ('cabee-816510-jun2018-jun2022.xlsx', CABEE + 'jul2018-jun2022/816510.xlsx', 'ABS', 'Counts of Australian Businesses, June 2018 to June 2022 (release of 2022); businesses by LGA by industry by employment size, June 2020-2022'),
 ('cabee-8165DC10-jun2020-jun2024.xlsx', CABEE + 'jul2020-jun2024/8165DC10.xlsx', 'ABS', 'Counts of Australian Businesses, June 2020 to June 2024 (release of 2024); businesses by LGA by industry by employment size, June 2022-2024'),
 ('tourism-strategy.pdf', 'https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/economic-development/tourism-destination-events-strategy-document-ver-22.02.23.pdf', 'WDRC',
  'Tourism & Destination Events Strategy 2023-2028 (version 22.02.23); baselines as at January 2023'),
]
LIC = {'ABS': 'CC BY 4.0', 'QGSO': 'CC BY 4.0 (State of Queensland)'}
for name, url, inst, period in items:
    p = RAW/name
    try:
        if not p.exists():
            if inst == 'WDRC': print('Place by hand:', name, '<-', url); continue
            print('Downloading', name, flush=True); p.write_bytes(get(url))
        sha = hashlib.sha256(p.read_bytes()).hexdigest()
        r = dict(id=name, name=name, institution=inst, original_url=url, download_url=url, publication_date=None, reference_period=period,
                 downloaded_at=next((s['downloaded_at'] for s in sources if s['id'] == name and s['sha256'] == sha), datetime.datetime.now(datetime.timezone.utc).isoformat()),
                 license=LIC.get(inst, 'Council copyright; source extracts only, no document republication'), coverage='Queensland/Western Downs',
                 units='A$ thousand / per cent / businesses / document', sha256=sha, bytes=p.stat().st_size,
                 transformations='Region subset or evidence extraction', limitations='Reference-period snapshot; later releases revise earlier periods')
        sources = [s for s in sources if s['id'] != name] + [r]
        print(name, p.stat().st_size, flush=True)
    except Exception as e: print('Unavailable', name, type(e).__name__, flush=True)
(ROOT/'data/metadata/sources.json').write_text(json.dumps(sources, indent=2))
