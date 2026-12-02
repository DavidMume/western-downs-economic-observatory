from pathlib import Path
import json,hashlib,requests
ROOT=Path(__file__).resolve().parents[1]
rows=json.loads((ROOT/'data/metadata/sources.json').read_text());out=[]
for s in rows:
 if any(k in s['id'] for k in ['cabee','salm','rta-bond','qgso-proj']):
  try:
   r=requests.get(s['download_url'],timeout=90);r.raise_for_status();h=hashlib.sha256(r.content).hexdigest()
   out.append({'id':s['id'],'url':s['download_url'],'retrieved_sha256':h,'registered_sha256':s['sha256'],'match':h==s['sha256'],'bytes':len(r.content)})
  except Exception as e:out.append({'id':s['id'],'error':type(e).__name__,'match':None})
(ROOT/'docs/FRESH_SOURCE_CHECK.json').write_text(json.dumps(out,indent=2));print([(x['id'],x['match']) for x in out])
