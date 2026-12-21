// Usage: node pricing-engine/scripts/build-rarity-classification-reference.mjs <pokemon-tcg-data checkout>
// Rebuild the checked-in, compact English rarity reference from a pinned upstream revision.
import {execFileSync} from 'node:child_process';
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const checkout=process.argv[2];
if(!checkout)throw Error('Supply the path to an English Pokémon TCG Data checkout');
const revision=execFileSync('git',['-C',checkout,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
const directory=join(checkout,'cards','en');
const labels={
  'Rare Holo GX':'Rare Holo GX',
  'Rare Rainbow':'Rainbow Rare',
  'Rare BREAK':'BREAK Rare',
  'Rare Prism Star':'Prism Star Rare',
};
const cards={};
for(const file of (await readdir(directory)).sort()){
  if(!/^[a-z0-9]+\.json$/.test(file))continue;
  const setId=file.slice(0,-5);
  for(const row of JSON.parse(await readFile(join(directory,file),'utf8'))){
    const label=labels[row.rarity];
    if(!label||!/^\d+$/.test(row.number)||row.id!==setId+'-'+row.number||!row.name)continue;
    if(cards[row.id])throw Error('Duplicate rarity identity '+row.id);
    cards[row.id]=[setId,row.number,row.name,label];
  }
}
const data={schemaVersion:1,source:'https://github.com/PokemonTCG/pokemon-tcg-data',revision,cards};
const json=JSON.stringify(data,null,2).replace(/\[\n\s+("[^\n]+"(?:,\n\s+"[^\n]+"){3})\n\s+\]/g,(_,s)=>'['+s.replace(/,\n\s+/g,', ')+']');
await writeFile(new URL('./reference-card-classifications-v1.json',import.meta.url),json+'\n');
console.log(Object.keys(cards).length+' English reference classifications');
