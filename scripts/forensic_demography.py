"""Read every published ERP year and latest component directly from ABS cells."""
from pathlib import Path
import json,csv,math,openpyxl
ROOT=Path(__file__).resolve().parents[1]
def main():
    d=json.loads((ROOT/'public/data/observatory.json').read_text());out=[]
    def record(i,path,value,file,sheet,row,col,original):
        assert math.isclose(value,original,abs_tol=1e-8),(path,value,original)
        out.append(dict(pointer=f'/regions/{i}/erp/{path}',published=value,original=original,file=file,sheet=sheet,row=row,column=col,difference=value-original))
    file='32180DS0002_2024-25.xlsx';wb=openpyxl.load_workbook(ROOT/'data/raw'/file,read_only=True,data_only=True)
    for i,r in enumerate(d['regions']):
        sheet='Table 8' if r['code']=='3' else 'Table 3'
        code=int(r['code'].removeprefix('LGA'))
        for n,row in enumerate(wb[sheet].iter_rows(values_only=True),1):
            if row[0]==code:
                for col,k in enumerate(['erp2024','erp2025','change','changePct','naturalIncrease','netInternal','netOverseas','area','density'],3):
                    record(i,k,r['erp'][k],file,sheet,n,col,row[col-1])
                break
        else:raise ValueError(r['code'])
    for i,r in enumerate(d['regions']):
        file='32180DS0003_2001-25.xlsx' if r['code']=='3' else '32180DS0004_2001-25.xlsx'
        sheet='Table 5' if r['code']=='3' else 'Table 1';wb=openpyxl.load_workbook(ROOT/'data/raw'/file,read_only=True,data_only=True)
        code=int(r['code'].removeprefix('LGA'))
        for n,row in enumerate(wb[sheet].iter_rows(values_only=True),1):
            if row[0]==code:
                firstcol=3
                for year,value in r['erp']['series'].items():
                    col=firstcol+int(year)-2001;record(i,'series/'+year,value,file,sheet,n,col,row[col-1])
                break
        else:raise ValueError(r['code'])
    with (ROOT/'docs/FORENSIC_ERP_CELLS.csv').open('w') as f:
        w=csv.DictWriter(f,out[0],lineterminator='\n');w.writeheader();w.writerows(out)
    print(f'{len(out)}/{len(out)} published ERP cells match original ABS workbooks')
if __name__=='__main__':main()
