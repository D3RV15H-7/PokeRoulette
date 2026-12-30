#!/usr/bin/env python3
"""Read-only catalogue health audit of the prepared Pages app (fresh Chromium).
Uses the app's own printed variant, category, price, and rarity functions.
No Firestore/auth/session data. External access is limited to the existing
CardCorpus JSON metadata, and a small rotating sample of established image URLs.
A missing/failed source is a review candidate, never a deletion instruction.
"""
import argparse, concurrent.futures, datetime as dt, hashlib, json, os, re, sys, threading, urllib.request, urllib.error
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlparse, unquote

UTC=dt.timezone.utc
FIELDS=('cards','versions','priced','missingPrices','stalePrices','unknownPriceDates','artworkRoutes','missingArtwork','unresolvedArtwork','missingRarity','duplicateCandidates','sharedArtworkCandidates','errors')
CAT_FIELDS=('versions','priced','missingPrices','artworkRoutes','missingArtwork','unresolvedArtwork')
BASELINE_FIELDS=('newPrintings','removedPrintings','priceRecovered','artworkRecovered','priceLost','artworkLost','largePriceChanges')
def now(): return dt.datetime.now(UTC)
def parse_date(s):
    try:return dt.datetime.fromisoformat(s.replace('Z','+00:00')).astimezone(UTC)
    except (TypeError,ValueError,AttributeError):return None
def read(p):return json.loads(Path(p).read_text())
def write(p,data):
    p=Path(p);p.parent.mkdir(parents=True,exist_ok=True)
    tmp=p.with_suffix(p.suffix+'.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')));tmp.replace(p)
def fetch_json(url,timeout=12,limit=25_000_000):
    with urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'PokeRoulette catalogue health check (read-only)','Accept':'application/json'}),timeout=timeout) as r:
        data=r.read(limit+1)
        if len(data)>limit:raise ValueError('Metadata response too large')
        return json.loads(data)
def fetch_corpus(slug):
    if not re.fullmatch(r'english/[a-z0-9-]+',slug):return slug,None
    try:
        data=fetch_json('https://pokemon.cardcorpus.com/v1/sets/'+slug+'.json')
        if data.get('id')!=slug or data.get('language')!='en' or not data.get('cards'):raise ValueError('Incomplete source')
        return slug,data
    except Exception as e:
        print('Artwork metadata unavailable:',slug,str(e)[:160],flush=True);return slug,None
def issue(row,kind,severity,detail):
    return {**{k:row.get(k,'') for k in ('setId','setName','cardId','number','name','label','category','variantKey')},'isDefault':row.get('default'),'kind':kind,'severity':severity,'detail':detail}
def price_value(s):
    try:return float(str(s).replace('£','').replace(',','')) if str(s).startswith('£') else None
    except ValueError:return None
def local_asset(site,url):
    p=urlparse(url)
    if not p.netloc or p.hostname in ('127.0.0.1','localhost'):
        f=(site/unquote(p.path.lstrip('/'))).resolve()
        return f if f.is_relative_to(site.resolve()) else None
    return None
def check_remote(url):
    # Already configured image routes only; no page scraping. Check a bounded
    # byte range and MIME type; HTTP success does not establish printing identity.
    domain=urlparse(url).hostname
    if domain not in ('img.cardcorpus.com','assets.tcgdex.net','tcgplayer-cdn.tcgplayer.com','www.serebii.net'):return 'not-sampled'
    try:
        req=urllib.request.Request(url,headers={'User-Agent':'PokeRoulette catalogue health check','Range':'bytes=0-4095','Referer':'https://pokeroulette.co.uk/'})
        with urllib.request.urlopen(req,timeout=10) as r:
            return 'responded' if r.headers.get_content_type().startswith('image/') and len(r.read(4096))>0 else 'review'
    except Exception:return 'review'
