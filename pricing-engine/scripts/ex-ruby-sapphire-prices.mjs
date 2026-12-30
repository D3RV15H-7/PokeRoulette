import {trendProblem,usableWeekly,rollingAverageFallbackField} from './weekly-market-policy.mjs';


// English booster roster: mirror parallels #1–95 and #104–109; #96–103 are Holo ex.
// https://bulbapedia.bulbagarden.net/wiki/EX_Ruby_and_Sapphire
// UK catalogue includes documented retail deck variants and the 2004–05 Professor rewards.
// Do not treat signatures, serial codes, or unconfirmed UK e-League prizes as booster printings.
const cards = [
 ["Aggron","Aggron [Retaliate | Mega Punch]",83475,"Aggron","1/109"],
 ["Beautifly","Beautifly [Withering Dust | Stun Spore | Parallel Gain]",83755,"Beautifly","2/109"],
 ["Blaziken","Blaziken [Fire Starter | Fire Stream]",83903,"Blaziken - 3/109","3/109"],
 ["Camerupt","Camerupt [Lava Burn | Fire Spin]",84087,"Camerupt","4/109"],
 ["Delcatty","Delcatty [Energy Draw | Max Energy Source]",84734,"Delcatty - 5/109","5/109"],
 ["Dustox","Dustox [Protective Dust | Toxic | Gust]",85056,"Dustox","6/109"],
 ["Gardevoir","Gardevoir [Psy Shadow | Energy Burst]",85632,"Gardevoir","7/109"],
 ["Hariyama","Hariyama [Super Slap Push | Mega Throw]",86010,"Hariyama - 8/109","8/109"],
 ["Manectric","Manectric [Attract Current | Thunder Jolt]",87153,"Manectric - 9/109","9/109"],
 ["Mightyena","Mightyena [Intimidating Fang | Shakedown]",87443,"Mightyena - 10/109","10/109"],
 ["Sceptile","Sceptile [Lizard Poison | Solarbeam]",88944,"Sceptile - 11/109","11/109"],
 ["Slaking","Slaking [Lazy | Critical Move]",89288,"Slaking","12/109"],
 ["Swampert","Swampert [Water Call | Hypno Splash]",89675,"Swampert - 13/109","13/109"],
 ["Wailord","Wailord [Take Down | Surf]",90457,"Wailord","14/109"],
 ["Blaziken","Blaziken [Clutch | Flamethrower]",83904,"Blaziken - 15/109","15/109"],
 ["Breloom","Breloom [Headbutt | Battle Blast]",83953,"Breloom","16/109"],
 ["Donphan","Donphan [Rend | Double Spin]",84871,"Donphan","17/109"],
 ["Nosepass","Nosepass [Invisible Hand | Repulsion]",87797,"Nosepass","18/109"],
 ["Pelipper","Pelipper [Stockpile | Spit Up | Swallow]",87974,"Pelipper","19/109"],
 ["Sceptile","Sceptile [Energy Trans | Tail Rap]",88945,"Sceptile - 20/109","20/109"],
 ["Seaking","Seaking [Water Arrow | Fast Stream]",89021,"Seaking","21/109"],
 ["Sharpedo","Sharpedo [Rough Skin | Dark Slash]",89097,"Sharpedo","22/109"],
 ["Swampert","Swampert [Natural Remedy | Water Arrow | Waterfall]",89676,"Swampert - 23/109","23/109"],
 ["Weezing","Weezing [Confusion Gas | Poison Smog]",90556,"Weezing","24/109"],
 ["Aron","Aron [Rollout | Double Stab]",83628,"Aron - 25/109","25/109"],
 ["Cascoon","Cascoon [Hard Cocoon | Poison Thread]",84119,"Cascoon","26/109"],
 ["Combusken","Combusken [Flare | Double Kick]",84400,"Combusken - 27/109","27/109"],
 ["Combusken","Combusken [Natural Cure | Lunge]",84401,"Combusken - 28/109","28/109"],
 ["Delcatty","Delcatty [Energy Call | Cannonball]",84735,"Delcatty - 29/109","29/109"],
 ["Electrike","Electrike [Charge | Thunder Jolt]",85128,"Electrike - 30/109","30/109"],
 ["Grovyle","Grovyle [Poison Breath | Swift]",85935,"Grovyle - 31/109","31/109"],
 ["Grovyle","Grovyle [Natural Cure | Slash]",85936,"Grovyle - 32/109","32/109"],
 ["Hariyama","Hariyama [Shove | Slap Down]",86011,"Hariyama - 33/109","33/109"],
 ["Kirlia","Kirlia [Removal Beam | Super Psy]",86459,"Kirlia - 34/109","34/109"],
 ["Kirlia","Kirlia [Dazzle Dance | Life Drain]",86460,"Kirlia - 35/109","35/109"],
 ["Lairon","Lairon [Ram | Metal Claw]",86573,"Lairon - 36/109","36/109"],
 ["Lairon","Lairon [Magnitude | One-Two Strike]",86574,"Lairon - 37/109","37/109"],
 ["Linoone","Linoone [Seek Out | Continuous Headbutt]",86803,"Linoone","38/109"],
 ["Manectric","Manectric [Thundershock | Gigashock]",87154,"Manectric - 39/109","39/109"],
 ["Marshtomp","Marshtomp [Bubble | Slash]",87232,"Marshtomp - 40/109","40/109"],
 ["Marshtomp","Marshtomp [Natural Cure | Aqua Sonic]",87233,"Marshtomp - 41/109","41/109"],
 ["Mightyena","Mightyena [Bite | Ambush]",87444,"Mightyena - 42/109","42/109"],
 ["Silcoon","Silcoon [Hard Cocoon | Gooey Thread]",89210,"Silcoon","43/109"],
 ["Skitty","Skitty [Minor Errand-Running | Lullaby]",89259,"Skitty - 44/109","44/109"],
 ["Slakoth","Slakoth [Claw | Slack Off]",89295,"Slakoth","45/109"],
 ["Swellow","Swellow [Drive Off | Wing Attack]",89688,"Swellow","46/109"],
 ["Vigoroth","Vigoroth [Fury Swipes | Rage]",90366,"Vigoroth","47/109"],
 ["Wailmer","Wailmer [Rest | Water Gun]",90450,"Wailmer","48/109"],
 ["Aron","Aron [Teary Eyes | Ram]",83629,"Aron - 49/109","49/109"],
 ["Aron","Aron [Gnaw]",83630,"Aron - 50/109","50/109"],
 ["Carvanha","Carvanha [Rough Skin | Big Bite]",84111,"Carvanha","51/109"],
 ["Electrike","Electrike [Headbutt]",85129,"Electrike - 52/109","52/109"],
 ["Electrike","Electrike [Super Thunder Wave | Tackle]",85130,"Electrike - 53/109","53/109"],
 ["Koffing","Koffing [Tackle | Double-edge]",86490,"Koffing","54/109"],
 ["Goldeen","Goldeen [Flail]",85803,"Goldeen","55/109"],
 ["Makuhita","Makuhita [Slap Push | Lunge Out]",87125,"Makuhita - 56109","56/109"],
 ["Makuhita","Makuhita [Fling | Low Kick]",87126,"Makuhita - 57/109","57/109"],
 ["Makuhita","Makuhita [Fake Out]",87127,"Makuhita - 58/109","58/109"],
 ["Mudkip","Mudkip [Bubble]",87605,"Mudkip - 59/109","59/109"],
 ["Mudkip","Mudkip [Pound | Fury Swipes]",87606,"Mudkip - 60/109","60/109"],
 ["Numel","Numel [Headbutt | Burn Off]",87805,"Numel","61/109"],
 ["Phanpy","Phanpy [Stampede | Trembler]",87996,"Phanpy","62/109"],
 ["Poochyena","Poochyena [Bite]",88293,"Poochyena - 63/109","63/109"],
 ["Poochyena","Poochyena [Knock Off | Rear Kick]",88294,"Poochyena - 64/109","64/109"],
 ["Poochyena","Poochyena [Shadow Bind]",88295,"Poochyena - 65/109","65/109"],
 ["Ralts","Ralts [Confuse Ray]",88554,"Ralts - 66/109","66/109"],
 ["Ralts","Ralts [Headbutt | Hypnoblast]",88555,"Ralts - 67/109","67/109"],
 ["Ralts","Ralts [Pound | Link Blast]",88556,"Ralts - 68/109","68/109"],
 ["Shroomish","Shroomish [Sleep Powder]",89181,"Shroomish","69/109"],
 ["Skitty","Skitty [Plus Energy | Scratch]",89260,"Skitty - 70/109","70/109"],
 ["Skitty","Skitty [Tackle | Lunge]",89261,"Skitty - 71/109","71/109"],
 ["Taillow","Taillow [Peck | Wing Attack]",89730,"Taillow","72/109"],
 ["Torchic","Torchic [Peck | Fireworks]",89949,"Torchic - 73/109","73/109"],
 ["Torchic","Torchic [Singe]",89950,"Torchic - 74/109","74/109"],
 ["Treecko","Treecko [Poison Breath]",90032,"Treecko - 75/109","75/109"],
 ["Treecko","Treecko [Tail Slap | Razor Leaf]",90033,"Treecko - 76/109","76/109"],
 ["Wingull","Wingull [Surprise Attack]",90605,"Wingull","77/109"],
 ["Wurmple","Wurmple [Signs of Evolution | Poison Barb]",90647,"Wurmple","78/109"],
 ["Zigzagoon","Zigzagoon [Fury Swipes]",90744,"Zigzagoon","79/109"],
 ["Energy Removal 2","Energy Removal 2",85220,"Energy Removal 2","80/109"],
 ["Energy Restore","Energy Restore",85225,"Energy Restore","81/109"],
 ["Energy Switch","Energy Switch",85252,"Energy Switch","82/109"],
 ["Lady Outing","Lady Outing",86571,"Lady Outing","83/109"],
 ["Lum Berry","Lum Berry",86919,"Lum Berry","84/109"],
 ["Oran Berry","Oran Berry",87888,"Oran Berry","85/109"],
 ["Poké Ball","Poké Ball",88182,"Poke Ball","86/109"],
 ["Pokémon Reversal","Pokémon Reversal",88237,"Pokemon Reversal","87/109"],
 ["PokéNav","PokéNav",88243,"Pokenav","88/109"],
 ["Professor Birch","Professor Birch",88381,"Professor Birch","89/109"],
 ["Energy Search","Energy Search",85237,"Energy Search","90/109"],
 ["Potion","Potion",88330,"Potion","91/109"],
 ["Switch","Switch",89709,"Switch","92/109"],
 ["Darkness Energy","Darkness Energy [Special]",84683,"Darkness Energy (Special)","93/109"],
 ["Metal Energy","Metal Energy [Special]",87356,"Metal Energy (Special)","94/109"],
 ["Rainbow Energy","Rainbow Energy",88545,"Rainbow Energy","95/109"],
 ["Chansey ex","Chansey ex [Healing Egg | Double-edge]",84180,"Chansey ex","96/109"],
 ["Electabuzz ex","Electabuzz ex [Thundershock | Quick Attack]",85120,"Electabuzz ex","97/109"],
 ["Hitmonchan ex","Hitmonchan ex [Steady Punch | Sky Uppercut]",86099,"Hitmonchan ex","98/109"],
 ["Lapras ex","Lapras ex [Energy Ball | Confuse Ray]",86626,"Lapras ex","99/109"],
 ["Magmar ex","Magmar ex [Smokescreen | Super Singe]",87054,"Magmar ex","100/109"],
 ["Mewtwo ex","Mewtwo ex [Energy Absorption | Psyburn]",87428,"Mewtwo ex","101/109"],
 ["Scyther ex","Scyther ex [Agility | Slash]",89007,"Scyther ex","102/109"],
 ["Sneasel ex","Sneasel ex [Double Scratch | Beat Up]",89374,"Sneasel ex","103/109"],
 ["Grass Energy","Grass Energy",85874,"Grass Energy","104/109"],
 ["Fighting Energy","Fighting Energy",85438,"Fighting Energy","105/109"],
 ["Water Energy","Water Energy",90506,"Water Energy","106/109"],
 ["Psychic Energy","Psychic Energy",88418,"Psychic Energy","107/109"],
 ["Fire Energy","Fire Energy",85458,"Fire Energy","108/109"],
 ["Lightning Energy","Lightning Energy",86761,"Lightning Energy","109/109"],
];
const extras={"83":["no-e-reader",[],1840,560536,"Lady Outing - 83/109 (No E-Reader)","83/109"],"88":["no-e-reader",[],1840,0,"",""],"90":["no-e-reader",[],1840,0,"",""],"91":["no-e-reader",[],1840,0,"",""],"92":["no-e-reader",[],1840,560537,"Switch - 92/109 (No E-Reader)","92/109"],"93":["no-e-reader",[],1840,560540,"Darkness Energy (Special) - 93/109 (No E-Reader)","93/109"],"94":["no-e-reader",[],1840,0,"",""],"104":["",["professor-program"],2332,176627,"Grass Energy (2004-2005)","104/109"],"105":["",["professor-program"],2332,176625,"Fighting Energy (2004-2005)","105/109"],"106":["",["professor-program"],2332,176636,"Water Energy (2004-2005)","106/109"],"107":["",["professor-program"],2332,176637,"Psychic Energy (2004-2005)","107/109"],"108":["",["professor-program"],2332,176626,"Fire Energy (2004-2005)","108/109"],"109":["",["professor-program"],2332,176628,"Lightning Energy (2004-2005)","109/109"]};
const via='verified EX Ruby & Sapphire printing via TCGCSV';
const fresh=(date,now)=>{
 const age=Date.parse(now)-Date.parse(date);
 return age>=-3600000&&age<=7*86400000;
};
const positive=n=>typeof n==='number'&&Number.isFinite(n)&&n>0;
const printing=(type,foil='',stamp=[])=>({type,foil,subtype:'',size:'standard',stamp});
const signature=p=>JSON.stringify([p?.type,p?.foil||'',p?.subtype||'',p?.size,p?.stamp]);
function cm(source,now,id,expansion,title,suffix=''){
 if(!fresh(source?.updated,now))return null;
 const entry=source.catalogue?.get(id), guide=source.guide?.get(id);
 if(entry?.idProduct!==id||entry.idExpansion!==expansion||entry.name!==title||guide?.idProduct!==id)return null;
 const get=f=>guide[f+suffix], t=get('trend'),w=get('avg7'),m=get('avg30'),d=get('avg1'),l=get('low');
 const thinSpike=positive(t)&&positive(w)&&positive(m)&&positive(d)&&t*3<Math.min(w,m,d)&&Math.max(w,m,d)<=2*Math.min(w,m,d);
 const field=!thinSpike&&!trendProblem(t,w,m,l)?'trend':usableWeekly(w,m,d,l)?'avg7':rollingAverageFallbackField(get);
 return field&&positive(get(field))?{amount:get(field),currency:'EUR',source:field==='trend'?'Cardmarket trend':field==='avg30'?'Cardmarket 30-day avg':'Cardmarket 7-day avg',
  productId:id,field,fieldSuffix:suffix,updated:source.updated,via:'Cardmarket daily extract'}:null;
}
function tcg(feeds,now,group,id,title,number,bucket){
 const feed=feeds?.[group];
 if(!fresh(feed?.updated,now)||!Array.isArray(feed.products)||!Array.isArray(feed.prices))return null;
 const matches=feed.products.filter(row=>row.productId===id);
 const p=matches[0],nums=p?.extendedData?.filter(f=>f.name==='Number')||[];
 if(matches.length!==1||p.categoryId!==3||p.groupId!==group||p.name!==title||nums.length!==1||nums[0].value!==number)return null;
 const prices=feed.prices.filter(q=>q.productId===id&&q.subTypeName===bucket);
 return prices.length===1&&positive(prices[0].marketPrice)?{amount:prices[0].marketPrice,currency:'USD',source:'TCGplayer market',
  productId:id,finishBucket:bucket,via,updated:feed.updated}:null;
}
const retain=(q,now,id,suffix,tcgId,bucket)=>positive(q?.amount)&&fresh(q.updated,now)&&(
 q.currency==='EUR'&&q.productId===id&&(q.fieldSuffix||'')===suffix&&q.via==='Cardmarket daily extract'&&
    ['Cardmarket 30-day avg','Cardmarket 7-day avg','Cardmarket trend'].includes(q.source)||
 q.currency==='USD'&&q.productId===tcgId&&q.finishBucket===bucket&&q.via===via);
