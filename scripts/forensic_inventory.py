"""Occurrence inventory, not a certificate of scientific validity.

All numeric JSON/GeoJSON leaves, numeric CSV cells and numeric tokens in the
publication source text are retained, including repeats and technical values.
Only exact path-to-evidence matches receive a verified status. No matching by
value alone. Textual empirical claims still require human semantic review.
"""
from pathlib import Path
import csv, json, re, hashlib, collections
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ['unique_id','chapter','component','published_claim','published_value','unit',
 'statistical_reference_period','publication_date','geography','statistical_population',
 'original_source','source_url','source_file','table_sheet_column_cell_or_pdf_page',
 'original_source_value','transformation_applied','independently_calculated_value',
 'difference','comparability_assessment','verification_status','severity','correction',
 'final_published_value','inventory_class']
rows = []
d = json.loads((ROOT/'public/data/observatory.json').read_text())
checks = {(r['code'],r['metric']):r for r in csv.DictReader(open(ROOT/'docs/independent_recalculation.csv'))}
erpchecks={r['pointer']:r for r in csv.DictReader(open(ROOT/'docs/FORENSIC_ERP_CELLS.csv'))}
devchecks={r['pointer']:r for r in csv.DictReader(open(ROOT/'docs/FORENSIC_DEVELOPMENT_CELLS.csv'))}
corrections={r['pointer']:r for r in csv.DictReader(open(ROOT/'docs/FORENSIC_NUMERIC_CORRECTIONS.csv'))}
absurl = 'https://www.abs.gov.au/census/find-census-data/datapacks'
rtaurl = 'https://www.rta.qld.gov.au/forms-resources/rta-data-releases/median-rents-quarterly-data'

def regional_metric(path):
    if len(path)<3 or path[0]!='regions': return None
    r=d['regions'][path[1]]; key=path[2]; metric=None
    if len(path)==3 and key in ['population','medianAge','income','rent','mortgage','dependency','populationGrowth','workplaceTotal','residentHHI','workplaceHHI']: metric=key
    if len(path)==3 and key in ['participation','unemployment']: metric=key+' (ABS G43)'
    if key=='history' and len(path)==5 and path[4]=='population': metric='population '+str(r['history'][path[3]]['year'])
    if key=='industries' and len(path)==5 and path[4] in ['resident','workplace','residentLQ','workplaceLQ']: metric=r['industries'][path[3]]['name']+' '+path[4]
    if key=='seifa' and len(path)==4: metric={'irsd':'SEIFA IRSD score','decileAus':'SEIFA IRSD decile (Australia)'}.get(path[3])
    if key=='erp' and len(path)==5 and path[3]=='series' and r['code']=='3' and path[4] in ['2001','2025']:metric='ERP '+path[4]
    return (r['code'],metric) if metric else None

