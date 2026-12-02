"""Independent review: raw CSV arithmetic only; no imports from production pipeline."""
from pathlib import Path
import zipfile,csv,json,math,re
ROOT=Path(__file__).resolve().parents[1]
PREFIX=['AgFF','Min','Mnf','EGWWS','Const','WST','RetT','AcFd','TPW','IMT','FinIns','RHRE','ProSTS','AdSup','PubAS','EdTrn','HC_SA','ArtsR','OthSvs']
def raw(kind,geo,table):
 z=zipfile.ZipFile(ROOT/f'data/raw/2021_{kind}_{geo}_for_QLD_short-header.zip');out={}
 for name in z.namelist():
  if re.search('_'+table+r'[A-Z]?_',name) and name.endswith('.csv'):
   for row in csv.DictReader(z.read(name).decode('utf-8-sig').splitlines()):out.setdefault(next(iter(row.values())),{}).update(row)
 return out

def main():
 d=json.loads((ROOT/'public/data/observatory.json').read_text());results=[]
 for geo in ['LGA','STE']:
  w=raw('WPP',geo,'W09');t=raw('TSP',geo,'T34')
  for r in d['regions']:
   if r['code'] not in w:continue
   q=raw('WPP','STE','W09')['3'];row=w[r['code']]
   rv=[float(row[p+'_Tot_P']) for p in PREFIX];qv=[float(q[p+'_Tot_P']) for p in PREFIX]
   for i,v in enumerate(rv):
    expected=(v/sum(rv))/(qv[i]/sum(qv));actual=r['industries'][i]['workplaceLQ']
    results.append([r['code'],chr(65+i),'workplaceLQ',expected,actual,math.isclose(expected,actual,abs_tol=1e-9)])
   results.append([r['code'],'all','HHI',sum((v/sum(rv))**2 for v in rv),r['workplaceHHI'],math.isclose(sum((v/sum(rv))**2 for v in rv),r['workplaceHHI'])])
   # Independently discover raw industry fields, exclude Total/unclassified.
   qt=raw('TSP','STE','T34')['3'];rt=t[r['code']]
   fields=[c for c in rt if re.search(r'_C11(?:_Cen|_Cens)?_P$',c) and not c.startswith(('Tot_','Inad_'))]
   assert len(fields)==19,len(fields)
   q0=sum(float(qt[c]) for c in fields);q1=sum(float(qt[c.replace('C11','C21')]) for c in fields)
   components=[0.,0.,0.]
   for c in fields:
    c1=c.replace('C11','C21');a,b=float(rt[c]),float(rt[c1]);g=q1/q0-1;gi=float(qt[c1])/float(qt[c])-1
    components[0]+=a*g;components[1]+=a*(gi-g);components[2]+=b-a*(1+gi)
   for k,v in zip(['state','mix','competitive'],components):
    actual=sum(i['shiftShare'][k] for i in r['industries']);results.append([r['code'],'all',k,v,actual,math.isclose(v,actual,abs_tol=1e-7)])
 with (ROOT/'docs/REVIEW_RAW_INDUSTRY.csv').open('w') as f:
  cw=csv.writer(f,lineterminator='\n');cw.writerow(['region','industry','metric','raw_recalculation','published','match']);cw.writerows(results)
 assert all(r[-1] for r in results)
 print(f'Independent new raw checks: {len(results)}/{len(results)} match')
if __name__=='__main__':main()
