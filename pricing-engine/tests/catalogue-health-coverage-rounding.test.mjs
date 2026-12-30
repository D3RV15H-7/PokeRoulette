import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const html=readFileSync('../pricing-engine/catalogue-health.html','utf8');
const source=html.slice(html.indexOf('const int='),html.indexOf('const date='));
const context=vm.createContext({});
vm.runInContext(source+'\nthis.formatCoverage=pstr;',context);
const pstr=context.formatCoverage;
test('coverage never claims 100% with one printing missing',()=>{
 assert.equal(pstr(21161,21162),'99.995%');
 assert.equal(pstr(21147,21162),'99.93%');
 assert.equal(pstr(21162,21162),'100%');
 assert.equal(pstr(999999999,1000000000),'<100%');
 assert.equal(pstr(0,100),'0%');
 assert.equal(pstr(0,0),'—');
});
