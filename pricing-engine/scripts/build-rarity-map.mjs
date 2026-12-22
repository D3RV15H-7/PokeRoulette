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
if(reference.schemaVersion!==1||reference.source!=='https://github.com/PokemonTCG/pokemon-tcg-data'||
    !/^[a-f0-9]{40}$/.test(reference.revision))throw Error('Invalid classification reference');
const canRefine={
  'Rare Holo GX':new Set(['rare','ultra rare','rare holo gx']),
  'Rainbow Rare':new Set(['secret rare','rare secret','ultra rare','rainbow rare']),
  'BREAK Rare':new Set(['rare','ultra rare','rare break','break rare']),
  'Prism Star Rare':new Set(['rare','rare holo','holo rare','rare prism star','prism star rare']),
};
const classificationEra={
  'Rare Holo GX':/^sm[0-9]+$/,
  'Rainbow Rare':/^(?:sm[0-9]+|swsh[0-9]+|pgo)$/,
  'BREAK Rare':/^xy[0-9]+$/,
  'Prism Star Rare':/^sm[0-9]+$/,
};
let classifiedRarities=0;
let classificationSets=new Set();
for(const [id,[setId,collectorNumber,name,label]] of Object.entries(reference.cards)){
  if(!validId(id)||id!==setId+'-'+collectorNumber||!name||!Object.hasOwn(canRefine,label))
    throw Error('Invalid classification identity '+id);
  const row=cards[id];
  if(!row||!classificationEra[label].test(setId)||row.source==='verified-override'||row.setId!==setId||
      number(row.number)!==number(collectorNumber)||identity(row.name)!==identity(name)||
      !canRefine[label].has(identity(row.rarity)))continue;
  const proof=printed.cards?.[id];
  if(proof&&proof.label!==label)continue;
  if(proof||row.rarity===label)continue;
  Object.assign(row,{classifiedRarity:label,classificationReference:
    reference.source+'/blob/'+reference.revision+'/cards/en/'+setId+'.json'});
  classifiedRarities++;
  classificationSets.add(setId);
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
const report={schemaVersion:1,generatedAt:new Date().toISOString(),sourceGeneratedAt:source.generatedAt,records:Object.keys(cards).length,skipped,overrides:Object.values(cards).filter(row=>row.source==='verified-override').length,printedSymbols,skippedPrintedSymbols,classifiedRarities,classificationSets:classificationSets.size};
await writeFile('data/card-rarities-v1.json',JSON.stringify({...report,cards}));
console.log(JSON.stringify(report));
