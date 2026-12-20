import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const html=readFileSync('index.html','utf8');
const ctx=vm.createContext({sortSetCardVariantDefinitions:(_,rows)=>rows});
vm.runInContext(html.slice(html.indexOf('function normaliseVariantToken('),html.indexOf('function variantDisplayName('))+'\nglobalThis.printKey=namedVariantKey;',ctx);
vm.runInContext(html.slice(html.indexOf('const LATE_BLACK_WHITE_REVIEW='),html.indexOf('const DRAGONS_EXALTED_NAMES='))+'\nglobalThis.registry=LATE_BLACK_WHITE_REVIEW;',ctx);
test('late Black & White rows bind exact physical identities; RC stays in its parent set',()=>{
 const groups=Object.keys(ctx.registry);
 assert.deepEqual(groups,['bw7','bw8','bw9','bw10','bw11']);
 const rc={id:'bw11-RC24',number:'RC24',setId:'rc',name:'Mew-EX'};
 const opts=ctx.getReviewedLateBlackWhiteOptions(rc);
 assert.equal(opts.length,1);
 assert.equal(opts[0].key,'standard');
 assert.equal(ctx.getReviewedLateBlackWhiteOptions({...rc,number:'24'}),null);
 assert.equal(ctx.getReviewedLateBlackWhiteOptions({...rc,setId:'bw10'}),null);
 assert.equal(ctx.getReviewedLateBlackWhiteOptions({...rc,language:'ja'}),null);
 const base={id:'bw7-20',name:'Charizard',number:'20/149',setId:'bw7'};
 assert.equal(ctx.getReviewedLateBlackWhiteOptions(base).length,3);
 assert.equal(ctx.getReviewedLateBlackWhiteOptions({...base,number:'20/150'}),null);
 assert.equal(ctx.getReviewedLateBlackWhiteOptions({...base,name:'Pikachu'}),null);
 assert.equal(ctx.getLateBlackWhiteOwnershipAlias(base,'holo'),'standard');
});
test('all configured variants survive runtime normalization with distinct physical keys',()=>{
 const manifest=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
 for(const [set,def] of Object.entries(ctx.registry)){
  for(let i=0;i<def.names.length;i++){
   const n=i+1,name=def.names[i];
   if(!name)continue;
   const id=set+'-'+n;
   const options=ctx.getReviewedLateBlackWhiteOptions({id,number:String(n),name,setId:set});
   const keys=options.map(o=>o.key);
   assert.equal(new Set(keys).size,keys.length,id);
   assert.equal(keys.length,1+(!def.noParallel.includes(n)?1:0)+(def.extras?.[n]?.length||0),id);
   for(const key of keys)if(key!=='standard')assert.notEqual(manifest[id+':'+key]?.image,manifest[id+':standard']?.image,id);
  }
 }
});
