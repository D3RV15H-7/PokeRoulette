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
  'Rare Holo':'Holo Rare',
  'Rare Holo EX':'Rare Holo EX',
  'Rare Secret':'Secret Rare',
  'Rare Holo Star':'Gold Star Rare',
  'Rare Shining':'Shining Rare',
  'Rare ACE':'ACE SPEC Rare',
  'Rare Shiny GX':'Shiny Rare GX',
  'Rare Ultra':'Ultra Rare',
  'Rare Rainbow':'Rainbow Rare',
  'Rare BREAK':'BREAK Rare',
  'Rare Prism Star':'Prism Star Rare',
};
const cards={};
for(const file of (await readdir(directory)).sort()){
  if(!/^[a-z0-9]+\.json$/.test(file))continue;
  const setId=file.slice(0,-5);
  for(const row of JSON.parse(await readFile(join(directory,file),'utf8'))){
    let label=labels[row.rarity];
    // Scan-confirmed diamond marks; do not apply broad Common/Uncommon swaps.
    // https://images.pokemontcg.io/dp4/58_hires.png, /dp4/59_hires.png,
    // /sm2/124_hires.png, /sm2/130_hires.png, /sm3/116_hires.png.
    if(row.rarity==='Uncommon'&&['dp4-58','dp4-59','sm2-124','sm2-130','sm3-116'].includes(row.id))label='Uncommon';
    if(row.rarity==='Rare'&&/^SH\d+$/i.test(row.number)&&/^(?:dp|pl)\d$/.test(setId))label='Shiny Rare';
    if(row.rarity==='Rare Holo EX'&&/^ex\d+$/.test(setId))label='Rare Holo ex';
    if(row.rarity==='Rare Ultra'&&!['sma','swsh12tg'].includes(setId))continue;
    if(!label||!/^([A-Z]+)?\d+$/i.test(row.number)||row.id!==setId+'-'+row.number||!row.name)continue;
    if(cards[row.id])throw Error('Duplicate rarity identity '+row.id);
    cards[row.id]=[setId,row.number,row.name,label];
  }
}
const data={schemaVersion:1,source:'https://github.com/PokemonTCG/pokemon-tcg-data',revision,cards};
const json=JSON.stringify(data,null,2).replace(/\[\n\s+("[^\n]+"(?:,\n\s+"[^\n]+"){3})\n\s+\]/g,(_,s)=>'['+s.replace(/,\n\s+/g,', ')+']');
await writeFile(new URL('./reference-card-classifications-v1.json',import.meta.url),json+'\n');
console.log(Object.keys(cards).length+' English reference classifications');