export function applyExRubySapphirePrices(snapshot,previous,feeds,direct,now=snapshot.generatedAt){
 const stats={exRubySapphireBasePrices:0,exRubySapphireMirrorReverses:0,exRubySapphireExtras:0};
 for(const [index,[name,cmTitle,tcgId,tcgTitle,number]] of cards.entries()){
  const n=index+1,id='ex1-'+n,card=snapshot.cards[id],old=previous?.cards?.[id];
  const exact=c=>c?.setId==='ex1'&&c.name===name&&String(c.number)===String(n);
  if(!exact(card))continue;
  const history=exact(old)?old.printingQuotes||[]:[];
  const resolve=(p,cmId,expansion,listing,suffix,group,product,title,printed,bucket)=>{
   const current=cm(direct,now,cmId,expansion,listing,suffix)||tcg(feeds,now,group,product,title,printed,bucket);
   if(current)return current;
   for(const source of [history,card.printingQuotes||[]]){
    const matches=source.filter(row=>signature(row.printing)===signature(p)&&retain(row.quote,now,cmId,suffix,product,bucket));
    if(matches.length===1)return matches[0].quote;
   }
   return null;
  };
  const rows=[];
  const add=(printing,quote)=>{ rows.push({printing,quote,reason:quote?null:'verified_printing_quote_unavailable'}); return Boolean(quote); };
  const baseFinish=n<=14||(n>=96&&n<=103)?'holo':'normal', base=printing(baseFinish), cmId=275648+n;
  const quote=resolve(base,cmId,1539,cmTitle,'',1393,tcgId,tcgTitle,number,baseFinish==='holo'?'Holofoil':'Normal');
  if(add(base,quote))stats.exRubySapphireBasePrices++;
  if(n<=95||n>=104){
   const reverse=printing('reverse');
   if(add(reverse,resolve(reverse,cmId,1539,cmTitle,'-holo',1393,tcgId,tcgTitle,number,'Reverse Holofoil')))stats.exRubySapphireMirrorReverses++;
  }

  const extra=extras[n];
  if(extra){
   const [subtype,stamp,group,product,title,printed]=extra;
   const variant={...printing('normal','',stamp),subtype};
   const value=product?resolve(variant,0,0,'','',group,product,title,printed,'Normal'):null;
   if(add(variant,value))stats.exRubySapphireExtras++;
  }
  snapshot.cards[id]={...card,baseFinish,quote,printingQuotes:rows,printingQuotesVersion:253,rejectCachedQuote:true,
   noPriceReason:quote?null:'verified_printing_quote_unavailable',identityStatus:'verified_numbered_base',
   marketMatchReason:'exact_numbered_base_review'};
 }
 return stats;
}
