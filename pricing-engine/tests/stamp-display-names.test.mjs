import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const get=name=>{const i=h.indexOf('function '+name+'(');assert.ok(i>=0,name);return h.slice(i,h.indexOf('\n}',i)+2);};
const a=h.indexOf('const VERIFIED_STAMP_DISPLAY_EVIDENCE = Object.freeze(');
const b=h.indexOf('\nfunction getSetVariantDisplayLabel',a);
const evidence=h.slice(a,b);
const cx=vm.createContext({isRegularExpansionReverse:(_c,p)=>p?.type==='reverse'&&p?.stamp?.join()==='set-logo',
 normaliseNamedPrinting:p=>({type:p.type,foil:p.foil||'',subtype:p.subtype||'',stamp:p.stamp||[],size:'standard'}),
 namedVariantKey:p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp])),
 decodeNamedVariantKey:key=>{try{const [type,foil,subtype,size,stamp]=JSON.parse(decodeURIComponent(key.slice(5)));return {type,foil,subtype,size,stamp};}catch{return null;}}
});
vm.runInContext(evidence+'\n'+['getSetVariantDisplayLabel','getSetVariantCategory','getSetCollectionDotGroups','reviewedYellowAAdditionalOptions','reviewedLusaminePlacementOptions','reviewedBestOfGameNumber','reviewedBestOfGameOptions'].map(get).join('\n'),cx);
const format=(card,row,rows=[row])=>cx.getSetVariantDisplayLabel(card,row,rows);
const p=(type,stamp=[],foil='')=>({type,stamp,foil,size:'standard',subtype:''});
const base=(label,printing)=>({key:'standard',label,printing});
test('both screenshot cards preserve the sole green key and identify actual reverse and stamp',()=>{
 const lillie={id:'sm5-125a',name:'Lillie',number:'125a/156',setName:'Yellow A Alternate'};
 const l=base('Reverse',p('reverse'));
 assert.equal(format(lillie,l),'Reverse Holo · Stamp (Regional Championships)');
 assert.equal(format({...lillie,number:'125'},l),'Reverse');
 const communication={id:'sm9-152a',name:'Pokémon Communication',number:'152a/181',setName:'Yellow A Alternate'};
 const r=cx.reviewedYellowAAdditionalOptions(communication);
 assert.equal(r.length,1);assert.equal(r[0].key,'standard');
 assert.equal(format(communication,r[0],r),'Reverse Holo · Stamp (Oceania Internationals)');
 assert.equal(cx.getSetVariantCategory(communication,'standard',format(communication,r[0],r),r),'base');
});
test('all stamped Yellow A base source evidence is exact and retains the physical collector identity',()=>{
 const entries=vm.runInContext('VERIFIED_STAMP_DISPLAY_EVIDENCE',cx);
 const rows=Object.entries(entries).filter(([,v])=>v[5]==='yellow');
 assert.equal(rows.length,20);
 for(const [key,[name,number,finish,stamp]] of rows){
   const card={id:key.split(':')[0],name,number};
   const row=base('Reverse',p('reverse'));
   assert.equal(format(card,row),finish+' · Stamp ('+stamp+')',key);
   assert.equal(format({...card,name:'Wrong card'},row),'Reverse',key);
 }
});
test('all four placement variants keep distinct keys and reverse foil labels',()=>{
 for(const [id,name,number] of [['sm3-112a','Acerola','112a'],['sm5-135a','Volkner','135a'],['sm5-153a','Lusamine','153a'],['sm8-188a',"Professor Elm's Lecture",'188a']]){
  const c={id,name,number};const rows=cx.reviewedLusaminePlacementOptions(c)||cx.reviewedYellowAAdditionalOptions(c);assert.equal(rows.length,4);
  assert.equal(new Set(rows.map(r=>r.key)).size,4);
  const before=JSON.stringify(rows);
  assert.deepEqual(Array.from(rows,r=>format(c,r,rows)),['1st','2nd','3rd','4th'].map(n=>'Reverse Holo · Stamp (League Challenge - '+n+' Place)'));
  assert.equal(JSON.stringify(rows),before);
 }
});
test('Best of Game retains Cosmos Reverse Holo and Winner information on the correct rows',()=>{
 for(const [n,name] of [[8,"Rocket's Mewtwo"],[9,"Rocket's Hitmonchan"]]){
  const c={id:'bog-'+n,name,number:String(n)},rows=cx.reviewedBestOfGameOptions(c);
  assert.equal(rows.length,1);assert.equal(format(c,rows[0],rows),'Cosmos Reverse Holo · Stamp (Winner)');
 }
 const c={id:'bog-1',name:'Electabuzz',number:'1'},rows=cx.reviewedBestOfGameOptions(c);
 assert.equal(format(c,rows[0],rows),'Cosmos Reverse Holo');
 assert.equal(format(c,rows[1],rows),'Cosmos Reverse Holo · Stamp (Winner)');
});
test('general formatting preserves ordinary reverse categories, named foils, non-foil and unstamped cards',()=>{
 const c={id:'ex10-52',name:'Chinchou',number:'52'};
 const normal=base('Standard',p('normal')),regular={key:'reverseHolo',label:'Stamped Reverse',printing:p('reverse',['set-logo'])};
 const alt={key:'alt',label:'Stamp (Pokémon Center)',printing:p('reverse',['pokemon-center'],'cosmos')};
 const rows=[normal,regular,alt];
 assert.equal(format(c,regular,rows),'Reverse Holo · Stamp (Expansion Card)');
 assert.equal(format(c,alt,rows),'Cosmos Reverse Holo · Stamp (Pokémon Center)');
 assert.equal(cx.getSetVariantCategory(c,regular.key,format(c,regular,rows),rows),'reverse');
 assert.equal(cx.getSetVariantCategory(c,alt.key,format(c,alt,rows),rows),'alternative');
 assert.equal(format(c,normal,rows),'Standard');
 assert.equal(format(c,base('Reverse',p('reverse'))),'Reverse');
 assert.equal(format(c,base('Stamp (W Stamp)',p('normal',['wotc']))),'Stamp (W Stamp)');
 assert.equal(format(c,base('Stamp (Prerelease)',p('holo',['pre-release'],'cosmos'))),'Cosmos Holo · Stamp (Prerelease)');
 assert.equal(format(c,base('Stamp (1st Edition) · Holo (Evolution Box Error)',p('holo',['1st-edition'],'galaxy'))),'Holo (Evolution Box Error) · Stamp (1st Edition)');
});
