// Independent source-data maintenance entry point. No retired-provider checkout is used.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const [catalogue,sources,output=fileURLToPath(new URL('./reference-card-classifications-v1.json',import.meta.url))]=process.argv.slice(2);
if(!catalogue||!sources)throw Error('Supply the prepared independent catalogue and source directory of CardCorpus sets, official checklist text and exact TCGCSV products');
execFileSync('python3',[fileURLToPath(new URL('./build-independent-rarity-reference.py',import.meta.url)),catalogue,sources,output],{stdio:'inherit'});