def summarize(rows,errors,missing_groups,corpus,config,site,baseline,stamp,price_document,sample_limit):
    totals={k:0 for k in FIELDS};categories={c:{k:0 for k in CAT_FIELDS} for c in ('base','reverse','alternate')}
    sets={};issues=[];current={};card_seen=set();rarity_seen=set();identity_rows={};price_sources={};source_gap_seen=set()
    by_remote={};local_bad=0
    def metrics(row):
        sid=row.get('setId') or 'unknown'
        return sets.setdefault(sid,{'id':sid,'name':row.get('setName') or sid,**{k:0 for k in FIELDS}})
    def bump(group,k,cat=None):
        group[k]+=1;totals[k]+=1
        if cat in categories and k in categories[cat]:categories[cat][k]+=1
    for row in rows:
        group=metrics(row);cat=row['category'];card_key=(row['setId'],row['cardId'])
        if card_key not in card_seen:
            card_seen.add(card_key);bump(group,'cards')
        bump(group,'versions',cat)
        p=price_value(row['price']);priced=p is not None and p>=0
        if priced:
            bump(group,'priced',cat)
            source=row.get('source') or 'Displayed fallback';price_sources[source]=price_sources.get(source,0)+1
            date=parse_date(row.get('quoteDate'))
            if date is None:
                bump(group,'unknownPriceDates');issues.append(issue(row,'unknown-price-date','review','Price is displayed but its exact quote date is unavailable.'))
            elif (stamp-date).total_seconds()>7*86400 or (date-stamp).total_seconds()>86400:
                bump(group,'stalePrices');issues.append(issue(row,'stale-price','review',f'Latest displayed quote is dated {date.date()}; review freshness, not automatically replace.'))
        else:
            bump(group,'missingPrices',cat);issues.append(issue(row,'missing-price','confirmed','The card viewer shows N/A for this exact version.'))
        url=row.get('artwork') or '';asset=local_asset(site,url) if url else None;broken_local=False
        if url and asset is not None and (not asset.is_file() or not asset.stat().st_size):
            local_bad+=1;url='';broken_local=True
        if url:
            art_state='route';bump(group,'artworkRoutes',cat)
            if urlparse(url).hostname in ('img.cardcorpus.com','assets.tcgdex.net','tcgplayer-cdn.tcgplayer.com','www.serebii.net'):
                by_remote.setdefault(url,row)
        elif broken_local:
            art_state='missing';bump(group,'missingArtwork',cat);issues.append(issue(row,'missing-artwork','confirmed','Configured local artwork file is missing from the prepared site.'))
        elif not row.get('default') and (not corpus or any(v is None for v in corpus.values())):
            # No exact route from available sources; a failed metadata request
            # means the absence itself is not proven for affected cards.
            sid=max((k for k in config.get('sets',{}) if row['cardId'].lower().startswith(k.lower()+'-')),key=len,default='');slug=config.get('sets',{}).get(sid)
            if slug and corpus.get(slug) is not None and not row.get('label','').lower().startswith('stamp (play'):
                art_state='missing';bump(group,'missingArtwork',cat);issues.append(issue(row,'missing-artwork','confirmed','No dedicated scan route returned by the current catalogue and available artwork metadata.'))
            else:
                art_state='unresolved';bump(group,'unresolvedArtwork',cat);issues.append(issue(row,'artwork-unresolved','review','No dedicated route returned; external artwork metadata was unavailable or incomplete.'))
        else:
            art_state='missing';bump(group,'missingArtwork',cat);issues.append(issue(row,'missing-artwork','confirmed','No usable dedicated scan route is configured for this version.'))
        if row.get('missingRarity') and card_key not in rarity_seen:
            rarity_seen.add(card_key);bump(group,'missingRarity');issues.append(issue(row,'missing-rarity','review','No verified rarity key row returned; check printed mark or intentional absence.'))
        if row.get('duplicateSource'):
            bump(group,'duplicateCandidates');issues.append(issue(row,'duplicate-candidate','review','Multiple daily-source records resolve to the same set and card identity. Verify before changing ownership.'))
        if row.get('sharedArtwork'):
            bump(group,'sharedArtworkCandidates');issues.append(issue(row,'shared-artwork','review','Two version routes point to the same image; check that the scan actually distinguishes the printing.'))
        if (row.get('sourceKind')=='historical checklist' or row.get('nameConflict')) and card_key not in source_gap_seen:
            source_gap_seen.add(card_key);issues.append(issue(row,'source-gap','review',('Provider names differ for the same set and number: '+row['nameConflict']+'. Verify against the printed front.' if row.get('nameConflict') else 'Historical checklist card has no matching daily price record; check exact identity.')))
        ident='|'.join([row['setId'],row['key'],row['variantKey']])
        if ident in identity_rows:
            bump(group,'duplicateCandidates');issues.append(issue(row,'duplicate-candidate','review','Same displayed collection identity and version key as '+identity_rows[ident]['cardId']+'. Confirm before altering saved ownership.'))
            ident+='|'+row['cardId']
        identity_rows[ident]=row
        current[ident]={'setId':row['setId'],'setName':row['setName'],'cardId':row['cardId'],'number':row['number'],'name':row['name'],'label':row['label'],'category':cat,'price':p,'artwork':art_state}
    for err in errors:
        g=metrics(err);bump(g,'errors');issues.append(issue(err,'audit-error','review',err['detail']))
    for x in missing_groups:
        issues.append(issue({'setId':x['id'],'setName':x['name']},'source-gap','review',f"Expected set ({x['total']} listed cards) not present in this audit."))
    totals['sets']=len([s for s in sets.values() if s['versions']])
    changes={k:0 for k in BASELINE_FIELDS};changes['baselineAt']=baseline.get('generatedAt') if baseline and not errors and not missing_groups else None
    if baseline and not errors and not missing_groups:
        previous=baseline['rows'];old=set(previous);new=set(current)
        for ident in sorted(new-old):
            changes['newPrintings']+=1;issues.append(issue(current[ident],'new-printing','review','New displayed version since the previous comparable check.'))
        for ident in sorted(old-new):
            changes['removedPrintings']+=1;issues.append(issue(previous[ident],'removed-printing','review','Previously displayed version is no longer in the audit; verify intentional removal or provider change.'))
        for ident in sorted(old&new):
            a,b=previous[ident],current[ident];pa,pb=a['price'],b['price']
            if pa is None and pb is not None:
                changes['priceRecovered']+=1;issues.append(issue(b,'price-recovered','confirmed',f'Price now displayed (£{pb:.2f}).'))
            elif pa is not None and pb is None:changes['priceLost']+=1
            elif pa is not None and pb is not None and min(pa,pb)>0 and abs(pb-pa)>=5 and max(pa,pb)/min(pa,pb)>=1.5:
                changes['largePriceChanges']+=1;issues.append(issue(b,'price-change','review',f'£{pa:.2f} → £{pb:.2f}; review large market movement.'))
            if a['artwork']=='missing' and b['artwork']=='route':
                changes['artworkRecovered']+=1;issues.append(issue(b,'artwork-recovered','confirmed','A dedicated artwork route is now configured.'))
            elif a['artwork']=='route' and b['artwork']=='missing':changes['artworkLost']+=1
    # Rotate sampled remote image URLs deterministically daily. A network
    # block or invalid content is a review candidate, not proof of missing art.
    remote_sample=sorted(by_remote,key=lambda u:hashlib.sha256((stamp.date().isoformat()+u).encode()).digest())[:sample_limit]
    sampled=0;responded=0;sample_review=0
    if remote_sample:
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            for url,result in zip(remote_sample,pool.map(check_remote,remote_sample)):
                sampled+=1
                if result=='responded':responded+=1
                elif result=='review':
                    sample_review+=1;issues.append(issue(by_remote[url],'artwork-link-review','review','Rotating image link probe did not return image content; recheck before changing artwork.'))
    notes=[
       'Counts use published catalogue records, independent historical checklists and built-in standalone collections; live provider-only cards not yet in those sources may be absent.',
       'Artwork coverage counts configured dedicated routes (base fronts and exact alternate resolver). It does not verify each physical foil visually or download every image.',
       'Missing rarity means no verified key row, not necessarily a wrong rarity; intentionally unmarked cards should not be assigned a guessed symbol.',
       'Stale-price flag: quote older than seven days, or dated in the future. A large movement flag requires both a £5 change and a 50% ratio change.',
       'Current scope: confirmed physical English-language releases worldwide; unreleased placeholders and excluded products are not collectible rows.',
       f'Artwork metadata files available: {sum(v is not None for v in corpus.values())}/{len(corpus)}. Rotating image links checked: {sampled}; returned image content: {responded}; need review: {sample_review}. Local missing art files: {local_bad}.',
       'New and removed counts compare exact collection/printing identities with the previous comparable health snapshot. No automatic card, price, or collection-tick changes.'
    ]
    if not baseline:notes.append('First comparable snapshot: change counters start once another comparable run is available.')
    partial=bool(errors or missing_groups or not corpus or any(v is None for v in corpus.values()))
    report={'schemaVersion':1,'generatedAt':stamp.isoformat(),'status':'partial' if partial else 'ready',
            'scope':'Published catalogue and built-in checklists · collectible English printings',
            'snapshot':{'generatedAt':price_document.get('generatedAt'),'cardmarketUpdated':price_document.get('cardmarketExtract',{}).get('updated')},
            'totals':totals,'categories':categories,'sets':sorted(sets.values(),key=lambda x:x['name']),
            'issues':issues,'changes':changes,'notes':notes,
            'priceSources':price_sources,'imageLinkSample':{'checked':sampled,'responded':responded,'review':sample_review}}
    state={'schemaVersion':1,'generatedAt':report['generatedAt'],'rows':current}
    return report,state

