import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url),'utf8');
const body = /async function fetchPublishedPriceSnapshot\(\)\{[\s\S]*?\n\}/.exec(html)?.[0];

test('an empty primary price response retries exactly once under a fresh path', async () => {
  const requests=[];
  const valid={schemaVersion:1};
  const fn=runInNewContext(body+'\nfetchPublishedPriceSnapshot',{
    URL,Date,document:{baseURI:'https://pokeroulette.example/'},
    validSharedPriceDocument:data=>data===valid,
    fetchJsonWithRetry:async(url,options)=>{
      requests.push([url,options]);
      if(requests.length===1)throw Error('Unexpected end of JSON input');
      return valid;
    }
  });
  assert.equal(await fn(),valid);
  assert.equal(requests.length,2);
  assert.equal(requests[0][0],'https://pokeroulette.example/data/prices-v1.json');
  assert.match(requests[1][0],/prices-v1\.json\?fresh=\d+$/);
  assert.equal(requests[0][1].deadline,requests[1][1].deadline);
});

test('a healthy snapshot is not fetched twice', async () => {
  let requests=0;
  const fn=runInNewContext(body+'\nfetchPublishedPriceSnapshot',{
    URL,Date,document:{baseURI:'https://pokeroulette.example/'},
    validSharedPriceDocument:data=>data.good===true,
    fetchJsonWithRetry:async()=>{requests++;return {good:true};}
  });
  assert.equal((await fn()).good,true);
  assert.equal(requests,1);
});
