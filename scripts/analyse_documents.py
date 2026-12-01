"""Deterministic, page-linked evidence extraction. No language model required."""
from pathlib import Path
from pypdf import PdfReader
import json,re
ROOT=Path(__file__).resolve().parents[1]
def main():
 texts={}
 for name in ['strategy','workforce','developments']:
  texts[name]=[p.extract_text() for p in PdfReader(ROOT/f'data/raw/{name}.pdf').pages]
 projects=[]
 for name,location,value,status,page in [('Chinchilla Battery','Brigalow',150,'Complete',4),('Ulinda Park BESS','Hopeland',150,'Recently completed',4),('Western Downs Green Power Hub - Battery','Chinchilla',900,'Underway',4),('Brigalow Peaking Power Station','Brigalow',1000,'Underway',4),('Tuckeroo Battery','Hopeland',850,'Approved',4),('Atlas Expansion Project','Wandoan',494,'Recently completed',9)]:
  flat=' '.join(texts['developments'][page-1].split())
  # Row-level check: name, location, value and status must sit in the same table row
  # (from the project name up to the first status keyword that follows it).
  start=flat.index(name)+len(name);end=re.search(r'Recently completed|Complete|Underway|Approved|Prospective',flat[start:])
  row=flat[start-len(name):start+end.end()]
  assert location in row and f'{value:,}' in row and row.endswith(status),(name,row)
  projects.append(dict(name=name,location=location,valueMillionAUD=value,status=status,industry='Resources' if name.startswith('Atlas') else 'Energy',jobs=None,coordinates=None,reference='2026',checked='2026-12-01',page=page,source='https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/western-downs-development-status-report-2026-v7.pdf',evidence=name))
 pillars=[('Jobs & Skills','Empleo y habilidades','participation','Link training provision to measured employer needs.','Relacionar la formación con necesidades empresariales medidas.'),('Liveability & Infrastructure','Habitabilidad e infraestructura','rent','Track accommodation needs alongside project phases.','Seguir las necesidades de alojamiento según las fases de proyectos.'),('Population','Población','population','Monitor retention and age-specific migration using newer data.','Medir retención y migración por edad con datos más recientes.'),('Productivity & Innovation','Productividad e innovación','workplaceLQ','Investigate local supplier capabilities; LQ is not productivity.','Investigar proveedores locales; LQ no mide productividad.'),('Sustainability & Resilience','Sostenibilidad y resiliencia','workplaceHHI','Monitor exposure to sector-specific employment shocks.','Medir exposición del empleo a choques sectoriales.')]
 strategy=[dict(pillar=p,es=e,indicator=i,opportunity=o,opportunityEs=oe,page=5,source='https://www.wdrc.qld.gov.au/files/assets/public/v/1/business-amp-development/economic-development/economic-development-strategy-document-ver-22.02.23.pdf') for p,e,i,o,oe in pillars]
 (ROOT/'data/metadata/projects.json').write_text(json.dumps(projects,indent=2))
 (ROOT/'data/metadata/strategy.json').write_text(json.dumps(strategy,indent=2))
 evidence=[dict(document=k,page=i+1,text=p) for k,ps in texts.items() for i,p in enumerate(ps)]
 (ROOT/'data/processed/document-evidence.json').write_text(json.dumps(evidence,indent=2))
 print('Validated selected projects:',len(projects),'policy pillars:',len(strategy))
if __name__=='__main__':main()
