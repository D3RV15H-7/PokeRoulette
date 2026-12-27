#!/usr/bin/env python3
"""Audit the actual displayed PokéRoulette variants in a fresh local browser.

Optional tooling: Python Playwright and a Chromium executable. No account or
external network access. Use the source-card-metadata from the pricing stage
and the current published prices-v1 snapshot. For example:
  python audit-displayed-printings.py --html-root .. --metadata data/source-card-metadata-v1.json \
    --snapshot data/prices-v1.json --chromium /path/to/chromium --output displayed-printings.json
This counts eligible source-card groups in the price snapshot; manual cards
absent from that snapshot are a separate checklist (see audit report).
"""
from playwright.sync_api import sync_playwright
import argparse,json,sys,re,subprocess,socket,time,atexit
from pathlib import Path
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--html-root',required=True,type=Path)
cli.add_argument('--metadata',required=True,type=Path)
cli.add_argument('--snapshot',required=True,type=Path)
cli.add_argument('--chromium',required=True,type=Path)
cli.add_argument('--output',required=True,type=Path)
args=cli.parse_args()
m=json.load(open(args.metadata))['cards']
s=json.load(open(args.snapshot))
out_path=args.output
with socket.socket() as sock:
 sock.bind(('127.0.0.1',0));port=sock.getsockname()[1]
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(args.html_root.resolve())],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def cleanup():server.terminate()
atexit.register(cleanup);time.sleep(.4)
url=f'http://127.0.0.1:{port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=str(args.chromium.resolve()),args=['--no-sandbox'])
 pg=b.new_page(viewport={'width':393,'height':852})
 pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 pg.goto(url);pg.wait_for_timeout(500)
 expr='''({s,m})=>{
 const gaps=[],priced=[],errors=[],excluded=[],counts={};
 for(const [id,r] of Object.entries(s.cards)){
  const set={id:r.setId,name:s.sets[r.setId]?.name||r.setId};if(isExcludedCollectorSet(set))continue;
  let c={id,name:r.name,setName:set.name,setId:r.setId,number:r.number,localId:r.number,set,baseFinish:r.baseFinish,variants:{},_tcgDexDetailId:id};
  const raw=m[id];
  if(raw&&raw.name===r.name){
   c={...c,...raw,number:r.number,localId:r.number,setId:r.setId,setName:set.name,baseFinish:r.baseFinish,variants:{reverseHolo:raw.variants?.reverse||false,hasNormal:raw.variants?.normal,hasHolo:raw.variants?.holo}};
   captureNamedCardVariantData(c,raw);
  }
  try{
   if(isExcludedCollectorCard(c)||isUnreleasedEnglishPromo(c)){excluded.push(id);continue;}
   activeTcgSet=set;c=sharedPricePatch(c,r,id);
   const opts=getAvailableSetCardVariants(c);
   const group=counts[set.id] ||= {name:set.name,cards:0,variants:0,missing:0};group.cards++;
   for(const opt of opts){
    const price=zoomDisplayedPrintingPrice(c,opt.key,opts.length),q=selectedPrintingQuote(c,opt.key);
    const row={id:c.id,name:c.name,setId:set.id,setName:set.name,number:c.number,printing:opt.printing||decodeNamedVariantKey(opt.key)||({type:opt.key==='reverseHolo'?'reverse':c.baseFinish||'normal',foil:'',subtype:'',size:'standard',stamp:[]}),key:opt.key,label:getSetVariantDisplayLabel(c,opt,opts),price,quote:q||null};
    group.variants++;if(price==='N/A'){gaps.push({...row,providerRows:r.printingQuotes||[]});group.missing++;}else priced.push(id);
   }
  }catch(e){errors.push([id,e.stack]);}
 }
 return {gaps,priced,errors,excluded,counts};
 }'''
 out={'gaps':[],'priced':[],'errors':[],'excluded':[],'counts':{}}
 items=list(s['cards'].items())
 for pos in range(0,len(items),400):
  sub=dict(items[pos:pos+400]);batch=pg.evaluate(expr,{'s':{'cards':sub,'sets':s['sets']},'m':{k:m[k] for k in sub if k in m}})
  for key in ('gaps','priced','errors','excluded'):out[key].extend(batch[key])
  for k,v in batch['counts'].items():
   t=out['counts'].setdefault(k,{'name':v['name'],'cards':0,'variants':0,'missing':0})
   for col in ('cards','variants','missing'):t[col]+=v[col]
  if pos%4000==0:print('processed',pos+len(sub), 'missing',len(out['gaps']),'priced',len(out['priced']),'errors',len(out['errors']),flush=True)
 out_path.write_text(json.dumps(out));print('priced',len(out['priced']),'gaps',len(out['gaps']),'excluded',len(out['excluded']),'errors',len(out['errors']));print(out['errors'][:3]);b.close()
