import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
function extract(name){const start=html.indexOf('function '+name+'(');assert.ok(start>=0,name);return html.slice(start,html.indexOf('\n}',start)+2);}
const c={independentCatalogue:{sets:new Map([['me1',{}],['sv2',{}]])}};
vm.createContext(c);
vm.runInContext(html.match(/const AUDITED_ARTWORK_SET_ALIASES = Object.freeze\([^\n]+/)[0],c);
for(const fn of ['verifiedCatalogueSetIdentity','preferredCatalogueListing','verifiedCatalogueDisplayName','dedupeVerifiedSetOverview','smartCanonicalText','smartCardNumber','smartCardSetName','smartResultIdentity','smartUniqueResults'])vm.runInContext(extract(fn),c);
const set=(id,name,total=188)=>({id,name,total});
const a=set('me01','Mega Evolution'),b=set('me1','Mega Evolution Base Set');
const entry=(set,name="Acerola's Mischief",number='183')=>({set,card:{id:set.id+'-'+number,setId:set.id,setName:set.name,name,number}});
test('the same MEG release is listed once in either provider order, keeping original stable ID',()=>{
 for(const list of [[a,b],[b,a]]){
  const result=c.dedupeVerifiedSetOverview(list);
  assert.equal(result.length,1);assert.equal(result[0].id,'me1');assert.equal(result[0].name,'Mega Evolution');
  assert.equal(b.name,'Mega Evolution Base Set');
 }
});
test('same physical printing has a stable search identity even when provider labels or leading zeros differ',()=>{
 const x=entry(a),y=entry(b,"Acerola's Mischief",'0183');
 assert.equal(c.smartResultIdentity(x.card,x.set),c.smartResultIdentity(y.card,y.set));
 assert.equal(c.smartUniqueResults([x,y]).length,1);
 assert.equal(c.smartCardSetName(y),'Mega Evolution');
 assert.equal(y.card.id,'me1-0183');assert.equal(y.card.setName,'Mega Evolution Base Set');
});
test('all audited aliases collapse without conflating distinct numbers, names, sets or subset releases',()=>{
 const aliases=vm.runInContext('AUDITED_ARTWORK_SET_ALIASES',c);
 for(const [id,alias] of Object.entries(aliases)){
  const x=entry(set(id,'Source A')),y=entry(set(alias,'Source B'));
  assert.equal(c.smartUniqueResults([x,y]).length,1,id);
  assert.equal(c.dedupeVerifiedSetOverview([x.set,y.set]).length,1,id);
 }
 const distinct=[entry(b),entry(b,'Another card'),entry(b,"Acerola's Mischief",'184'),entry(set('me2','Mega Evolution Base Set')),entry(set('swsh12tg','Silver Tempest'),'Pikachu','TG01'),entry(set('swsh12','Silver Tempest'),'Pikachu','TG01')];
 assert.equal(c.smartUniqueResults(distinct).length,distinct.length);
 assert.equal(c.dedupeVerifiedSetOverview([b,set('me2','Mega Evolution Base Set')]).length,2);
});
