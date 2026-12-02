"""ABS Regional population 2024-25: Estimated Resident Population (ERP) at 30 June.

ERP is a different measure from Census usual-resident counts; the two are kept
in separate fields and never mixed in one series.
"""
from pathlib import Path
import json
import pandas as pd
ROOT=Path(__file__).resolve().parents[1]
LGAS={'LGA37310':'37310','LGA36910':'36910','LGA34860':'34860','LGA36630':'36630'}
COMPONENTS=['erp2024','erp2025','change','changePct','naturalIncrease','netInternal','netOverseas','area','density']
def rows(sheet,file,codes):
 d=pd.read_excel(ROOT/'data/raw'/file,sheet_name=sheet,header=None,dtype={0:str})
 return {c:d[d[0]==c].iloc[0] for c in codes}
def main():
 series=rows('Table 1','32180DS0004_2001-25.xlsx',LGAS.values())
 comp=rows('Table 3','32180DS0002_2024-25.xlsx',LGAS.values())|rows('Table 8','32180DS0002_2024-25.xlsx',['3'])
 out={}
 # Queensland 2001-2025 from DS0003 Table 5 (states); must agree with DS0002 Table 8 for 2024 and 2025.
 st=pd.read_excel(ROOT/'data/raw/32180DS0003_2001-25.xlsx',sheet_name='Table 5',header=None,dtype={0:str})
 qld=st[st[0]=='3'].iloc[0]; qseries={str(y):float(v) for y,v in zip(range(2001,2026),qld.iloc[2:27])}
 for code,raw in {**LGAS,'3':'3'}.items():
  c=comp[raw];e=dict(zip(COMPONENTS,[float(v) for v in c.iloc[2:11]]))
  assert e['erp2025']-e['erp2024']==e['change'],code
  e['series']={str(y):float(v) for y,v in zip(range(2001,2026),series[raw].iloc[2:27])} if raw in series else qseries
  if raw=='3':assert qseries['2024']==e['erp2024'] and qseries['2025']==e['erp2025'],'DS0003 vs DS0002 Queensland mismatch'
  if raw in series:assert e['series']['2025']==e['erp2025'] and e['series']['2024']==e['erp2024'],code
  out[code]=e
 (ROOT/'data/processed/erp.json').write_text(json.dumps(out,indent=2))
 print({k:(v['erp2025'],v['changePct']) for k,v in out.items()})
if __name__=='__main__':main()
