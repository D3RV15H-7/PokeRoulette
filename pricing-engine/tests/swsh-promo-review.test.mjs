import test from 'node:test';
import assert from 'node:assert/strict';
import {applySwshPromoReviewPrices,swshPromoReviewSpecs} from '../scripts/thirtieth-variant-prices.mjs';

test('SWSH review distinguishes exact promo numbers, rejects stamp lookalikes and uses pricepoints only for Pixel Cosmos',()=>{
 const now='2026-12-12T18:00:00.000Z';
 const cards=Object.fromEntries(swshPromoReviewSpecs.map(s=>['swshp-'+s.number,{
  setId:'swshp',name:s.name,number:s.number,quote:{amount:99},printingQuotes:[]
 }]));
 cards['swshp-SWSH152'].identityStatus='conflict';
 cards['swshp-SWSH178'].identityStatus='conflict';
 const byGroup={swshRayPixel:{updated:now,amount:7.23}};
 for(const s of swshPromoReviewSpecs.filter(s=>s.productId!==619563)){
  const data=byGroup[s.group]??={products:[],prices:[],updated:now};
  data.products.push({categoryId:3,groupId:s.group,productId:s.productId,name:s.title,
   extendedData:[{name:'Number',value:s.number==='SWSH150'?'SWSH149':s.number}]});
  data.prices.push({productId:s.productId,subTypeName:s.bucket,marketPrice:5});
 }
 const r=applySwshPromoReviewPrices({cards},null,byGroup,null,now);
 assert.equal(r.swshPromoReviewedPrices,16);
 assert.equal(cards['swshp-SWSH149'].quote.amount,99);
 assert.equal(cards['swshp-SWSH149'].printingQuotes[0].quote.productId,475984);
 assert.deepEqual(cards['swshp-SWSH150'].printingQuotes,[]);
 assert.equal(cards['swshp-SWSH152'].quote.productId,268709);
 assert.equal(cards['swshp-SWSH167'].quote.amount,99);
 assert.equal(cards['swshp-SWSH167'].printingQuotes[0].quote.productId,278685);
 assert.equal(cards['swshp-SWSH167'].printingQuotes[0].printing.type,'reverse');
 assert.equal(cards['swshp-SWSH178'].quote.productId,246275);
 assert.deepEqual(cards['swshp-SWSH178'].printingQuotes.map(x=>x.quote.productId),[246275,278705]);
 assert.equal(cards['swshp-SWSH029'].printingQuotes[0].printing.foil,'pixel-cosmos');
 assert.equal(cards['swshp-SWSH029'].printingQuotes[0].quote.amount,7.23);
});

import fs from 'node:fs';
import vm from 'node:vm';
test('variant viewer keeps the existing anniversary and Pokémon stamp keys and labels Rayquaza as two finishes',()=>{
 const asset='assets/variant-artwork/zoom-variant-artwork.js';
 const source=fs.readFileSync(fs.existsSync(asset)?asset:'../'+asset,'utf8');
 const start=source.indexOf('  const swshPromoRules');
 const end=source.indexOf('  const front = ()',start);
 const normaliseNamedPrinting=p=>({type:p.type,foil:p.foil||'',stamp:p.stamp||[]});
 const namedVariantKey=p=>JSON.stringify(p);
 const scope={normaliseNamedPrinting,namedVariantKey,decodeNamedVariantKey:JSON.parse,
  getNamedCardVariantDefinitions:c=>c?.options||[]};
 vm.runInNewContext(source.slice(start,end),scope);
 const card=(number,name,options)=>({id:'swshp-'+number,number,name,options});
 const ray=scope.getNamedCardVariantDefinitions(card('SWSH029','Rayquaza'));
 assert.deepEqual(Array.from(ray,r=>r.label),['Cosmos Holo (Rebel Clash Blister)','Pixel Cosmos Holo (Sea & Sky)']);
 assert.equal(ray[0].key,'standard');
 assert.equal(ray[0].requiresExactBaseQuote,true);
 assert.equal(ray[1].printing.foil,'pixel-cosmos');
 const juniper=scope.getNamedCardVariantDefinitions(card('SWSH152',"Professor's Research"));
 assert.deepEqual(Array.from(juniper,r=>[r.key,r.label,r.printing.type,r.requiresExactBaseQuote]),
  [['standard','Holo','holo',true]]);

 for(const [n,name,tag,label] of [['SWSH039','Pikachu','25th-celebration','Sequin Holo (25th Anniversary Stamp)'],
  ['SWSH149','Flareon V','player-rewards-program','Holo (Play! Pokémon Stamp)']]){
  const key=namedVariantKey(normaliseNamedPrinting({type:'holo',stamp:[tag]}));
  const out=scope.getNamedCardVariantDefinitions(card(n,name,[{key,label:'Old'}]));
  assert.equal(out[0].key,key);
  assert.equal(out[0].label,label);
 }
});

