import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('index.html','utf8');
const fn=name=>{const start=source.indexOf('function '+name+'(');return source.slice(start,source.indexOf('\n}',start)+2)};
test('yellow parallel labels gain Holo, retaining exact print keys and special foil names',()=>{
 const ctx=vm.createContext({getSetVariantCategory:(c,k)=>k==='standard'?'base':c?.category||'reverse'});
 vm.runInContext(fn('getSetVariantDisplayLabel'),ctx);
 for(const [label,expected] of [
  ['Reverse','Reverse Holo'],['Reverse Holo','Reverse Holo'],['Poke Ball Reverse','Poke Ball Reverse Holo'],
  ['Energy Reverse','Energy Reverse Holo'],['Firework Reverse · Shifted Energy Cost','Firework Reverse Holo · Shifted Energy Cost'],
  ['Reverse · Peelable Ditto','Reverse Holo · Peelable Ditto'],['Cracked Ice Reverse','Cracked Ice Reverse Holo'],
  ['Master Ball Reverse','Master Ball Reverse Holo'],['Cosmos Reverse Holo','Cosmos Reverse Holo'],
  ['Reverse Holo (Mirror Foil)','Reverse Holo (Mirror Foil)']]){
   const row={label,key:'reverseHolo',printing:{type:'reverse',foil:'',stamp:[]}};
   assert.equal(ctx.getSetVariantDisplayLabel({},row,[{key:'standard'},row]),expected);
   assert.equal(row.label,label);
   assert.equal(row.key,'reverseHolo');
 }
 const base={key:'standard',label:'Standard',printing:{type:'normal',stamp:[]}};
 const alt={key:'alt',label:'Cosmos Holo',printing:{type:'holo',foil:'cosmos',stamp:[]}};
 const stamp={key:'stamp',label:'Reverse Holo · Stamp (Expansion Card)',printing:{type:'reverse',stamp:['set-logo']}};
 assert.equal(ctx.getSetVariantDisplayLabel({},base,[base]),'Standard');
 assert.equal(ctx.getSetVariantDisplayLabel({category:'alternative'},alt,[base,alt]),'Cosmos Holo');
 assert.equal(ctx.getSetVariantDisplayLabel({},stamp,[base,stamp]),stamp.label);
});
test('view all cards opens only the selected Pokémon, with name-search fallback for trainers and ambiguous cards',()=>{
 const directory=[{id:135,name:'jolteon',cleanName:'Jolteon'},{id:25,name:'pikachu',cleanName:'Pikachu'},{id:644,name:'zekrom',cleanName:'Zekrom'}];
 const button={setAttribute(){},focus(){}},tip={hidden:true},modal={style:{display:'flex'}},events=[];
 const card={id:'xy7-26',name:'Jolteon'};
 const ctx=vm.createContext({dir:directory,currentCardsList:[card],currentZoomIndex:0,openedFromDexModal:false,smartSearchReturn:false,activeDexModalPoke:null,
 document:{getElementById:k=>({zoomOpenSetBtn:button,zoomPokemonTooltip:tip,tcgZoomModal:modal})[k]},
 getCardDisplayTitle:c=>c.name, matchesExactPokemonName:(n,p)=>new RegExp('(?:^|[^a-z])'+p+'(?:$|[^a-z])','i').test(n),
 stopZoomAutoplay(){},closeTcgZoom:()=>events.push('close'),closeDexCardsModal:()=>events.push('closeDex'),openModal:(id,force)=>events.push([id,force]),openDexCardsModal:p=>events.push(p.id),openSmartSearch:(n,only)=>events.push([n,only])});
 const start=source.indexOf('const zoomSetNavigation ='),end=source.indexOf("document.addEventListener('pointerdown',event=>{",start);
 vm.runInContext(source.slice(start,end),ctx);
 assert.equal(ctx.getZoomPokemonTarget(card).name,'Jolteon');
 assert.equal(ctx.getZoomPokemonTarget({name:'Pikachu & Zekrom GX'}).pokemon,null);
 ctx.toggleZoomPokemonTooltip();assert.equal(tip.hidden,false);
 ctx.openZoomPokemonCards();assert.deepEqual(events,['close','closeDex',['dexModal',true],135]);
 events.length=0;
 ctx.currentCardsList=[{id:'xy7-69',name:'Ace Trainer',supertype:'Trainer'}];
 ctx.toggleZoomPokemonTooltip();ctx.openZoomPokemonCards();assert.deepEqual(events,['close','closeDex',['Ace Trainer',true]]);
 events.length=0;ctx.currentCardsList=[card];ctx.toggleZoomPokemonTooltip();ctx.currentCardsList=[{id:'different',name:'Pikachu'}];
 ctx.openZoomPokemonCards();assert.deepEqual(events,[]);
});
