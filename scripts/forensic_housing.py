"""Independent RTA workbook reconciliation: exact sheet/row/quarter; no market scraping."""
from pathlib import Path
import pandas as pd,csv,json
ROOT=Path(__file__).resolve().parents[1];p=ROOT/'data/raw/rta-bond-statistics.xlsx'
records=[]
for rent_sheet,bond_sheet,names in [('4 sub-rents','5 sub-new-bonds',['Dalby','Chinchilla','Miles','Tara','Jandowae','Wandoan']),('7 lga-rents ','8 lga-new-bonds',['Western Downs (R)'])]:
 r=pd.read_excel(p,sheet_name=rent_sheet,header=None);b=pd.read_excel(p,sheet_name=bond_sheet,header=None)
 cols=[c for c in range(4,r.shape[1]) if pd.notna(r.iloc[5,c]) and pd.notna(r.iloc[6,c])];c=cols[-1];period=f'{int(r.iloc[6,c])}-{r.iloc[5,c]}'
 for name in names:
  rs=r[r[2].astype(str).str.casefold()==name.casefold()]
  for typ in ['Flat 1','Flat 2','Flat 3','House 2','House 3','House 4','Townhouse 2','Townhouse 3','All dwellings']:
   rr=rs[rs[3].astype(str).str.strip()==typ];bb=b[(b[2].astype(str).str.casefold()==name.casefold())&(b[3].astype(str).str.strip()==typ)]
   v=rr.iloc[0,c] if len(rr)==1 else None;bond=bb.iloc[0,c] if len(bb)==1 else None
   clean=lambda x:None if x is None or pd.isna(x) else float(x)
   records.append(dict(locality=name,type=typ,period=period,rent=clean(v),newBonds=clean(bond),bondSheet=bond_sheet,bondRow=int(bb.index[0])+1 if len(bb)==1 else None,sheet=rent_sheet,row=int(rr.index[0])+1 if len(rr)==1 else None,column=c+1,status='VERIFIED_PRIMARY_SOURCE' if clean(v) is not None else 'UNVERIFIED',note='Missing/suppressed is not zero; new bonds not advertised prices'))
with (ROOT/'docs/HOUSING_RTA_RECONCILIATION.csv').open('w') as f:
 w=csv.DictWriter(f,records[0].keys(),lineterminator='\n');w.writeheader();w.writerows(records)
(ROOT/'public/data/housing-reconciliation.json').write_text(json.dumps(records,indent=1))
print('RTA rows',len(records),'published numeric rents',sum(x['rent'] is not None for x in records))
for x in records:
 if x['type'] in ['All dwellings','House 3','House 4']:print(x['locality'],x['type'],x['period'],x['rent'],x['newBonds'])