def run(args):
    from playwright.sync_api import sync_playwright
    site=Path(args.site).resolve();s=read(site/'data/prices-v1.json');m=read(args.metadata)['cards'];rarity=read(site/'data/card-rarities-v1.json')
    if not (s.get('schemaVersion')==1 and len(s.get('cards',{}))>10000 and len(m)>10000 and rarity.get('cards')):raise ValueError('Incomplete audit inputs')
    config=read(site/'assets/variant-artwork/cardcorpus-sets.json')
    slugs=sorted(set(config['sets'].values())|{slug for groups in config.get('prizePacks',{}).values() for packs in groups.values() for slug in packs})
    corpus={}
    if args.offline:corpus={slug:None for slug in slugs}
    else:
        # Use the app's released metadata source (no card photographs downloaded).
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            corpus=dict(pool.map(fetch_corpus,slugs))
    baseline=None
    if (site/'data/catalogue-health-state-v1.json').exists():
        old=read(site/'data/catalogue-health-state-v1.json')
        if old.get('schemaVersion')==1 and len(old.get('rows',{}))>10000:baseline=old
    if args.previous and baseline is None:
        try:
            old=fetch_json(args.previous.rstrip('/')+'/data/catalogue-health-state-v1.json',timeout=12)
            if old.get('schemaVersion')==1 and len(old.get('rows',{}))>10000 and parse_date(old.get('generatedAt')):baseline=old
        except Exception:pass
    if args.baseline:
        old=read(args.baseline)
        if old.get('schemaVersion')==1 and len(old.get('rows',{}))>10000:baseline=old
    class Handler(SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw):super().__init__(*a,directory=str(site),**kw)
        def log_message(self,*a):pass
    server=ThreadingHTTPServer(('127.0.0.1',0),Handler);threading.Thread(target=server.serve_forever,daemon=True).start()
    origin=f'http://127.0.0.1:{server.server_port}/'
    try:
        with sync_playwright() as p:
            launch={'args':['--no-sandbox']}
            if args.chromium:launch['executable_path']=args.chromium
            b=p.chromium.launch(**launch);page=b.new_page(viewport={'width':393,'height':852},reduced_motion='reduce')
            startup_errors=[];page.on('pageerror',lambda e:startup_errors.append(str(e)))
            def route(r):
                url=r.request.url
                if url==origin+'__health_metadata.json':r.fulfill(json={'cards':m});return
                if url.startswith(origin):r.continue_();return
                pr=urlparse(url)
                if pr.scheme=='https' and pr.hostname=='pokemon.cardcorpus.com' and pr.path.startswith('/v1/sets/') and pr.path.endswith('.json'):
                    slug=pr.path[len('/v1/sets/'):-5];data=corpus.get(slug)
                    if data is not None:r.fulfill(status=200,json=data,headers={'Access-Control-Allow-Origin':'*'});return
                r.abort()
            page.route('**/*',route);page.goto(origin,wait_until='domcontentloaded',timeout=60000)
            page.add_script_tag(path=str(Path(__file__).with_name('catalogue-health-runtime.js')))
            page.on('console',lambda msg: print(msg.text,flush=True) if msg.text.startswith('health ') else None)
            print('App loaded; preparing catalogue',flush=True)
            setup=page.evaluate("""async ()=>{const json=path=>fetch(path).then(r=>r.json());const [s,m,rarity]=await Promise.all([json('./data/prices-v1.json'),json('./__health_metadata.json'),json('./data/card-rarities-v1.json')]);return catalogueHealthRuntimeSetup(s,m.cards,rarity)}""")
            print('Auditable groups:',len(setup['groups']),'items:',sum(g[2] for g in setup['groups']),'excluded:',setup['excluded'],'missing groups:',setup['missingGroups'],flush=True)
            rows=[];errors=[];source_issues=[]
            for i,g in enumerate(setup['groups']):
                result=page.evaluate('i=>catalogueHealthRuntimeGroup(i)',i);rows.extend(result['rows']);errors.extend(result['errors']);source_issues.extend(result.get('issues',[]))
                if i%20==0:print('Processed',i+1,len(rows),'variants; errors',len(errors),flush=True)
            if startup_errors:errors.extend({'setId':'_runtime','setName':'App runtime','detail':e} for e in startup_errors)
            b.close()
        if len(rows)<20000:raise ValueError(f'Incomplete catalogue audit ({len(rows)} rows); preserve prior health report')
        report,state=summarize(rows,errors,setup['missingGroups'],corpus,config,site,baseline,now(),s,0 if args.offline else args.sample)
        report['issues'].extend(source_issues)
        # Never use incomplete card enumeration as the comparison baseline.
        if not errors and not setup['missingGroups']:write(site/'data/catalogue-health-state-v1.json',state)
        elif baseline:write(site/'data/catalogue-health-state-v1.json',baseline)
        write(site/'data/catalogue-health-v1.json',report)
        print('HEALTH:',json.dumps({'status':report['status'],'totals':report['totals'],'changes':report['changes']},ensure_ascii=False),flush=True)
    finally:server.shutdown()

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__);cli.add_argument('--site',required=True);cli.add_argument('--metadata',required=True)
    cli.add_argument('--chromium');cli.add_argument('--offline',action='store_true');cli.add_argument('--previous');cli.add_argument('--baseline')
    cli.add_argument('--sample',type=int,default=80);args=cli.parse_args()
    run(args)

