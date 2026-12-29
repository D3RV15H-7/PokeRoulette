import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync('index.html','utf8'),extract=n=>{const i=html.indexOf('function '+n+'(');assert.ok(i>=0,n);return html.slice(i,html.indexOf('\n}',i)+2);};
const c=vm.createContext({});
for(const n of ['isMep118Preview','isKnownMepPreview','isMepCelebratoryFanfare120','mepAceTrainerWaitingNotice'])vm.runInContext(extract(n),c);
test('only exact MEP120 unpriced row gets centered shipping notice, valid prices retain normal row',()=>{
 const card={id:'mep-120',number:'120',name:'Celebratory Fanfare'};
 assert.match(c.mepAceTrainerWaitingNotice(card,'N/A',Date.parse('2026-12-28')),/Shipping by 31 Jan 2027/);
 assert.equal(c.mepAceTrainerWaitingNotice(card,'£123.45',Date.parse('2026-12-28')),'');
 assert.equal(c.mepAceTrainerWaitingNotice({...card,id:'mep-028',number:'028'},'N/A'),'');
 assert.equal(c.mepAceTrainerWaitingNotice(card,'N/A',Date.parse('2027-02-02')),'Ace Trainer · Price not yet available');
 assert.match(extract('getSetVariantOptionsMarkup'),/mepAceTrainerWaitingNotice/);
});
test('MEP118 has known promo number and illustrator without enabling collection',()=>{
 const card={id:'mep-upcoming-118',number:'118',name:'Mega Rayquaza ex',_mepUpcomingPreview:true};
 assert.equal(c.isMep118Preview(card),true);assert.equal(c.isMep118Preview({...card,id:'mep-upcoming-119'}),false);
 assert.match(extract('renderZoomCardMeta'),/isKnownMepPreview/);
 assert.match(html,/artist:'5ban Graphics',source:'verified-promo-preview'/);
 assert.match(extract('getAvailableSetCardVariants'),/card\?\._mepUpcomingPreview===true\) return \[\]/);
});
