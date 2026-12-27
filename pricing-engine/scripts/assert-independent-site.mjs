// Fail closed before deployment if any published executable/card-data file
// still refers to the retired API, image host, or archive repository.
import {readFile,readdir} from 'node:fs/promises';
import {join,extname} from 'node:path';
const root=process.argv[2]||'_site';
const prohibited=/(?:https?:\/\/(?:images|api)\.pokemontcg\.io|github\.com\/PokemonTCG\/pokemon-tcg-data|Pokémon TCG Data)/i;
const bad=[];
let scanned=0;
async function scan(dir){
 for(const entry of await readdir(dir,{withFileTypes:true})){
  const p=join(dir,entry.name);
  if(entry.isDirectory())await scan(p);
  else if(entry.isFile()&&['.html','.htm','.js','.mjs','.json','.css','.txt','.webmanifest'].includes(extname(entry.name).toLowerCase())){
   scanned++;
   if(prohibited.test(await readFile(p,'utf8')))bad.push(p);
  }
  if(entry.name==='legacy-catalogue-v1.json')bad.push(p);
 }
}
await scan(root);
if(bad.length)throw new Error('Retired provider reference in published file: '+bad.join(', '));
console.log('Independent-site gate passed: '+scanned+' text/data files; no retired provider paths.');