test('Rayquaza’s exact padded scan fills the ordinary card slot without changing its source',()=>{
 const asset='assets/variant-artwork/zoom-variant-artwork.js';
 const source=fs.readFileSync(fs.existsSync(asset)?asset:'../'+asset,'utf8');
 const start=source.indexOf('  function fitReviewedDefaultFace');
 const end=source.indexOf('  function syncDefault',start);
 const scope=vm.createContext({});
 vm.runInContext(source.slice(start,end),scope);
 const src='https://img.cardcorpus.com/s1/480/8f06de0ca5ec3419ac413117b40e30a6.avif';
 const image={src,naturalWidth:480,naturalHeight:664,style:{}};
 scope.fitReviewedDefaultFace(image,'swshp-swsh029:standard');
 assert.equal(image.src,src);
 assert.equal(image.style.objectFit,'fill');
 const [ox,oy]=image.style.transformOrigin.split(' ').map(parseFloat).map(x=>x/100);
 const [sx,sy]=image.style.transform.slice(6,-1).split(', ').map(Number);
 const map=(p,d,o,s)=>d*o+(p-d*o)*s;
 for(const [x,y,w,h] of [[20,22,440,617]]){
  assert.ok(Math.abs(map(x,480,ox,sx))<1e-8);
  assert.ok(Math.abs(map(y,664,oy,sy))<1e-8);
  assert.ok(Math.abs(map(x+w,480,ox,sx)-480)<1e-8);
  assert.ok(Math.abs(map(y+h,664,oy,sy)-664)<1e-8);
 }
 for(const [key,url,w] of [['swshp-swsh028:standard',src,480],
    ['swshp-swsh029:standard','https://img.cardcorpus.com/different.avif',480],
    ['swshp-swsh029:standard',src,960]]){
  const unrelated={src:url,naturalWidth:w,naturalHeight:664,style:{}};
  scope.fitReviewedDefaultFace(unrelated,key);
  assert.deepEqual(unrelated.style,{});
 }
});

test('Duraludon shows one EB Games row with the Canadian scan and preserves existing selections',()=>{
 const folder=fs.existsSync('assets/variant-artwork/zoom-variant-artwork.js')?'assets/variant-artwork/':'../assets/variant-artwork/';
 const source=fs.readFileSync(folder+'zoom-variant-artwork.js','utf8');
 const manifest=JSON.parse(fs.readFileSync(folder+'manifest.json','utf8'));
 const start=source.indexOf('  const swshPromoRules');
 const end=source.indexOf('  const front = ()',start);
 const normaliseNamedPrinting=p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]});
 const namedVariantKey=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const scope={normaliseNamedPrinting,namedVariantKey,getNamedCardVariantDefinitions:()=>[]};
 vm.runInNewContext(source.slice(start,end),scope);
 const card={id:'swshp-SWSH028',number:'SWSH028',name:'Duraludon'};
 const r=scope.getNamedCardVariantDefinitions(card);
 const ca=namedVariantKey(normaliseNamedPrinting({type:'holo',stamp:['eb-games']}));
 const au=namedVariantKey(normaliseNamedPrinting({type:'holo',stamp:['eb-games-australia']}));
 assert.equal(r.length,3);
 assert.equal(r.find(row=>row.key===ca).label,'Stamp (EB Games)');
 assert.ok(!r.some(row=>row.key===au));
 assert.equal(manifest.byVariant[card.id.toLowerCase()+':'+ca].image,'https://heycoolbinder.com/api/thumbnail/var%3A40674?v=1791644608&w=720');
 assert.equal(manifest.byVariant[card.id.toLowerCase()+':'+au],undefined);
 assert.equal(scope.getNamedCardVariantDefinitions({...card,id:'xy1-SWSH028'}).length,0);
 const migrationStart=source.indexOf('  const migratePromoVariantKeys');
 const migrationEnd=source.indexOf('  const baseVariantLabelMarkup',migrationStart);
 const oldKey=card.id+'__'+au, newKey=card.id+'__'+ca;
 const originalSet=new Set([oldKey,newKey]);
 Object.assign(scope,{
  migrateNamedSetCardVariants:()=>false,
  getAvailableSetCardVariants:()=>[...r,{key:au}],
  getSetCardVariantKey:(c,k)=>c.id+'__'+k,
  memSetCardVariants:originalSet,
  invalidateSetVariantOwnershipIndex:()=>{}
 });
 vm.runInNewContext(source.slice(migrationStart,migrationEnd),scope);
 assert.equal(scope.getAvailableSetCardVariants(card).length,3);
 assert.equal(scope.migrateNamedSetCardVariants(card),true);
 assert.deepEqual([...originalSet],[newKey]);
 assert.equal(scope.migrateNamedSetCardVariants(card),false);

});