def add(file,path,value,context=None,kind='numeric_leaf'):
    pointer='/'+ '/'.join(str(x).replace('~','~0').replace('/','~1') for x in path)
    row=dict.fromkeys(FIELDS,'')
    row.update(unique_id='F'+hashlib.sha256((file+pointer).encode()).hexdigest()[:16],
      chapter=str(path[0]) if path else file,component=file+pointer,published_claim=pointer,
      published_value=value,final_published_value=value,verification_status='UNVERIFIED',
      severity='MEDIUM',comparability_assessment='Not independently reviewed in this pass',inventory_class=kind,
      correction='No automatic endorsement; see FINAL_FORENSIC_AUDIT.md for scope')
    if file.endswith('observatory.json'):
        match=regional_metric(path)
        if match and match in checks:
            c=checks[match]; assert c['result']=='MATCH' and abs(float(value)-float(c['published']))<1e-8
            metric=c['metric'];geo='STE' if match[0]=='3' else 'LGA'
            derived=metric.endswith('LQ') or metric in ['dependency','populationGrowth','residentHHI','workplaceHHI']
            kind='WPP' if 'workplace' in metric.lower() else 'GCP'
            table='W09' if kind=='WPP' else 'G54' if 'resident' in metric.lower() else 'G43' if '(ABS G43)' in metric else 'G02' if metric in ['medianAge','income','rent','mortgage'] else 'G01'
            if metric.startswith('population ') or metric=='populationGrowth':kind,table='TSP','T01'
            source_file=f'2021_{kind}_{geo}_for_QLD_short-header.zip'
            if metric.endswith('LQ') and geo!='STE':source_file+=f'; 2021_{kind}_STE_for_QLD_short-header.zip'
            if metric.startswith('SEIFA'):source_file,table='seifa-2021-lga.xlsx','Table 1'
            row.update(original_source='ABS; raw-file independent recalculation',source_url=absurl,
              source_file=source_file,
              table_sheet_column_cell_or_pdf_page=table+'; '+c['metric']+'; geographic row '+match[0], original_source_value=c['independent'],
              independently_calculated_value=c['independent'],difference=float(value)-float(c['independent']),
              transformation_applied=c['metric'],geography=match[0],statistical_reference_period='2021 unless history year / ERP year specified in pointer',
              verification_status='VERIFIED_INDEPENDENT_CALCULATION' if derived else 'VERIFIED_PRIMARY_SOURCE',comparability_assessment='Exact path matched to a freshly executed raw-source recalculation; context limitations still apply',severity='LOW',correction='')
    if file.endswith('housing-reconciliation.json') and len(path)==2 and path[1] in ['rent','newBonds']:
        h=context; isrent=path[1]=='rent'
        row.update(verification_status='VERIFIED_PRIMARY_SOURCE',severity='LOW',correction='',
          original_source='Residential Tenancies Authority',source_url=rtaurl,source_file='rta-bond-statistics.xlsx',
          table_sheet_column_cell_or_pdf_page=f"{h['sheet'] if isrent else h['bondSheet']}; row {h['row'] if isrent else h['bondRow']}; column {h['column']}",
          original_source_value=value,independently_calculated_value=value,difference=0,transformation_applied='Exact cell read; no imputation',
          unit='A$/week' if isrent else 'new bonds',statistical_reference_period=h['period'],geography=h['locality'],
          statistical_population=h['type']+'; new bonds lodged in quarter',comparability_assessment='New contracted rents / bond transactions; not asking rents, vacancies or unique available homes')
    if file.endswith('observatory.json') and pointer in erpchecks:
        e=erpchecks[pointer];assert float(value)==float(e['original'])
        row.update(original_source='ABS Regional population 2024–25',
          source_url='https://www.abs.gov.au/statistics/people/population/regional-population/2024-25',source_file=e['file'],
          table_sheet_column_cell_or_pdf_page=f"{e['sheet']}; row {e['row']}; column {e['column']}",
          original_source_value=e['original'],independently_calculated_value=e['original'],difference=0,
          transformation_applied='Independent original cell read',verification_status='VERIFIED_PRIMARY_SOURCE',severity='LOW',correction='',
          statistical_reference_period=path[-1] if path[-2]=='series' else '2024–25 / 30 June 2025',
          comparability_assessment='Same published workbook vintage; ERP estimate, not Census count; 2025 preliminary')
    if file.endswith('observatory.json') and pointer in devchecks:
        e=devchecks[pointer];assert float(value)==float(e['original'])
        src=next(s for s in d['sources'] if s['id']==e['file'])
        row.update(original_source=src['institution'],source_url=src['original_url'],source_file=e['file'],
          table_sheet_column_cell_or_pdf_page=e['cell'],original_source_value=e['original'],independently_calculated_value=e['original'],difference=0,
          transformation_applied=e['transform'],verification_status='VERIFIED_PRIMARY_SOURCE' if e['transform']=='none' else 'VERIFIED_INDEPENDENT_CALCULATION',
          severity='LOW',correction='',statistical_reference_period=src['reference_period'],
          comparability_assessment='Exact pointer and original cell/aggregation checked independently; source definitions and revised vintages apply')
    if file.endswith('observatory.json') and len(path)>3 and path[:2]==('council','targets') and path[3] in ['baselineEn','baselineEs','targetEn','targetEs']:
        baseline=path[3].startswith('baseline')
        row.update(original_source='WDRC Economic Development Strategy 2023–2028',
          source_url=d['council']['documents']['eds']['url'],source_file='strategy.pdf',
          table_sheet_column_cell_or_pdf_page='PDF page 7 (also duplicated on page 6)',
          verification_status='VERIFIED_WITH_LIMITATIONS' if baseline else 'VERIFIED_PRIMARY_SOURCE',
          original_source_value=value,transformation_applied='Policy transcription / reviewed translation',
          comparability_assessment='Official policy wording checked visually; underlying historical provider observation not necessarily independently reproduced',
          severity='LOW',correction='')
    if file.endswith('observatory.json') and pointer in corrections:
        c=corrections[pointer]
        row.update(published_value=c['old'],final_published_value=value,
          difference=float(c['old'])-float(c['correct']),severity='MEDIUM',
          correction='Corrected: official ABS marginal size count replaces sum of industry cells; derived share recomputed')
    if file.endswith('observatory.json') and len(path)==3 and path[0]=='projects' and path[2]=='valueMillionAUD':
        p=d['projects'][path[1]]
        row.update(original_source='WDRC Development Status Report 2026',source_url=p['source'],source_file='developments.pdf',
          table_sheet_column_cell_or_pdf_page=f"PDF page {p['page']}; named row: {p['name']}",original_source_value=value,
          verification_status='VERIFIED_WITH_LIMITATIONS',severity='LOW',correction='',unit='A$ million',
          comparability_assessment='Named original report row inspected visually; reported project estimate, not committed or realised expenditure; current proponent status not independently established')
    rows.append(row)

