// Builds a publishable, provenance-aware rarity index from our verified card metadata.
// Bulbapedia serves as an attributed verification reference for curated corrections;
// no Bulbapedia images or article content are scraped.
import {readFile,writeFile} from 'node:fs/promises';
const source=JSON.parse(await readFile('data/source-card-metadata-v1.json','utf8'));
const approvedPath='data/verified-rarity-overrides-v1.json';
let approved={cards:{}};
try {approved=JSON.parse(await readFile(approvedPath,'utf8'));} catch(e) {if(e.code!=='ENOENT')throw e;}
function validId(id){return /^[a-z0-9+_.]+-[a-z0-9_!?+.-]+$/i.test(id);}
function validRow(row){return row&&typeof row==='object'&&typeof row.rarity==='string'&&row.rarity.trim()&&row.name&&row.set?.id&&row.localId;}
const cards={};let skipped=0;
for (const [key,row] of Object.entries(source.cards||{})){
  const id=String(key).toLowerCase();
  if(!validId(id)||!validRow(row)){skipped++;continue;}
  cards[id]={name:String(row.name),number:String(row.localId),setId:String(row.set.id).toLowerCase(),rarity:row.rarity.trim(),source:'tcgdex'};
}
for(const [key,row] of Object.entries(approved.cards||{})){
  if(!validId(key)||!validRow(row)||typeof row.url!=='string'||!/^https:\/\//.test(row.url))throw Error('Invalid approved rarity override '+key);
  cards[key.toLowerCase()]={name:row.name,number:String(row.localId),setId:String(row.set.id).toLowerCase(),rarity:row.rarity.trim(),source:'verified-override',reference:row.url};
}
// The English EX Unseen Forces checklist confirms the black Rare star for ?/28.
cards['exu-?']={name:'Unown',number:'?',setId:'exu',rarity:'Rare',
  source:'verified-override',reference:'https://www.pokemon.com/static-assets/content-assets/cms/pdf/tcg/checklists/unseenforces_checklist.pdf'};
// Exact reviewed print marks supplement catalogue rarity, not replace it.
const printedPath=new URL('./verified-printed-rarity-v1.json',import.meta.url);
let printed={cards:{}};
try {printed=JSON.parse(await readFile(printedPath,'utf8'));} catch(e) {if(e.code!=='ENOENT')throw e;}
const identity=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
  .toLowerCase().replace(/[’‘]/g,"'").replace(/-(gx|ex|vmax|vstar)\b/g,' $1').replace(/\s+/g,' ').trim();
const number=value=>String(value??'').toUpperCase().trim().replace(/^0+(?=\d)/,'');
// More specific English set classifications can refine a broad primary label,
// but cannot change the printed icon, override a curated correction, or add a card.
const reference=JSON.parse(await readFile(new URL('./reference-card-classifications-v1.json',import.meta.url),'utf8'));
if(reference.schemaVersion!==2||reference.source!=='CardCorpus English catalogue and official Pokémon set checklists'||!reference.cards||!reference.unmarked)throw Error('Invalid independent classification reference');
const isIndependentProof=url=>typeof url==='string'&&/^https:\/\/(?:pokemon\.cardcorpus\.com\/v1\/sets\/english\/|assets\.pokemon\.com\/assets\/cms2\/pdf\/trading-card-game\/checklist\/|www\.tcgplayer\.com\/product\/|img\.cardcorpus\.com\/s1\/)/i.test(url);
const canRefine={
  'Uncommon':new Set(['common','rare']),
  'Holo Rare':new Set(['rare','rare holo','holo rare']),
  'Rare Holo EX':new Set(['rare','ultra rare','rare holo ex']),
  'Rare Holo ex':new Set(['rare','ultra rare','rare holo ex']),
  'Secret Rare':new Set(['rare','rare secret','secret rare']),
  'Gold Star Rare':new Set(['rare','ultra rare','rare holo star']),
  'Shining Rare':new Set(['rare','rare shining']),
  'ACE SPEC Rare':new Set(['rare','rare ace']),
  'Shiny Rare GX':new Set(['shiny rare','rare shiny gx']),
  'Shiny Rare':new Set(['rare holo lv.x','rare','shiny rare']),
  'Ultra Rare':new Set(['shiny rare','full art trainer']),
  'Rare Holo GX':new Set(['rare','ultra rare','rare holo gx']),
  'Rainbow Rare':new Set(['secret rare','rare secret','ultra rare','rainbow rare']),
  'BREAK Rare':new Set(['rare','ultra rare','rare break','break rare']),
  'Prism Star Rare':new Set(['rare','rare holo','holo rare','rare prism star','prism star rare']),
};
const classificationEra={
  'Uncommon':/^(?:dp4|sm[23])$/,
  'Holo Rare':/^(?:base[1-6]|gym[12]|neo[1-4]|ecard[123]|ex\d+|dp\d|pl\d|hgss\d|bw\d+|xy\d+|sm\d+|swsh\d+|col1|dc1|dv1|pgo)$/,
  'Rare Holo EX':/^(?:bw\d+|xy\d+|dc1|g1)$/,
  'Rare Holo ex':/^ex\d+$/,
  'Secret Rare':/^(?:base[1-6]|gym[12]|neo[1-4]|ecard[123]|ex\d+|dp\d|pl\d|hgss\d|bw\d+|xy\d+|sm\d+|swsh\d+)$/,
  'Gold Star Rare':/^ex\d+$/,
  'Shining Rare':/^neo[34]$/,
  'ACE SPEC Rare':/^bw\d+$/,
  'Shiny Rare GX':/^sma$/,
  'Shiny Rare':/^(?:dp|pl)\d$/,
  'Ultra Rare':/^(?:sma|swsh12tg)$/,
  'Rare Holo GX':/^sm[0-9]+$/,
  'Rainbow Rare':/^(?:sm[0-9]+|swsh[0-9]+|pgo)$/,
  'BREAK Rare':/^xy[0-9]+$/,
  'Prism Star Rare':/^sm[0-9]+$/,
};
let classifiedRarities=0;
let classificationSets=new Set();
// Known catalogue aliases map the English reference set IDs to the app's source IDs.
const referenceSetAliases={base6:'lc',sm35:'sm3.5',sm75:'sm7.5',swsh35:'swsh3.5',swsh45:'swsh4.5',
  swsh45sv:'swsh4.5sv',swsh12pt5:'swsh12.5',swsh12pt5gg:'swsh12.5gg'};
const byNumber=new Map();
for(const [id,row] of Object.entries(cards)){
  const key=row.setId+'|'+number(row.number);
  if(!byNumber.has(key))byNumber.set(key,[]);
  byNumber.get(key).push([id,row]);
}
const exactReferenceIdentity=(value,label)=>identity(value).replace(/\s*([♀♂δ])\s*/g,'$1')
  .replace(/☆/g,'★').replace(/\s*★\s*/g,'★');
for(const [referenceId,[setId,collectorNumber,name,label,proofUrl]] of Object.entries(reference.cards)){
  if(!validId(referenceId)||referenceId!==setId+'-'+collectorNumber||!name||!Object.hasOwn(canRefine,label)||!isIndependentProof(proofUrl))
    throw Error('Invalid classification identity '+referenceId);
  const mappedSet=referenceSetAliases[setId]||setId;
  const candidates=(byNumber.get(mappedSet+'|'+number(collectorNumber))||[])
    .filter(([,row])=>exactReferenceIdentity(row.name,label)===exactReferenceIdentity(name,label));
  if(candidates.length!==1)continue;
  const [id,row]=candidates[0];
  if(!classificationEra[label].test(setId)||row.source==='verified-override'||
      !canRefine[label].has(identity(row.rarity)))continue;
  const proof=printed.cards?.[id];
  if(proof&&proof.label!==label)continue;
  if(proof||row.rarity===label)continue;
  Object.assign(row,{classifiedRarity:label,classificationReference:
    proofUrl});
  classifiedRarities++;
  classificationSets.add(setId);
}
// Dragon Vault's 21 exact English fronts are unmarked. The set symbol is
// not a rarity star. The card identity and evidence are independently matched.
let unmarkedRarities=0;
for(const [id,[setId,collectorNumber,name,proofUrl]] of Object.entries(reference.unmarked)){
  const row=cards[id.toLowerCase()];
  if(setId!=='dv1'||!isIndependentProof(proofUrl))throw Error('Invalid unmarked printing '+id);
  if(!row||row.setId!==setId||number(row.number)!==number(collectorNumber)||identity(row.name)!==identity(name))continue;
  Object.assign(row,{rarity:'None',unmarkedReference:proofUrl});
  delete row.classifiedRarity;delete row.classificationReference;
  unmarkedRarities++;
}
let printedSymbols=0,skippedPrintedSymbols=0;
for(const [id,proof] of Object.entries(printed.cards||{})){
  if(!validId(id)||!['silver-star','black-star'].includes(proof?.symbol)||!proof.label||!proof.name||!proof.number||
      !proof.setId||!/^https:\/\//.test(proof.reference))throw Error('Invalid printed rarity proof '+id);
  const row=cards[id];
  if(!row||row.setId!==proof.setId||number(row.number)!==number(proof.number)||
      identity(row.name)!==identity(proof.name)){skippedPrintedSymbols++;continue;}
  Object.assign(row,{printedSymbol:proof.symbol,printedRarity:proof.label,printedSymbolReference:proof.reference});
  printedSymbols++;
}
const report={schemaVersion:1,generatedAt:new Date().toISOString(),sourceGeneratedAt:source.generatedAt,records:Object.keys(cards).length,skipped,overrides:Object.values(cards).filter(row=>row.source==='verified-override').length,printedSymbols,skippedPrintedSymbols,classifiedRarities,classificationSets:classificationSets.size,unmarkedRarities};
await writeFile('data/card-rarities-v1.json',JSON.stringify({...report,cards}));
console.log(JSON.stringify(report));
