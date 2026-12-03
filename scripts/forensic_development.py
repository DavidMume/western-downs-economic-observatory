"""Independent direct-cell / row-sum verification of all development series.

No imports from the production processors; openpyxl instead of pandas.
"""
from pathlib import Path
import json,csv,math,openpyxl
ROOT=Path(__file__).resolve().parents[1]
NAMES={'LGA37310':'Western Downs','LGA36910':'Toowoomba','LGA34860':'Maranoa','LGA36630':'South Burnett','3':'Queensland'}
SIZES=['non','s1_4','s5_19','s20_199','s200']
def main():
    doc=json.loads((ROOT/'public/data/observatory.json').read_text());d=doc['development'];out=[]
    def record(path,expected,file,cell,transform='none'):
        value=doc
        for part in path:value=value[part]
        assert value is None and expected is None or isinstance(value,(int,float)) and isinstance(expected,(int,float)) and math.isclose(value,expected,abs_tol=1e-8),(path,value,expected)
        out.append(dict(pointer='/'+ '/'.join(str(x).replace('~','~0').replace('/','~1') for x in path),published=value,original=expected,file=file,cell=cell,transform=transform))
    file='cabee-8165DC10-jun2021-jun2025.xlsx';w=openpyxl.load_workbook(ROOT/'data/raw'/file,read_only=True,data_only=True)
    for sheet,year in [('Table 3','2023'),('Table 2','2024'),('Table 1','2025')]:
        raw=list(enumerate(w[sheet].iter_rows(values_only=True),1))
        for code,name in NAMES.items():
            if code=='3':marginal=[(n,r) for n,r in raw if r[0]=='Total Queensland']
            else:marginal=[(n,r) for n,r in raw if r[1]==int(code[3:]) and r[4]=='Total']
            assert len(marginal)==1;n,r=marginal[0];p=('development','businesses',code,year)
            record(p+('total',),r[10],file,f'{sheet} row {n}, column 11')
            for col,key in enumerate(SIZES,5):record(p+('size',key),r[col],file,f'{sheet} row {n}, column {col+1}')
            chosen=[(n,r) for n,r in raw if r[0]=='Queensland' and isinstance(r[3],str) and len(r[3])==1 and (code=='3' or r[1]==int(code[3:]))]
            for industry in 'ABCDEFGHIJKLMNOPQRS':
                cells=[(n,r) for n,r in chosen if r[3]==industry]
                record(p+('industry',industry),sum(r[10] for n,r in cells if isinstance(r[10],(int,float))),file,f'{sheet} column 11; rows '+','.join(str(n) for n,r in cells),'sum available industry rows (state; missing excluded); exact industry cell (LGA)')
            expected=sum(r[10] for n,r in chosen if isinstance(r[10],(int,float)) and (code=='3' or r[3]!='X'))
            record(p+('sumOfRows',),expected,file,sheet+' selected industry rows','sum rows; classified LGA vs all state rows as documented')
            erp=next(x for x in doc['regions'] if x['code']==code)['erp']['series'][year]
            record(p+('perThousand',),1000*r[10]/erp,file,f'{sheet} row {n} column 11 + independently checked ABS ERP','1000 × published business total / same-year ERP')
            record(p+('nonEmployingShare',),100*r[5]/r[10],file,f'{sheet} row {n} columns 6,11','100 × official non-employing margin / official total')
    file='salm-smoothed-lga-asgs2025-jun2026.xlsx';w=openpyxl.load_workbook(ROOT/'data/raw'/file,read_only=True,data_only=True);series={};aggregate={}
    for key,sheet in [('rate','Smoothed LGA unemployment rates'),('unemployed','Smoothed LGA unemployment'),('labourForce','Smoothed LGA labour force')]:
        raw=list(enumerate(w[sheet].iter_rows(values_only=True),1));headers=raw[3][1][2:]
        assert [x.strftime('%Y-%m') for x in headers]==d['salm']['quarters']
        for code,name in NAMES.items():
            if code=='3':continue
            n,r=next((n,r) for n,r in raw if r[1]==int(code[3:]));series[code,key]=r[2:]
            if key=='rate':
                for i,expected in enumerate(r[2:]):record(('development','salm',code,key,i),None if expected=='-' else expected,file,f'{sheet} row {n}, column {i+3}')
        if key!='rate':
            qr=[r for n,r in raw if isinstance(r[1],int) and str(r[1]).startswith('3')]
            aggregate[key]=[]
            for i in range(len(headers)):
                v=sum(r[i+2] for r in qr if isinstance(r[i+2],(int,float)))
                aggregate[key].append(v)
    for i in range(len(d['salm']['quarters'])):
        rate=round(100*aggregate['unemployed'][i]/aggregate['labourForce'][i],1)
        record(('development','salm','3','rate',i),rate,file,f'Queensland LGA sums, quarter {i}','100 × aggregate unemployed / aggregate labour force; round 1dp')
    file='rta-bond-statistics.xlsx';w=openpyxl.load_workbook(ROOT/'data/raw'/file,read_only=True,data_only=True)
    for code,name in NAMES.items():
        sheet='10 qld-rents' if code=='3' else '7 lga-rents ';raw=list(enumerate(w[sheet].iter_rows(values_only=True),1));name=name if code=='3' else name+' (R)'
        quarters=[f'{int(y)}-{m}' for m,y in zip(raw[5][1][4:],raw[6][1][4:]) if m is not None and y is not None];assert quarters==d['rents']['quarters']
        for typ in ['All dwellings','House 3']:
            n,r=next((n,r) for n,r in raw if r[2]==name and r[3]==typ)
            for i,expected in enumerate(r[4:4+len(quarters)]):record(('development','rents',code,typ,i),expected,file,f'{sheet} row {n}, column {i+5}')
    file='qgso-projections-lga-2021-2046.xlsx';w=openpyxl.load_workbook(ROOT/'data/raw'/file,read_only=True,data_only=True)
    for scenario in ['low','medium','high']:
        sheet=scenario.title()+' series';raw=list(enumerate(w[sheet].iter_rows(values_only=True),1))
        for code,name in NAMES.items():
            n,r=next((n,r) for n,r in raw if r[0]==name)
            for i,year in enumerate(['2021','2026','2031','2036','2041','2046'],1):record(('development','projections',code,scenario,year),r[i],file,f'{sheet} row {n}, column {i+1}','Scenario, not observation or target')
    with (ROOT/'docs/FORENSIC_DEVELOPMENT_CELLS.csv').open('w') as f:
        w=csv.DictWriter(f,out[0],lineterminator='\n');w.writeheader();w.writerows(out)
    print(f'{len(out)}/{len(out)} development cells and derived values match original sources')
if __name__=='__main__':main()