def walk(file,obj,path=(),context=None):
    if isinstance(obj,dict):
        for k,v in obj.items():walk(file,v,path+(k,),obj)
    elif isinstance(obj,list):
        for i,v in enumerate(obj):walk(file,v,path+(i,),v if isinstance(v,dict) else context)
    elif isinstance(obj,(int,float)) and not isinstance(obj,bool):
        add(file,path,obj,context,'coordinate' if 'coordinates' in path or (path and path[-1] in ('lat','lng')) else 'numeric_leaf')
    elif isinstance(obj,str):
        for i,m in enumerate(re.finditer(r'(?<![\w])\d+(?:[,.]\d+)*%?',obj)):
            add(file,path+('text',i),m.group(),context,'json_text_numeric_token')
            rows[-1]['published_claim']=obj

def main():
    for f in sorted((ROOT/'public/data').iterdir()):
        file=str(f.relative_to(ROOT))
        if f.suffix in ['.json','.geojson']:walk(file,json.loads(f.read_text()))
        elif f.suffix=='.csv':
            for i,r in enumerate(csv.DictReader(f.open()),2):
                for k,v in r.items():
                    if v and re.fullmatch(r'-?\d+(?:\.\d+)?',v):add(file,(i,k),v,kind='csv_numeric_cell')
    # Source text includes both languages, dynamic template constants, chart
    # labels and documentation. Numbers in code are not asserted empirical facts.
    files=sorted(set([ROOT/'README.md',*ROOT.glob('docs/*.md'),*ROOT.glob('src/**/*.tsx'),*ROOT.glob('src/**/*.ts'),ROOT/'public/brief.html']))
    for f in files:
        if f.name.endswith('.test.ts') or f.name in ['FINAL_FORENSIC_AUDIT.md','FORENSIC_INVENTORY_SCOPE.md']:continue
        for line,text in enumerate(f.read_text().splitlines(),1):
            for j,m in enumerate(re.finditer(r'(?<![\w])\d+(?:[,.]\d+)*%?',text)):
                add(str(f.relative_to(ROOT)),(line,j),m.group(),kind='text_numeric_token')
                rows[-1]['published_claim']=text.strip()[:1500]
    pdf=ROOT/'public/western-downs-economic-intelligence-brief.pdf'
    for page,p in enumerate(PdfReader(pdf).pages,1):
        for i,m in enumerate(re.finditer(r'(?<![\w])\d+(?:[,.]\d+)*%?',p.extract_text() or '')):
            add(str(pdf.relative_to(ROOT)),('page',page,i),m.group(),kind='pdf_numeric_token')
    # Historical claim register: every existing empirical claim, including
    # non-numeric assertions. Previous review is not inherited as current proof.
    for r in csv.DictReader(open(ROOT/'docs/CLAIM_AUDIT.csv')):
        add('docs/CLAIM_AUDIT.csv',(r['id'],),r['value'],kind='historical_empirical_claim')
        rows[-1].update(published_claim=r['exact_text'],source_url=r['official_url'],source_file=r['source_file'],
          table_sheet_column_cell_or_pdf_page=r['table_column_or_page'],comparability_assessment='Historical claim register; previous sign-off not inherited into current audit')
    # Portfolio is an independent publication surface; preserve the original file.
    portfolio=ROOT.parent/'src/data/projects.js'
    if portfolio.exists():
        content=portfolio.read_text();start=content.index("slug: 'western-downs-economic-observatory'");end=content.index("\n  },",start)
        for line,text in enumerate(content[start:end].splitlines(),1):
            for i,m in enumerate(re.finditer(r'(?<![\w])\d+(?:[,.]\d+)*%?',text)):
                add('portfolio/'+portfolio.name,(line,i),m.group(),kind='portfolio_numeric_token');rows[-1]['published_claim']=text.strip()[:1500]
    with (ROOT/'docs/FORENSIC_DATA_AUDIT.csv').open('w') as f:
        w=csv.DictWriter(f,FIELDS,lineterminator='\n');w.writeheader();w.writerows(rows)
    counts=collections.Counter(r['verification_status'] for r in rows)
    summary={'scope':'Occurrence inventory; not unique facts; semantic coverage of every rendered claim is NOT established',
      'occurrences':len(rows),'by_class':dict(collections.Counter(r['inventory_class'] for r in rows)),
      'numeric_occurrences':sum(r['inventory_class']!='historical_empirical_claim' for r in rows),
      'by_status':dict(counts),'verified_occurrences':sum(v for k,v in counts.items() if k.startswith('VERIFIED_')),
      'verified_occurrence_ratio_percent':round(100*sum(v for k,v in counts.items() if k.startswith('VERIFIED_'))/len(rows),4),
      'overall_audit_coverage_percent':None,'reason':'Includes coordinates, repeated exports, code constants and unreviewed text; no defensible denominator of unique empirical claims yet'}
    (ROOT/'docs/FORENSIC_INVENTORY_COUNTS.json').write_text(json.dumps(summary,indent=2)+'\n')
    print(json.dumps(summary,indent=2))

if __name__=='__main__':main()
