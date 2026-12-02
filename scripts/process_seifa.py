"""ABS SEIFA 2021 (IRSD) for the four Western Downs SA2s and the comparison LGAs.

Population columns in the SEIFA files are cross-checked against the Census figures already
published, so the join is verified rather than assumed. Queensland (state) has no SEIFA score.
"""
from pathlib import Path
import json
import pandas as pd
ROOT=Path(__file__).resolve().parents[1]
def table(name,sheet):
 d=pd.read_excel(ROOT/'data/raw'/name,sheet_name=sheet,header=None,dtype={0:str})
 return d[d[0].str.fullmatch(r'\d+',na=False)].set_index(0)
def main():
 t1,t2=table('seifa-2021-lga.xlsx','Table 1'),table('seifa-2021-lga.xlsx','Table 2')
 s1,s2=table('seifa-2021-sa2.xlsx','Table 1'),table('seifa-2021-sa2.xlsx','Table 2')
 regions={r['code']:r for r in json.loads((ROOT/'data/processed/indicators.json').read_text())}
 out={'lga':{},'sa2':{}}
 for code in ['37310','36910','34860','36630']:
  # Table 1: IRSD score col 2, decile col 3, usual residents col 10; Table 2 (IRSD): state decile col 11.
  pop=float(t1.loc[code,10]); assert pop==regions['LGA'+code]['population'],(code,pop)
  out['lga']['LGA'+code]=dict(irsd=float(t1.loc[code,2]),decileAus=int(t1.loc[code,3]),decileQld=int(t2.loc[code,11]),population=pop)
 social=json.loads((ROOT/'public/data/social.geojson').read_text())
 for f in social['features']:
  c=f['properties']['SA2_CODE21']
  assert float(s1.loc[c,10])==f['properties']['population'],(c,'SEIFA population differs from Census G01')
  f['properties'].update(irsd=float(s1.loc[c,2]),irsdDecile=int(s1.loc[c,3]),irsdDecileQld=int(s2.loc[c,11]))
  out['sa2'][c]=dict(name=f['properties']['SA2_NAME21'],irsd=float(s1.loc[c,2]),decileAus=int(s1.loc[c,3]),decileQld=int(s2.loc[c,11]))
 (ROOT/'public/data/social.geojson').write_text(json.dumps(social,separators=(',',':')))
 (ROOT/'data/processed/seifa.json').write_text(json.dumps(out,indent=2))
 print(out)
if __name__=='__main__':main()
