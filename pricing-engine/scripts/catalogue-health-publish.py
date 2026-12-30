"""Carry forward public reports on ordinary app pushes or a failed audit.
No account, collection or environment credentials are included in the report."""
import argparse,datetime,json,os,urllib.request
from pathlib import Path
def save(path,data):
    tmp=path.with_suffix('.json.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')));tmp.replace(path)
def retrieve(base,name):
    if not base:return None
    try:
        url=base.rstrip('/')+'/data/'+name
        with urllib.request.urlopen(url,timeout=15) as r:
            body=r.read(25_000_001)
            if len(body)>25_000_000:return None
            d=json.loads(body)
            return d if d.get('schemaVersion')==1 and d.get('generatedAt') else None
    except Exception:return None
cli=argparse.ArgumentParser();cli.add_argument('--site',required=True);cli.add_argument('--previous',default='');cli.add_argument('--failed',action='store_true');cli.add_argument('--force',action='store_true');args=cli.parse_args()
p=Path(args.site)/'data';p.mkdir(parents=True,exist_ok=True)
report=p/'catalogue-health-v1.json';state=p/'catalogue-health-state-v1.json'
if args.failed:
    try:d=json.loads(report.read_text())
    except Exception:d=retrieve(args.previous,report.name)
    attempted=datetime.datetime.now(datetime.timezone.utc).isoformat()
    if not d:d={'schemaVersion':1,'generatedAt':attempted,'totals':{},'sets':[],'issues':[],'categories':{},'changes':{},'snapshot':{}}
    d['status']='failed';d['attemptedAt']=attempted
    d['scope']='Latest automated check failed; showing the previous saved results if available.'
    d['notes']=['The audit failed on '+attempted+'. The regular app and pricing publication will continue. No figures were fabricated.']+[n for n in d.get('notes',[]) if not n.startswith('The audit failed on ')]
    save(report,d)
else:
    saved=retrieve(args.previous,report.name)
    if saved:save(report,saved)
    prev=retrieve(args.previous,state.name)
    if prev and isinstance(prev.get('rows'),dict):save(state,prev)
    run=args.force or not saved or saved.get('schemaVersion')!=1 or saved.get('status')=='failed'
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'],'a') as f:f.write('run='+str(run).lower()+'\n')
    print('Catalogue health audit will run:',run,'; previous report restored:',bool(saved))