test('all viewer version labels keep the price and source together on their own line',()=>{
 const asset='assets/variant-artwork/zoom-variant-artwork.js';
 const source=fs.readFileSync(fs.existsSync(asset)?asset:'../'+asset,'utf8');
 const scope={getSetVariantLabelMarkup:()=>'-unchanged-',escapeSetVariantHtml:s=>s.replaceAll('&','&amp;')};
 vm.runInNewContext(source.slice(source.indexOf('  const baseVariantLabelMarkup'),source.indexOf('  async function fetchJson')),scope);
 const markup='<span style="margin-left:.4em;">£5.57 <abbr>TCGplayer</abbr></span>';
 const get=scope.getSetVariantLabelMarkup;
 assert.match(get('Pixel Cosmos Holo (Sea & Sky)',markup,true),/Sea &amp; Sky\)<\/span><span class="tcg-variant-price-line" style="display:block;[^"]*"><span style="">£5.57 <abbr>TCGplayer<\/abbr>/);
 assert.match(get('Cosmos Holo (Rebel Clash Blister)',markup,true),/display:block/);

 for (const name of ['Standard','Holo','Reverse Holo','Cosmos Holo','Full Art Holo (Professor Juniper)']) {
  assert.match(get(name,markup,true),/<\/span><span class="tcg-variant-price-line" style="display:block;[^"]*"><span style="">£5.57 <abbr>TCGplayer<\/abbr>/);
 }
 assert.match(get('Non Holo','<span>N/A</span>',true),/<\/span><span class="tcg-variant-price-line"[^>]+><span>N\/A<\/span>/);
 assert.equal(get('Cosmos Holo',markup,false),'-unchanged-');
});

test('Professor Burnet’s verified Reverse Holo uses the exact Cardmarket foil market',()=>{
 const updated='2026-12-12T18:00:00.000Z';
 const id='swshp-SWSH167', base={amount:0.2,productId:749245};
 const cards={[id]:{setId:'swshp',name:'Professor Burnet',number:'SWSH167',quote:base}};
 const direct={updated,catalogue:new Map([[664818,{idProduct:664818,idExpansion:3108,name:'Professor Burnet'}]]),
  guide:new Map([[664818,{idProduct:664818,trend:0.01,'trend-holo':15.06,'avg7-holo':15.99,'avg30-holo':12.09,'low-holo':7.99}]])};
 assert.equal(applySwshPromoReviewPrices({cards},null,{},direct,updated).swshPromoReviewedPrices,1);
 assert.equal(cards[id].quote,base);
 const quote=cards[id].printingQuotes[0].quote;
 assert.equal(quote.amount,15.06);
 assert.equal(quote.fieldSuffix,'-holo');
 assert.equal(quote.productId,664818);
});

test('Burnet and both stamped scans use the exact variant keys and preserve legacy ownership',()=>{
 const folder=fs.existsSync('assets/variant-artwork/zoom-variant-artwork.js')?'assets/variant-artwork/':'../assets/variant-artwork/';
 const source=fs.readFileSync(folder+'zoom-variant-artwork.js','utf8');
 const manifest=JSON.parse(fs.readFileSync(folder+'manifest.json','utf8'));
 const normaliseNamedPrinting=p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]});
 const namedVariantKey=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const card={id:'swshp-SWSH167',number:'SWSH167',name:'Professor Burnet'};
 const key=(type,stamp)=>namedVariantKey(normaliseNamedPrinting({type,stamp:[stamp]}));
 const old=key('normal','professor-program'), corrected=key('reverse','professor-program');
 const scope={normaliseNamedPrinting,namedVariantKey,getNamedCardVariantDefinitions:()=>[],
  migrateNamedSetCardVariants:()=>false,getAvailableSetCardVariants:()=>[{key:old}],
  getSetCardVariantKey:(_c,k)=>k,memSetCardVariants:new Set([old]),invalidateSetVariantOwnershipIndex:()=>{}};
 vm.runInNewContext(source.slice(source.indexOf('  const swshPromoRules'),source.indexOf('  const baseVariantLabelMarkup')),scope);
 const variants=scope.getAvailableSetCardVariants(card);
 assert.deepEqual(Array.from(variants,r=>r.key),['standard',key('normal','25th-celebration'),corrected]);
 assert.deepEqual(Array.from(variants,r=>r.label),['Non Holo','Non Holo (25th Anniversary Stamp)','Reverse Holo (Professor Program Stamp)']);
 for(const [i,hash] of ['de248ecb81bf6669b9b11a9bd568b444','99d11f676b720452d7049c7b711759d8','b756f86dbaf875465900157b3ff50241'].entries()){
  assert.equal(manifest.byVariant[card.id.toLowerCase()+':'+variants[i].key]?.image,'https://img.cardcorpus.com/s1/480/'+hash+'.avif');
 }
 assert.ok(scope.migrateNamedSetCardVariants(card));
 assert.deepEqual([...scope.memSetCardVariants],[corrected]);
 assert.equal(scope.migrateNamedSetCardVariants(card),false);
});

