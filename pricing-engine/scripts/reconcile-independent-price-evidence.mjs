// Reconcile retained old proof links from the previous price snapshot only
// against exact independently checked CardCorpus marketplace IDs.
import {readFile,writeFile,rename} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const reference=JSON.parse(await readFile(new URL('./independent-price-evidence-v1.json',import.meta.url),'utf8'));
const normalName=v=>String(v??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const normalNumber=v=>String(v??'').toLowerCase().replace(/^([a-z]*)0+(?=\d)/,'$1');
export const retiredProviderReference=v=>typeof v==='string'&&/(?:https?:\/\/(?:images|api)\.pokemontcg\.io|github\.com\/PokemonTCG\/pokemon-tcg-data)/i.test(v);
export function reconcileIndependentPriceEvidence(snapshot){
 let changed=0;
 for(const [id,row] of Object.entries(snapshot.cards||{})){
  const evidence=row.identityEvidence;
  if(!retiredProviderReference(evidence?.url))continue;
  const ref=reference.cards[id.toLowerCase()],quote=row.quote;
  if(!ref||String(row.setId).toLowerCase()!==ref.setId.toLowerCase()||normalName(row.name)!==normalName(ref.name)||
     normalNumber(row.number)!==normalNumber(ref.number)||row.baseFinish!==ref.baseFinish||
     quote?.currency!=='EUR'||Number(quote?.productId)!==ref.productId)
     throw Error('Retired price evidence has no independent exact match: '+id);
  row.identityEvidence={...evidence,cardId:id,productId:ref.productId,url:ref.sourceUrl,sourceCard:ref.sourceCard,
    basis:'Independent exact numbered CardCorpus marketplace identity'};
  changed++;
 }
 if(retiredProviderReference(JSON.stringify(snapshot)))throw Error('Retired provider reference remains in price snapshot');
 return changed;
}
async function main(){
 for(const arg of process.argv.slice(2)){
  const file=resolve(arg);let raw;
  try{raw=await readFile(file,'utf8');}catch(e){if(e.code==='ENOENT'&&arg.includes('checkpoint'))continue;throw e;}
  const snapshot=JSON.parse(raw),count=reconcileIndependentPriceEvidence(snapshot);
  if(count){const tmp=file+'.independent.tmp';await writeFile(tmp,JSON.stringify(snapshot));await rename(tmp,file);}
  console.log('Independent price evidence: '+count+' references reconciled in '+arg);
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(e=>{console.error(e.message);process.exitCode=1;});
