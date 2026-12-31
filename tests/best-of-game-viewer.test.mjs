import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const cx=vm.createContext({normaliseNamedPrinting:p=>({...p,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]}),
  namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),
  decodeNamedVariantKey:k=>k.startsWith('v141:')?((x)=>({type:x[0],foil:x[1],subtype:x[2],size:x[3],stamp:x[4]}))(JSON.parse(decodeURIComponent(k.slice(5)))):null,
  getNamedCardVariantDefinitions:()=>{throw Error('Reviewed cards must bypass generic variants');}
});
for(const name of ['reviewedBestOfGameNumber','reviewedBestOfGameOptions','bestOfGameOwnershipAlias','getAvailableSetCardVariants']){
  const a=html.indexOf('function '+name+'('); assert.ok(a>=0,name);
  vm.runInContext(html.slice(a,html.indexOf('\n}',a)+2),cx);
}
const names=['Electabuzz','Hitmonchan','Professor Elm','Rocket’s Scizor','Rocket’s Sneasel','Dark Ivysaur','Dark Venusaur','Rocket’s Mewtwo','Rocket’s Hitmonchan'];
test('flattened viewer, cached cards and provider aliases have exactly 15 printings',()=>{
 for(const set of ['bp','bog'])for(const source of ['artworkPokemonSetId','artworkTcgDexSetId','legacy','raw']){
  let total=0;
  for(const [i,name] of names.entries()){
   const n=i+1;
   // loadCardsForSet strips the set object in formattedCard and preserves artwork IDs.
   const card={id:set+'-'+n,number:String(n),localId:String(n),name,setName:'Best of Game',variants:{standard:true,reverseHolo:true,other:true}};
   if(source==='raw')card.set={id:set};else if(source!=='legacy')card[source]=set;
   const rows=cx.getAvailableSetCardVariants(card);
   assert.equal(rows.length,[2,2,1,2,2,2,2,1,1][i],card.id+' '+source);
   total+=rows.length;
   if(n>=8){
     assert.equal(rows[0].key,'standard');
     assert.equal(rows[0].label,'Cosmos Reverse Holo');
     assert.equal(rows[0].printing.stamp.join(),'winner');
     assert.equal(cx.bestOfGameOwnershipAlias(card,'reverseHolo'),'standard');
   }
  }
  assert.equal(total,15);
 }
});
test('wrong card, set, number and language never pass the exact review',()=>{
 const card={id:'bp-8',name:'Rocket’s Mewtwo',number:'8'};
 for(const fields of [{id:'base1-8'},{name:'Mewtwo'},{number:'9'},{setId:'base1'},{language:'ja'}])
   assert.equal(cx.reviewedBestOfGameNumber({...card,...fields}),0);
});