test('Ponyta uses the blister price as main and keeps the cereal quote only on Sequin Holo',()=>{
 const now='2026-12-12T22:00:00Z',id='swshp-SWSH013';
 const old={amount:13.48,productId:549426,currency:'EUR',source:'Cardmarket trend'};
 const cmName='Galarian Ponyta [Heal Pulse | Flop]';
 const cards={[id]:{setId:'swshp',number:'SWSH013',name:'Galarian Ponyta',quote:old,printingQuotes:[{printing:{type:'holo'},quote:old}]}};
 const direct={updated:now,catalogue:new Map([427111,549426].map(i=>[i,{idProduct:i,idExpansion:2916,name:cmName}])),
  guide:new Map([[427111,{idProduct:427111,trend:6.7}],[549426,{idProduct:549426,trend:13.48}]])};
 assert.equal(applySwshPromoReviewPrices({cards},null,{},direct,now).swshPromoReviewedPrices,2);
 assert.equal(cards[id].quote.productId,427111);
 assert.equal(cards[id].quote.amount,6.7);
 assert.deepEqual(cards[id].printingQuotes.map(r=>[r.printing.foil,r.quote.productId]),[['cosmos',427111],['sequin',549426]]);
});

test('Ponyta displays only two verified finishes and does not assign old ticks to Sequin',()=>{
 const folder=fs.existsSync('assets/variant-artwork/zoom-variant-artwork.js')?'assets/variant-artwork/':'../assets/variant-artwork/';
 const source=fs.readFileSync(folder+'zoom-variant-artwork.js','utf8');
 const manifest=JSON.parse(fs.readFileSync(folder+'manifest.json','utf8'));
 const normaliseNamedPrinting=p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]});
 const namedVariantKey=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const card={id:'swshp-SWSH013',number:'SWSH013',name:'Galarian Ponyta'};
 const cosmos=namedVariantKey(normaliseNamedPrinting({type:'holo',foil:'cosmos'}));
 const sequin=namedVariantKey(normaliseNamedPrinting({type:'holo',foil:'sequin'}));
 const scope={normaliseNamedPrinting,namedVariantKey,getNamedCardVariantDefinitions:()=>[],
  migrateNamedSetCardVariants:()=>false,getAvailableSetCardVariants:()=>[{key:cosmos}],
  getSetCardVariantKey:(_c,k)=>k,memSetCardVariants:new Set([cosmos]),invalidateSetVariantOwnershipIndex:()=>{}};
 vm.runInNewContext(source.slice(source.indexOf('  const swshPromoRules'),source.indexOf('  const baseVariantLabelMarkup')),scope);
 const variants=scope.getAvailableSetCardVariants(card);
 assert.deepEqual(Array.from(variants,r=>[r.key,r.label,r.printing.stamp.length]),[
  ['standard','Cosmos Holo',0],[sequin,'Sequin Holo (General Mills)',0]]);
 assert.equal(manifest.byVariant[card.id.toLowerCase()+':standard'].image,'https://img.cardcorpus.com/s1/480/00b9299c57389963a27bcd1edd87c499.avif');
 assert.equal(manifest.byVariant[card.id.toLowerCase()+':'+sequin].image,'https://tcgplayer-cdn.tcgplayer.com/product/232767_in_1000x1000.jpg');
 assert.ok(scope.migrateNamedSetCardVariants(card));
 assert.deepEqual([...scope.memSetCardVariants],['standard']);
});
