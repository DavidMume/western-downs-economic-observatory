"""Regional measures; comparable resident industry series for shift-share."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
def shift_share(r0,r1,q0,q1,total0,total1):
 g=total1/total0-1; gi=q1/q0-1
 return {'state':r0*g,'mix':r0*(gi-g),'competitive':r1-r0*(1+gi),'change':r1-r0}
def main():
 rows=json.loads((ROOT/'data/processed/regions.json').read_text());q=next(r for r in rows if r['code']=='3')
 for r in rows:
  r['populationGrowth']=100*(r['history'][-1]['population']/r['history'][0]['population']-1)
  for basis in ['resident','workplace']:
   total=sum(s[basis] for s in r['industries']);qt=sum(s[basis] for s in q['industries'])
   r[basis+'ClassifiedTotal']=total;r[basis+'HHI']=sum((s[basis]/total)**2 for s in r['industries'])
   for s,qs in zip(r['industries'],q['industries']):s[basis+'LQ']=(s[basis]/total)/(qs[basis]/qt)
  q0=sum(s['history']['2011'] for s in q['industries']);q1=sum(s['history']['2021'] for s in q['industries'])
  for s,qs in zip(r['industries'],q['industries']):
   s['shiftShare']=shift_share(s['history']['2011'],s['history']['2021'],qs['history']['2011'],qs['history']['2021'],q0,q1)
   s['growth']=100*(s['history']['2021']/s['history']['2011']-1) if s['history']['2011'] else None
 (ROOT/'data/processed/indicators.json').write_text(json.dumps(rows,indent=2))
if __name__=='__main__':main()
