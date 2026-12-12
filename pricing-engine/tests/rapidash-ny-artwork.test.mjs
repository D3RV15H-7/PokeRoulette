import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('Rapidash #51 preserves the stamp key and only the stamped option gets the NY scan',()=>{
 const folder=fs.existsSync('assets/variant-artwork/zoom-variant-artwork.js')?'assets/variant-artwork/':'../assets/variant-artwork/';
 const src=fs.readFileSync(folder+'zoom-variant-artwork.js','utf8');
 const manifest=JSON.parse(fs.readFileSync(folder+'manifest.json','utf8'));
 const normaliseNamedPrinting=p=>({type:p.type,foil:p.foil||'',subtype:'',size:'standard',stamp:p.stamp||[]});
 const namedVariantKey=p=>'v141:'+encodeURIComponent(JSON.stringify([p.type,p.foil,p.subtype,p.size,p.stamp]));
 const stamp=namedVariantKey(normaliseNamedPrinting({type:'normal',stamp:['pokemon-center-ny']}));
 const scope={normaliseNamedPrinting,namedVariantKey,getNamedCardVariantDefinitions:()=>[],getAvailableSetCardVariants:()=>[],migrateNamedSetCardVariants:()=>false};
 vm.runInNewContext(src.slice(src.indexOf('  const swshPromoRules'),src.indexOf('  const baseVariantLabelMarkup')),scope);
 const card={id:'basep-51',number:'51',name:'Rapidash'};
 assert.deepEqual(Array.from(scope.getAvailableSetCardVariants(card),r=>[r.key,r.label]),[['standard','Standard'],[stamp,'Stamp (Pokémon Center NY)']]);
 assert.equal(manifest.byVariant['basep-51:'+stamp].image,'https://img.cardcorpus.com/s1/480/de17eb78b3bc629d0fbd4e40c4da619f.avif');
 assert.notEqual(manifest.byVariant['basep-51:standard']?.image,manifest.byVariant['basep-51:'+stamp].image);
 assert.equal(scope.getAvailableSetCardVariants({...card,id:'other-51'}).length,0);
 assert.equal(scope.getAvailableSetCardVariants({...card,name:'Ho-oh'}).length,0);
});
