import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('index.html','utf8');
const start=source.indexOf('let publishedIllustratorIndex=null,');
const end=source.indexOf('function closeZoomIllustratorGuide()',start);
assert.ok(start>0&&end>start);
const sandbox={normalizePokemonCardName:value=>String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/-/g,' ').trim()};
vm.createContext(sandbox);vm.runInContext(source.slice(start,end),sandbox);
const row=(name,number,setId,artist,extra={})=>({name,number,setId,artist,...extra});
const data={schemaVersion:1,aliases:{old:'real'},cards:{
 'real-001':row('Pikachu','001','real','A. Artist'),
 'real-002':row('Pikachu','002','real','B Artist'),
 'real-001a':row('Pikachu','001a','real','C Artist'),
 'real-003':row('Mew','003','real','A Artist'),
 'other-001':row('Pikachu','001','other','D Artist'),
 'exu-?':row('Unown','?','exu','E Artist'),
 'exu-!':row('Unown','!','exu','F Artist'),
 'amb-01':row('Mew','01','amb','G Artist'),
 'amb-1':row('Mew','1','amb','H Artist')
}};
const index=sandbox.makePublishedIllustratorIndex(data);
const resolve=card=>sandbox.resolvePublishedCardIllustrator(card,index);
test('exact English artist credit is independent of variants and prices',()=>{
 const card={id:'real-001',setId:'real',number:'1',name:'Pikachu'};
 assert.equal(resolve(card).artist,'A. Artist');
 assert.equal(resolve({...card,priceGBP:null,variants:{reverseHolo:true}}).artist,'A. Artist');
 assert.equal(resolve({...card,name:'Raichu'}),null);
 assert.equal(resolve({...card,setId:'other'}),null);
 assert.equal(resolve({...card,language:'ja'}),null);
 assert.equal(resolve({...card,number:'99'}),null);
});
test('canonical aliases preserve collector number, suffix and punctuation',()=>{
 assert.equal(resolve({id:'old-1',number:'1/100',name:'Pikachu',setId:'old'}).artist,'A. Artist');
 assert.equal(resolve({id:'real-001a',number:'001a',name:'Pikachu'}).artist,'C Artist');
 assert.equal(resolve({id:'exu-?',number:'?',name:'Unown'}).artist,'E Artist');
 assert.equal(resolve({id:'exu-!',number:'!',name:'Unown'}).artist,'F Artist');
 assert.equal(resolve({id:'unknown-1',number:'1',name:'Pikachu'}),null);
});
test('artist browsing groups harmless spelling punctuation but not another credit',()=>{
 assert.equal(index.byArtist.get('aartist').length,2);
 assert.equal(index.byArtist.get('bartist').length,1);
 assert.equal(resolve({id:'other-001',number:'1',name:'Pikachu'}).artist,'D Artist');
 assert.equal(resolve({id:'amb-unmatched',setId:'amb',number:'1',name:'Mew'}),null);
});
test('card number opens an accessible fixed-size illustrator panel, not a navigation link',()=>{
 assert.match(source,/<button type="button" class="tcg-zoom-meta" id="tcgZoomMeta"[^>]*aria-controls="tcgIllustratorGuide"[^>]*onclick="toggleZoomIllustratorGuide/);
 assert.match(source,/id="tcgIllustratorGuide" class="tcg-rarity-guide"/);
 assert.match(source,/data-illustrator-open/);
 assert.match(source,/function openIllustratorResult\(entry\)/);
});

test('a legacy me6 provider alias identifies the same numbered Delta Reign artwork',()=>{
 const idx=sandbox.makePublishedIllustratorIndex({schemaVersion:1,aliases:{},cards:{'me06-001':row('Heracross','001','me06','Satoshi Ito')}});
 assert.equal(sandbox.resolvePublishedCardIllustrator({id:'me6-1',setId:'me6',number:'1',name:'Heracross'},idx).artist,'Satoshi Ito');
 assert.equal(sandbox.illustratorIdentity('me6','1','Heracross',idx),sandbox.illustratorIdentity('me06','001','Heracross',idx));
});
