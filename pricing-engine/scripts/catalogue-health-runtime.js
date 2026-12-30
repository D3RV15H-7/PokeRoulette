/* Executed in a clean browser against the published app. No user account,
   collection storage or live catalogue mutations. Uses real viewer functions. */
async function catalogueHealthRuntimeSetup(s, m, rarity) {
  sharedPriceDocument = s;
  // Cache validation of this immutable audit snapshot; production matching stays unchanged.
  const validate=validSharedPriceDocument, snapshotValid=validate(s);
  validSharedPriceDocument=data=>data===s?snapshotValid:validate(data);
  USD_TO_GBP = s.fx.usd;
  EUR_TO_GBP = s.fx.eur;
  publishedRarityIndex = rarity;
  await loadIndependentCatalogue();
  const listings = getBundledTcgCatalogue().filter(set => !isExcludedCollectorSet(set));
  const allSets = [...listings, ...[...independentCatalogue.sets.values()].filter(set=>!isExcludedCollectorSet(set)),
    ...Object.entries(s.sets).map(([id,r])=>({id,name:r.name})).filter(set=>!isExcludedCollectorSet(set))];
  const setAlias = id => {
    id=String(id||'').toLowerCase();
    const mc=getMcDonaldsSetInfo(id);
    if(mc)return 'mcd'+String(mc.year||id.replace(/\D/g,'')).slice(-2);
    if(/^20\d{2}(?:bw|xy|sm|swsh|sv)$/.test(id))return 'mcd'+id.slice(2,4);
    if(id==='rc')return 'rc';
    if(id==='xya'||id===YELLOW_A_SET_ID)return YELLOW_A_SET_ID;
    const known=verifiedCatalogueSetIdentity(normalizedCollectorSetId(id));
    return known.replace(/^sv0([1-9])(?=\.|$)/,'sv$1');
  };
  const displaySet = id=>setAlias(parentCollectorSetId(setAlias(id)));
  const setMap=new Map();
  for(const set of allSets){
    const id=displaySet(set.id);
    if(!id||isExcludedCollectorSet(set))continue;
    if(!setMap.has(id)||setAlias(set.id)===id&&setMap.get(id).id!==id)
      setMap.set(id,{id,name:verifiedCatalogueDisplayName(set.id,set.name),sourceId:set.id,total:set.total});
  }
  // Use actual app's resolved collection identities, retaining source IDs in cards.
  // Separate provider aliases from likely duplicate physical printings.
  const identity = c => {
    if(c._bundledYellowA)return YELLOW_A_SET_ID+'|'+String(c.id).toLowerCase();
    const seasonal=getSupplementalPromoCard(c);
    if(seasonal)return seasonal.setId+'|'+seasonal.id;
    if(SUPPLEMENTAL_PROMO_BY_SET.has(c.setId||c.set?.id))return String(c.setId||c.set?.id)+'|'+String(c.id);
    const unown=reviewedUnseenUnownSymbol(c);
    const ecard=reviewedEcardHoloAlias(c);
    const n=unown||ecard?.number||normalizeCardNumber(String(c.number||c.localId||'').split('/')[0]).replace(/^%3F$/i,'?');
    const sid=setAlias(c.setId||c.set?.id);
    const originalClassic=/^cel25c(?:c)?$/.test(String(c.setId||c.set?.id||''))&&CLASSIC_COLLECTION_ARTWORK.find(x=>x.scan.toLowerCase()===String(c.id).replace(/^cel25c(?:c)?-/i,'').toLowerCase()&&x.aliases.includes(String(c.name).toLowerCase().replace(/[^a-z0-9]/g,'')));
    const classic=get30thClassicCollectionKey(c)||getClassicCollectionIdentity(c)?.key||originalClassic?.key;
    const fallback=c.id||normalizePokemonCardName(c.name);
    return [sid,classic||((n==='?'&&!unown)?fallback:n)].join('|');
  };
  const mcp = c=>m[c._tcgDexDetailId]||m[c.id];
  const addMeta=(c,raw)=>{
    if(!raw||normalizePokemonCardName(raw.name)!==normalizePokemonCardName(c.name))return c;
    const image=raw.image?{small:raw.image+'/low.webp',large:raw.image+'/high.webp'}:{};
    const merged={...c,rarity:c.rarity||raw.rarity,images:{...image,...(c.images||{})},category:raw.category||c.category,
      baseFinish:c.baseFinish,variants:{...c.variants,reverseHolo:raw.variants?.reverse||c.variants?.reverseHolo||false,
      hasNormal:raw.variants?.normal??c.variants?.hasNormal,hasHolo:raw.variants?.holo??c.variants?.hasHolo}};
    captureNamedCardVariantData(merged,raw);return merged;
  };
  const cards=new Map(), excluded=[];
  const add=(card,rank,source) => {
    if(!card?.id||!card.name||isExcludedCollectorCard(card)||isUnreleasedEnglishPromo(card)){if(card?.id)excluded.push(card.id);return;}
    if(isYellowAAlternateCard(card)&&!card._bundledYellowA)return;
    const key=identity(card), old=cards.get(key);
    if(old){
      // Exact known source identity or alias. Prefer visual/manual metadata,
      // but keep all candidate IDs for an explicit shared source review.
      const ids=[...new Set([...old.ids,card.id])];
      const high=rank>old.rank?card:old.card, low=rank>old.rank?old.card:card;
      const equivalentName=normalizePokemonCardName(high.name)===normalizePokemonCardName(low.name)||high._tcgDexDetailId===low._tcgDexDetailId||high.id===low.id;
      const merged=equivalentName?{...low,...high,images:{...(low.images||{}),...(high.images||{})},smallImg:high.smallImg||low.smallImg,largeImg:high.largeImg||low.largeImg,rarity:high.rarity||low.rarity}:high;
      cards.set(key,{card:merged,rank:Math.max(old.rank,rank),source:rank>old.rank?source:old.source,ids,duplicateSource:old.duplicateSource||(rank===4&&old.rank===4&&old.card.id!==card.id),nameConflict:old.nameConflict||(!equivalentName?low.name+' / '+high.name:null)});
    }else cards.set(key,{card,rank,source,ids:[card.id]});
  };
  // Current daily shared price publication (same record used by card viewer).
  for(const [id,r] of Object.entries(s.cards)){
    const set={id:r.setId,name:s.sets[r.setId]?.name||r.setId};
    if(isExcludedCollectorSet(set))continue;
    const c=addMeta({id,name:r.name,number:r.number,localId:r.number,setId:r.setId,setName:set.name,
      set,_tcgDexDetailId:id,baseFinish:r.baseFinish,variants:{}},m[id]);
    if(setAlias(r.setId)!==YELLOW_A_SET_ID)add(sharedPricePatch(c,r,id),4,'price snapshot');
  }
  console.log("health price cards",cards.size);
  // Historical catalogue is independent of the existence of a quote.
  // Preserve its numbered ID and actual front, but merge exact price records only.
  for(const [sid,rows] of independentCatalogue.cardsBySet.entries()){
    const sourceSet=independentCatalogue.sets.get(sid);
    if(isExcludedCollectorSet(sourceSet)||setAlias(sid)===YELLOW_A_SET_ID)continue;
    for(let c of rows){
      if(sid==='ex10'&&normalizePokemonCardName(c.name)==='unown'&&/^[A-Z!?]$/i.test(String(c.number)))c=independentUnownSubsetCard(c);
      c={...c,setId:c.set.id,setName:c.set.name,localId:c.number,variants:c.variants||{}};
      if(isExcludedCollectorCard(c)||isYellowAAlternateCard(c))continue;
      const rec=sharedPriceRecordForCard(c,s), raw=mcp(c);
      c=addMeta(c,raw);
      if(rec)c=sharedPricePatch(c,rec.record,rec.id);
      add(c,2,rec?'historical + price snapshot':'historical checklist');
    }
  }
  console.log("health historical cards",cards.size);
  // App-defined standalone seasonal cards, rare sample cards and Yellow A.
  const manualSets=[...SUPPLEMENTAL_PROMO_BY_SET.keys(), ...listings.map(set=>set.id).filter(id=>getMcDonaldsSetInfo(id)),
    'mep','sp',YELLOW_A_SET_ID,'rc'];
  for(const sid of new Set(manualSets)){
    let list=[];
    if(sid===YELLOW_A_SET_ID)list=fetchYellowAAlternateCards();
    else if(sid==='sp')list=buildEReaderSampleCards();
    else if(sid==='rc')list=fallbackRadiantCards();
    else if(sid==='mep')list=withWorldwideRunPikachu(MEP_PROMO_CARDS.map(c=>({...c,number:c.number||c.localId,setId:'mep',setName:MEP_PROMO_SET.name,set:MEP_PROMO_SET,images:c.images||{small:c.image?c.image+'/low.webp':'',large:c.image?c.image+'/high.webp':''}})));
    else if(SUPPLEMENTAL_PROMO_BY_SET.has(sid))list=loadSupplementalPromoCards(sid);
    else list=getMcDonaldsCatalogueCards(sid);
    for(let c of list){
      if(isExcludedCollectorCard(c)||isUnreleasedEnglishPromo(c))continue;
      const set=setMap.get(displaySet(sid));
      c={...c,setId:sid,setName:set?.name||c.setName||sid,set:{id:sid,name:set?.name||c.setName||sid},number:c.number||c.localId,localId:c.localId||c.number};
      const rec=sharedPriceRecordForCard(c,s);
      c=addMeta(c,mcp(c));if(rec)c=sharedPricePatch(c,rec.record,rec.id);
      // Runtime-only built-in records supplement the daily publication.
      // Preserve richer historical/price data when the same identity exists.
      add(c,sid===YELLOW_A_SET_ID||sid==='sp'||SUPPLEMENTAL_PROMO_BY_SET.has(sid)?5:0,'built-in checklist');
    }
  }
  // Collapse H1/H01 only with existing verified aliases, never by Pokémon name.
  const groups=new Map();
  for(const obj of cards.values()){
    const card=obj.card;
    const setId=card._bundledYellowA?YELLOW_A_SET_ID:displaySet(card.setId||card.set?.id);
    const set=setMap.get(setId)||{id:setId,name:collectorDisplaySetName(card)};
    obj.set=set;
    const group=groups.get(setId)||[];group.push(obj);groups.set(setId,group);
  }
  window.__healthGroups=[...groups.entries()];
  return {groups:window.__healthGroups.map(([id,rows])=>[id,rows[0]?.set.name,rows.length]),excluded:excluded.length,
      missingGroups:[...setMap.values()].filter(s=>!groups.has(s.id)&&s.total>0).map(s=>({id:s.id,name:s.name,total:s.total}))};
}
async function catalogueHealthRuntimeGroup(index){
  const [groupId,objects]=window.__healthGroups[index], rows=[], errors=[], issues=[];
  const normalArt = url => String(url||'').replace(/(img\.cardcorpus\.com\/s1\/)\d+\//i,'$1front/')
      .replace(/(_(?:\d+w|in_\d+x\d+))(?=\.(?:jpg|png))/i,'').replace(/\/(?:low|high)\.(?:webp|jpg|png)(?:\?.*)?$/i,'/front').split('?')[0];
  const validArt = url => typeof url==='string' && !!url && !url.startsWith('data:') && !/placeholder|artwork-unavailable|cardback/i.test(url) && isValidFrontCardImage(url);
  // Check only existing configured routes. Resolver returns nothing if no
  // dedicated scan; never treat base art fallback as the alternate.
  const process=async ({card,set,source,ids,nameConflict,duplicateSource})=>{
    try{
      activeTcgSet={id:card.setId||card.set?.id,name:card.setName};
      const options=getAvailableSetCardVariants(card);
      if(!options.length)return;
      const rarity=resolveZoomRarityGuideRow(card), rawRarity=String(card.rarity||'');
      const missingRarity=!rarity && !/^(?:none|not applicable)$/i.test(rawRarity) && !/^(?:sve|mee|sp|si1)$/.test(card.setId||'') &&
        !(/^(?:basic )?(?:grass|fire|water|lightning|psychic|fighting|darkness|metal|fairy) energy$/i.test(card.name));
      const key=getCardFingerprint(card)||card.id, defaultKey=options.find(o=>o.primary)?.key||options.find(o=>o.key==='standard')?.key||options[0].key;
      const seen=new Map(), cardRows=[];
      for(const option of options){
        activeTcgSet={id:card.setId||card.set?.id,name:card.setName};
        const label=getSetVariantDisplayLabel(card,option,options),cat=getSetVariantCategory(card,option.key,label,options);
        const quote=selectedPrintingQuote(card,option.key),price=zoomDisplayedPrintingPrice(card,option.key,options.length);
        let art='';
        if(option.key===defaultKey){
          // Base image may be a reviewed override; this does not assert the
          // physical foil is visible on a provider's digital rendering.
          const a=getCardArtworkSources(card);
          art=[...a.large,...a.small].find(validArt)||'';
        }else{
          const a=await window.zoomVariantArtwork.thumbnailFor(card,option,options);
          if(validArt(a))art=a;
        }
        const row={setId:set.id,setName:set.name,cardId:card.id,number:String(card.number||card.localId||''),name:card.name,
          label,category:cat==='alternative'?'alternate':cat,key,variantKey:option.key,price,quoteDate:quote?.updated||null,
          source:quote?.source||null,productId:quote?.productId||null,artwork:art,default:option.key===defaultKey,
          missingRarity:!!missingRarity,sourceKind:source,sourceIds:ids,nameConflict,duplicateSource};
        if(art){
          const n=normalArt(art), prev=seen.get(n);
          if(prev){row.sharedArtwork=true;prev.sharedArtwork=true;}else seen.set(n,row);
        }
        cardRows.push(row);
      }
      // A newly quoted distinct stamped/foil printing not represented by any
      // displayed row is a review candidate, never an automatic addition.
      const represented=new Set(options.map(o=>window.cardCorpusArtwork.uiPrinting(card,o,decodeNamedVariantKey)).filter(Boolean).map(namedVariantKey));
      const sourced=new Set(cardRows.filter(r=>r.productId).map(r=>r.source+'|'+r.productId));
      for(const candidate of card._printingQuotes||[]){
        const printing=normaliseNamedPrinting(candidate.printing),q=candidate.quote;
        if(!printing||printing.size!=='standard'||printing.stamp.some(x=>/^(?:staff|signed|world-championship|trick-or-trade|halloween|pumpkin)$/.test(x))||!q?.productId||!shouldKeepNamedPrinting(printing)||isExcludedReviewedVariantPrinting(card,printing)||
          (!printing.foil&&!printing.stamp.length&&!printing.subtype)||represented.has(namedVariantKey(printing))||
          sourced.has(q.source+'|'+q.productId))continue;
        issues.push({kind:'source-gap',severity:'review',setId:set.id,setName:set.name,cardId:card.id,number:String(card.number||''),name:card.name,
          label:namedPrintingLabel(printing,card.baseFinish),category:'',detail:'Quoted provider printing has no exact visible version match; verify foil, stamp, eligibility, and intentional aliases before adding.'});
      }
      rows.push(...cardRows);
    }catch(e){errors.push({setId:set.id,setName:set.name,cardId:card.id,number:String(card.number||''),name:card.name,detail:String(e)});}
  };
  // Bound concurrency and keep the set context stable during resolution.
  for(let i=0;i<objects.length;i+=12)await Promise.all(objects.slice(i,i+12).map(process));
  return {rows,errors,issues};
}
