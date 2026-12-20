import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const html=readFileSync('index.html','utf8');
const art=JSON.parse(readFileSync('../assets/variant-artwork/manifest.json','utf8')).byVariant;
const context=vm.createContext({sortSetCardVariantDefinitions:(_,o)=>o});
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b));
vm.runInContext(part('function normaliseVariantToken(','function variantDisplayName('),context);
vm.runInContext(part('const LATE_BLACK_WHITE_REVIEW=','const DRAGONS_EXALTED_NAMES=')+'\nglobalThis.xy=EARLY_XY_REVIEW;',context);

test('reviewed early XY entries are exact, and the Kalos Starter Set has no ordinary Reverse Holos',()=>{
 const groups=Object.keys(context.xy);
 assert.deepEqual(groups,['xy0','xy1','xy2','xy3','xy4','xy5']);
 for (const [set,def] of Object.entries(context.xy))for(const [i,name] of def.names.entries()){
  if(!name)continue;
  const number=i+1,id=set+'-'+number;
  const card={id,number:number+'/'+def.printedTotal,setId:set,name};
  const options=context.getReviewedLateBlackWhiteOptions(card);
  assert(options,id);
  assert.equal(options[0].key,'standard',id);
  assert.equal(options.length,1+Number(!def.noParallel.includes(number))+(def.extras?.[number]?.length||0),id);
  assert.equal(new Set(options.map(o=>o.key)).size,options.length,id);
  assert(art[id+':standard']?.image,id+' base art');
  for (const option of options)if(option.key!=='standard')assert.notEqual(art[id+':'+option.key]?.image,art[id+':standard'].image,id);
  if(set==='xy0')assert(!options.some(o=>o.key==='reverseHolo'),id);
  for (const bad of [
   {...card,number:number+'/'+(def.printedTotal+1)},
   {...card,number:number+'a'},
   {...card,id:id+'a'},
   {...card,name:'Wrong card'},
   {...card,setId:'xyp'},
   {...card,language:'ja'}
  ])assert.equal(context.getReviewedLateBlackWhiteOptions(bad),null,id);
 }
});

test('each curated early XY scan is accepted by the actual artwork viewer',()=>{
 const viewer=readFileSync('../assets/variant-artwork/zoom-variant-artwork.js','utf8');
 const gate=vm.runInNewContext(viewer.slice(viewer.indexOf('  function approvedImageUrl('),viewer.indexOf('  // The old render scans'))+'\napprovedImageUrl;', {});
 const scans=Object.entries(art).filter(([key])=>/^xy[0-5]-/.test(key));
 assert(scans.length>500);
 for(const [key,value] of scans)assert.equal(gate(value.image),value.image,key);
});

test('known base and Reverse ownership stays independent from named stamp ownership',()=>{
 const card={id:'xy0-14',number:'14',setId:'xy0',name:'Greninja'};
 const options=context.getReviewedLateBlackWhiteOptions(card);
 assert.equal(options.length,2);
 assert.equal(options[0].printing.type,'normal');
 assert.equal(options[1].printing.foil,'sheen');
 assert.equal(context.getLateBlackWhiteOwnershipAlias(card,options[1].key),options[1].key);
 assert.equal(context.getLateBlackWhiteOwnershipAlias(card,'reverseHolo'),'reverseHolo');
});
