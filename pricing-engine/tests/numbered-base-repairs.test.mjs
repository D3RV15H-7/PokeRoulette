import test from 'node:test';
import assert from 'node:assert/strict';
import {applyNumberedBaseRepairs,applyBurgerKingPrices,reviewedBaseRepairs} from '../scripts/numbered-base-repairs.mjs';
const now='2026-12-13T10:00:00Z';

test('a same-name full art cannot fill a different base identity',()=>{
 const id='xy2-41', [name,group,productId,title,printed,bucket]=reviewedBaseRepairs[id];
 const original={name,setId:'xy2',number:'41',baseFinish:'holo',quote:null,identityStatus:'conflict'};
 const p={name:title,productId,categoryId:3,groupId:group,extendedData:[{name:'Number',value:printed}]};
 const feed={updated:now,products:[p],prices:[{productId,subTypeName:bucket,marketPrice:14}]};
 const cards={[id]:original,'xy2-102':{name,setId:'xy2',number:'102',quote:null}};
 assert.equal(applyNumberedBaseRepairs({cards},null,{[group]:feed},null,now).numberedBaseRepaired,1);
 assert.equal(cards[id].quote.productId,productId);
 assert.equal(cards['xy2-102'].quote,null);
 assert.equal(applyNumberedBaseRepairs({cards},null,{[group]:feed},null,now).numberedBaseRepaired,0);
 cards[id]=original;
 assert.equal(applyNumberedBaseRepairs({cards},null,{[group]:{...feed,products:[p,p]}},null,now).numberedBaseRepaired,0);
});

test('Platinum Burger King uses the dedicated foil field without touching same-number expansion Palkia',()=>{
 const name='Palkia',id='bkc09-216822',original={name,setId:'dp4',number:'26',quote:{amount:1}};
 const supplemental={id:'bkc09',name:'Burger King Collection 2009',cards:[{id,number:'26',name},...Array(11).fill({})]};
 const snapshot={cards:{'dp4-26':original},sets:{}};
 const cmName='Palkia Lv.67 [Spacial Rend | Transback]';
 const direct={updated:now,catalogue:new Map([[651142,{name:cmName,idProduct:651142,idExpansion:5034}]]),
   guide:new Map([[651142,{idProduct:651142,trend:1,'trend-holo':21.2}]])};
 const r=applyBurgerKingPrices(snapshot,null,{supplemental:[supplemental]},{},direct,now);
 assert.equal(r.burgerKingPrices,1);
 assert.equal(snapshot.cards['dp4-26'],original);
 assert.equal(snapshot.cards[id].quote.amount,21.2);
 assert.equal(snapshot.cards[id].quote.fieldSuffix,'-holo');
 assert.equal(snapshot.cards[id].baseFinish,'reverse');
});
