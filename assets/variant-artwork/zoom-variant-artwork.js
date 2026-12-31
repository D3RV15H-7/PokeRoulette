/* Printing carousel. Artwork must match the exact app card ID and variant key. */
(() => {
  // Use the same physical-card corner shape across sets and sources. The
  // mask matches the fitted image, not the slot, so the straight edges and
  // sizing are unchanged even for scans with different aspect ratios.
  const faceSelector = '.tcg-set-card-image-wrap > img, .tcg-zoom-img, #zoomCardMagnifierImage, .zoom-shared-card-sprite';
  // Five exact Build & Battle non-Holo scans include a measured white
  // scanner bed: 3px top/left and 2px bottom/right. This is outside the
  // physical silver border. Never crop a different image by inference.
  // CardCorpus exact English deck entries; independent non-Holo fronts.
  // https://pokemon.cardcorpus.com/v1/sets/english/pitch-black.json
  const pitchBlackDeckScans = Object.freeze({
    28:['Miraidon','5aadbf36ad3c5f5491d2b389ad7e53fe'],
    35:['Spiritomb','5b251d68054e04db6e8326c4a0ca312f'],
    62:['Bastiodon','480fefb413500780e65a45cad8f28857'],
    70:['Silvally','106e8df4bdfc5e916ffacefdcd14742e'],
    84:['Voltaic Energy','f61f2f74dc5f75d2a01e100bc4d46d23']
  });
  const pitchBlackDeckScanHashes = new Set(Object.values(pitchBlackDeckScans).map(row=>row[1]));
  function reviewedPitchBlackDeckArtwork(card, printing) {
    const id=/^(?:me05|me5|pbl|blk)-0*([0-9]+)$/i.exec(String(card?.id||''));
    const number=/^0*([0-9]+)(?:\/0*84)?$/.exec(String(card?.number||card?.localId||''));
    const declared=String(card?.originalSetId||card?.setId||card?.set?.id||'').toLowerCase();
    if (!id||!number||+id[1]!==+number[1]||
        (declared&&!['me05','me5','pbl','blk'].includes(declared))||
        (card.language&&!/^en(?:glish|[-_]|$)/i.test(card.language))||
        printing?.type!=='normal'||printing?.foil||printing?.subtype||
        printing?.size!=='standard'||printing?.stamp?.length) return '';
    const row=pitchBlackDeckScans[+number[1]];
    return row&&row[0]===card.name ? 'https://img.cardcorpus.com/s1/480/'+row[1]+'.avif' : '';
  }
  function applyScanOutline(image) {
    const {naturalWidth: width, naturalHeight: height} = image;
    const hash = /\/s1\/480\/([a-f0-9]{32})\.avif$/.exec(image.currentSrc || image.src)?.[1];
    image.toggleAttribute('data-reviewed-card-face', width === 480 && height === 669 && pitchBlackDeckScanHashes.has(hash));
    if (!width || !height) {
      image.style.removeProperty('--tcg-scan-outline');
      return;
    }
    // A 21 px radius on a 480 px card matches the scan's rounded outline.
    const radius = Math.min(width,height) * 21/480;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" rx="${radius}" fill="white"/></svg>`;
    image.style.setProperty('--tcg-scan-outline', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
  }
  // Capture native load events without interfering with lazy loading or CORS.
  document.addEventListener('load', event => {
    if (event.target instanceof HTMLImageElement && event.target.matches(faceSelector)) applyScanOutline(event.target);
  }, true);
  const view = document.getElementById('zoomViewArea');
  const modal = document.getElementById('tcgZoomModal');
  let ctx, selected = 0, panel, artworkNote, paintedKey = 'standard', gesture, epoch = 0;
  // Exact Sword & Shield promo display review. Preserve existing stamp keys:
  // the displayed finish name does not define ownership or the marketplace bucket.
  const swshPromoRules = {
    SWSH010:['Gossifleur','sequin'], SWSH011:['Wooloo','sequin'],
    SWSH012:['Morpeko','sequin'], SWSH013:['Galarian Ponyta','ponyta'],
    SWSH028:['Duraludon','duraludon'], SWSH029:['Rayquaza','rayquaza'], SWSH039:['Pikachu','pikachu'],
    SWSH040:['Hatenna','sequin'], SWSH111:['Galarian Rapidash V','prize'],
    SWSH129:['Umbreon','umbreon'], SWSH149:['Flareon V','prize'],
    SWSH150:['Vaporeon V','prize'], SWSH151:['Jolteon V','prize'],
    SWSH152:["Professor's Research",'juniper'], SWSH178:["Professor's Research",'willow'],
    SWSH167:['Professor Burnet','burnet'],
    SWSH195:['Leafeon VSTAR','prize'], SWSH197:['Glaceon VSTAR','prize'],
    SWSH220:['Rowlet','sheen'], SWSH221:['Cyndaquil','sheen'], SWSH222:['Oshawott','sheen']
  };
  const swshPromoRule = card => {
    const id = String(card?._tcgDexDetailId || card?.id || '').toUpperCase();
    const m = /^SWSHP-(SWSH[0-9]{3})$/.exec(id);
    const n = String(card?.number || card?.localId || '').split('/')[0].toUpperCase();
    const rule = m && m[1] === n ? swshPromoRules[n] : null;
    return rule?.[0] === String(card?.name || '').replaceAll('’', "'") ? rule[1] : null;
  };
  const promoPrint = (type,foil='') => normaliseNamedPrinting({type,foil});
  const promoStamp = token => normaliseNamedPrinting({type:'holo',stamp:[token]});
  const smReview = card => {
    const id=String(card?._tcgDexDetailId || card?.id || '').toLowerCase();
    const number=String(card?.number || card?.localId || '').split('/')[0].toUpperCase();
    return id==='smp-sm04' && number==='SM04' && card?.name==='Pikachu' ? 'launch-pikachu' :
      id==='smp-sm51' && number==='SM51' && card?.name==='Alolan Meowth' ? 'alolan-meowth' : null;
  };
  const arceusShiny = card => {
    const number=String(card?.number || card?.localId || '').split('/')[0].toUpperCase();
    const name={SH10:'Bagon',SH11:'Ponyta',SH12:'Shinx'}[number];
    const id=String(card?._tcgDexDetailId || card?.id || '').toLowerCase();
    return !!name && card.name===name && id==='pl4-'+number.toLowerCase();
  };
  const isWotcNyPromo = card => {
    const id=String(card?._tcgDexDetailId || card?.id || '').toLowerCase();
    const n=String(card?.number || card?.localId || '').split('/')[0];
    return n==='51' && id==='basep-51' && card.name==='Rapidash' ||
      n==='52' && id==='basep-52' && /^ho-oh$/i.test(card.name);
  };
  const reviewNamedVariants = getNamedCardVariantDefinitions;
  getNamedCardVariantDefinitions = function(card) {
    if (isWotcNyPromo(card)) {
      const stamp=normaliseNamedPrinting({type:'normal',stamp:['pokemon-center-ny']});
      return [{key:'standard',label:'Standard',printing:promoPrint('normal')},
        {key:namedVariantKey(stamp),label:'Stamp (Pokémon Center NY)',printing:stamp}];
    }
    if (arceusShiny(card)) return [{key:'standard',label:'Shiny Reverse Holo',
      printing:promoPrint('reverse'),requiresExactBaseQuote:true}];
    const rule = swshPromoRule(card);
    const sm = smReview(card);
    if (rule === 'umbreon' || sm === 'alolan-meowth')
      return [{key:'standard',label:'Cosmos Holo',printing:promoPrint('holo','cosmos')}];
    if (sm === 'launch-pikachu') {
      const sequin=promoPrint('holo','sequin');
      return [{key:'standard',label:'Non Holo',printing:promoPrint('normal'),requiresExactBaseQuote:true},
        {key:namedVariantKey(sequin),label:'Sequin Holo',printing:sequin}];
    }
    if (rule === 'duraludon') {
      // One collector-facing EB Games row with the verified Canadian scan.
      const gameStop = promoStamp('gamestop');
      const ebGames = promoStamp('eb-games');
      return [{key:'standard',label:'Cosmos Holo',printing:promoPrint('holo','cosmos')},
        {key:namedVariantKey(ebGames),label:'Stamp (EB Games)',printing:ebGames},
        {key:namedVariantKey(gameStop),label:'Stamp (GameStop)',printing:gameStop}];
    }
    if (rule === 'rayquaza') {
      const cosmos = promoPrint('holo','cosmos'), pixel = promoPrint('holo','pixel-cosmos');
      return [{key:'standard',label:'Cosmos Holo (Rebel Clash Blister)',printing:cosmos,requiresExactBaseQuote:true},
        {key:namedVariantKey(pixel),label:'Pixel Cosmos Holo (Sea & Sky)',printing:pixel}];
    }
    if (rule === 'ponyta') {
      const sequin=promoPrint('holo','sequin');
      return [{key:'standard',label:'Cosmos Holo',printing:promoPrint('holo','cosmos'),requiresExactBaseQuote:true},
        {key:namedVariantKey(sequin),label:'Sequin Holo (General Mills)',printing:sequin}];
    }
    if (rule === 'burnet') {
      const anniversary = normaliseNamedPrinting({type:'normal',stamp:['25th-celebration']});
      const professor = normaliseNamedPrinting({type:'reverse',stamp:['professor-program']});
      return [{key:'standard',label:'Non Holo',printing:promoPrint('normal')},
        {key:namedVariantKey(anniversary),label:'Non Holo (25th Anniversary Stamp)',printing:anniversary},
        {key:namedVariantKey(professor),label:'Reverse Holo (Professor Program Stamp)',printing:professor}];
    }
    if (rule === 'juniper') return [{key:'standard',label:'Holo',printing:promoPrint('holo'),requiresExactBaseQuote:true}];
    if (rule === 'willow') {
      const deck = promoPrint('holo');
      return [{key:'standard',label:'Non Holo (Pokémon GO Code)',printing:promoPrint('normal'),requiresExactBaseQuote:true},
        {key:namedVariantKey(deck),label:'Vertical Line Holo (Battle Deck)',printing:deck}];
    }
    const rows = reviewNamedVariants(card);
    if (!rule) return rows;
    return rows.map(row => {
      const p = row.printing || decodeNamedVariantKey(row.key);
      const hasStamp = stamp => p?.stamp?.includes(stamp);
      let label = row.label;
      if (rule === 'pikachu' && hasStamp('25th-celebration')) label='Sequin Holo (25th Anniversary Stamp)';
      if (rule === 'prize' && hasStamp('player-rewards-program')) label='Holo (Play! Pokémon Stamp)';
      if (rule === 'sequin' && row.key !== 'standard' && p?.type === 'holo' && !p.stamp.length && (!p.foil || p.foil==='sequin')) label='Sequin Holo (General Mills)';
      if (rule === 'sheen' && row.key === 'standard') label='Sheen Holo';
      return label === row.label ? row : {...row,label};
    });
  };
  const front = () => document.getElementById('tcgZoomImg');
  // Fold any tick from the briefly separate Australian row into the one
  // EB Games option, using the app's existing collection migration path.
  const migratePromoVariantKeys = migrateNamedSetCardVariants;
  migrateNamedSetCardVariants = function(card) {
    let changed = false;
    if (arceusShiny(card)) {
      const base=getSetCardVariantKey(card,'standard');
      if (base) {
        for (const k of ['holo','reverseHolo',namedVariantKey(promoPrint('reverse')),namedVariantKey(promoPrint('holo'))]) {
          const old=getSetCardVariantKey(card,k);
          if (old && memSetCardVariants.delete(old)) changed=true;
        }
        if (changed) {
          memSetCardVariants.add(base);
          invalidateSetVariantOwnershipIndex();
        }
      }
    }
    if (swshPromoRule(card) === 'ponyta') {
      // The old blue Cosmos row and the displayed default Cosmos artwork
      // are the same physical version. Do not turn either tick into a cereal copy.
      const alias=getSetCardVariantKey(card,namedVariantKey(promoPrint('holo','cosmos')));
      const base=getSetCardVariantKey(card,'standard');
      if (alias && base && memSetCardVariants.delete(alias)) {
        memSetCardVariants.add(base);
        invalidateSetVariantOwnershipIndex();
        changed=true;
      }
    }
    if (swshPromoRule(card) === 'burnet') {
      // This is the same physical Professor Program copy, previously keyed as nonfoil.
      const stamp=['professor-program'];
      const saved = type => getSetCardVariantKey(card,namedVariantKey(normaliseNamedPrinting({type,stamp})));
      const old = saved('normal'), corrected = saved('reverse');
      if (old && corrected && memSetCardVariants.delete(old)) {
        memSetCardVariants.add(corrected);
        invalidateSetVariantOwnershipIndex();
        changed=true;
      }
    }
    if (swshPromoRule(card) === 'duraludon') {
      const retired = getSetCardVariantKey(card,namedVariantKey(promoStamp('eb-games-australia')));
      const current = getSetCardVariantKey(card,namedVariantKey(promoStamp('eb-games')));
      if (retired && current && memSetCardVariants.delete(retired)) {
        memSetCardVariants.add(current);
        invalidateSetVariantOwnershipIndex();
        changed = true;
      }
    }
    if (smReview(card)==='launch-pikachu') {
      const standard=getSetCardVariantKey(card,'standard');
      const launch=getSetCardVariantKey(card,namedVariantKey(promoPrint('normal')));
      const prefix=standard?.split('__').slice(0,-1).join('__');
      const marker=prefix && 'migrated_sm04_prints:'+prefix;
      if (standard && launch && marker && !memSetCardVariants.has(marker)) {
        // An old green tick meant an undocumented Holo, not the launch copy.
        if (memSetCardVariants.delete(standard)) memSetCardVariants.add('archived_sm04_generic_holo:'+prefix);
        if (memSetCardVariants.delete(launch)) memSetCardVariants.add(standard);
        memSetCardVariants.add(marker);
        invalidateSetVariantOwnershipIndex();
        changed=true;
      }
    }
    return migratePromoVariantKeys(card) || changed;
  };
  const availablePromoVariants = getAvailableSetCardVariants;
  getAvailableSetCardVariants = function(card) {
    // Do not let imported/previously saved unsupported options reappear.
    const sm=smReview(card);
    if (arceusShiny(card) || isWotcNyPromo(card) || ['umbreon','burnet','ponyta'].includes(swshPromoRule(card)) || sm) return getNamedCardVariantDefinitions(card);
    const rows = availablePromoVariants(card);
    if (swshPromoRule(card) !== 'duraludon') return rows;
    const retired = namedVariantKey(promoStamp('eb-games-australia'));
    return rows.filter(row => row.key !== retired);
  };

  // All card-preview rows reserve the first line for the variant name.
  // Put the price (or N/A) and its source together on the second line.
  const baseVariantLabelMarkup = getSetVariantLabelMarkup;
  getSetVariantLabelMarkup = function(label,price='',zoom=false) {
    if (!zoom || !price) return baseVariantLabelMarkup(label,price,zoom);
    const safe=escapeSetVariantHtml(label);
    const amount=price.replace('margin-left:.4em;','');
    return '<span class="tcg-variant-label-line">'+safe+'</span><span class="tcg-variant-price-line" style="display:block;line-height:1.1">'+amount+'</span>';
  };

  async function fetchJson(url) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(),6500);
    try {
      const response = await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if (!response.ok) throw Error('Artwork catalogue unavailable');
      return await response.json();
    } finally { clearTimeout(timeout); }
  }
  let setMapRequest;
  let setMapRetryAfter = 0;
  const cardCorpus = window.cardCorpusArtwork;
  const resolveCorpusFront = cardCorpus?.createResolver({
    loadMap: () => {
      if (Date.now() < setMapRetryAfter) return Promise.resolve(null);
      if (!setMapRequest) {
        setMapRequest = fetchJson(new URL('assets/variant-artwork/cardcorpus-sets.json?v=2',document.baseURI))
          .then(data => { if (data?.version !== 1 || !data.sets) throw Error('Unsupported artwork catalogue'); return data; })
          .catch(() => { setMapRequest = null; setMapRetryAfter = Date.now()+30000; return null; });
      }
      return setMapRequest;
    },
    fetchSet: fetchJson,
    displayName: card => getCardDisplayTitle(card)
  });
  const resolveCorpus = resolveCorpusFront && ((card, printing, isDefault, siblings) =>
    resolveCorpusFront(cardCorpus.deltaReignArtworkIdentity(card,getVerifiedDeltaReignVariantNumber),printing,isDefault,siblings));
  let assetsRequest;
  let assetsRetryAfter = 0;
  let assetsExpiresAt = 0;
  function artworkManifest() {
    // The owner may publish a new scan while the app is open. Keep the
    // coalesced manifest cache bounded and bypass a stale Pages CDN entry.
    if (assetsRequest && Date.now() < assetsExpiresAt) return assetsRequest;
    if (Date.now() < assetsRetryAfter) return Promise.resolve({});
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    assetsExpiresAt = Date.now()+120000;
    const revision = Math.floor(Date.now()/120000);
    const readIndex = file => fetch(new URL('assets/variant-artwork/'+file+'&r='+revision, document.baseURI), {
      signal:controller.signal, credentials:'same-origin', cache:'no-store'
    }).then(response => {
      if (!response.ok) throw new Error('Artwork index unavailable');
      return response.json();
    }).then(data => data?.version === 1 ? (data.byVariant || {}) : {});
    // Keep bulk CardCorpus routes separate from individually curated/owner
    // uploads. The established manifest always wins for a matching key.
    assetsRequest = Promise.all([readIndex('manifest.json?v=56'),
      readIndex('bulk-reverse-artwork.json?v=1').catch(()=>{assetsExpiresAt=Date.now()+15000;return {};})])
      .then(([existing, bulk])=>Object.assign(Object.create(null),bulk,existing)).catch(() => {
      assetsRetryAfter = Date.now() + 30000;
      assetsRequest = null;
      return {};
    }).finally(() => clearTimeout(timer));
    return assetsRequest;
  }
  function approvedImageUrl(value) {
    // The Secret Wonders #43 candidate does not visibly establish Reverse foil.
    // Reject that exact scan even when it comes from the live CardCorpus fallback.
    if (typeof value === 'string' && value.endsWith('/d85e8a5d9648fc5ab97ec4ec9f058183.avif')) return '';
    // Verified CardCorpus fronts use the provider's documented CDN.
    if (typeof value === 'string' && /^https:\/\/img\.cardcorpus\.com\/s1\/(?:240|480|960)\/[a-f0-9]{32}\.avif$/.test(value)) return value;
    // Only visually verified catalogue fronts for exact promo printings.
    if (typeof value === 'string' &&
        /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/(?:163858|126198|716202|92415|92416|93183|123630|174489|232764|232767|475984|475992|476009|476015|489300|489306|278705|246275|268709|168212|168213|168246|168247|219066|219067|219106|219107|140165|161463|161464|161465|161466|190940|188320|188321|188322|123183|123185|123187|126176|236076|189838|138127)_in_1000x1000\.jpg$/.test(value)) return value;
    // Verified SVE #005 Poké Ball Reverse: exact TCGplayer product 562157.
    if(value==='https://tcgplayer-cdn.tcgplayer.com/product/562157_400w.jpg')return value;
    // Exact BLK 034 left/right Play! Pokémon prize pack fronts.
    if (typeof value==='string' && /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/(?:671743|704471)_400w\.jpg$/.test(value)) return value;
    // Four exact MEE 30th Celebration deck-stamped English fronts.
    if (typeof value==='string' && /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/(?:729815|729816|729817|729818)_400w\.jpg$/.test(value)) return value;
    // Verified exact English What’s Your Favourite? retailer-stamped fronts.
    if (typeof value==='string' && /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/(?:728528|728590|728534|705526|705527|705528|717729)_400w\.jpg$/.test(value)) return value;
    // Exact numbered Black & White booster and deck images.
    if (typeof value === 'string' &&
        /^https:\/\/tcgplayer-cdn\.tcgplayer\.com\/product\/(?:88101_400w|90749_200w|235686_400w|210205_400w)\.jpg$/.test(value)) return value;
    // Exact English Canadian maple-leaf stamp, visually verified.
    if (value === 'https://heycoolbinder.com/api/thumbnail/var%3A40674?v=1791644608&w=720') return value;
    // Verified official Game On! and established Ace Trainer MEP 120 fronts.
    if (value === 'https://asia.pokemon-card.com/sg/wp-content/uploads/sites/6/2026/08/eng_news_card_120mp.png' ||
        value === 'https://www.serebii.net/card/megapromos/120.jpg') return value;
    // Other catalogue scans must be verified, locally published card fronts.
    if (typeof value !== 'string' || !/^(?:images\/|assets\/variant-artwork\/scans\/)[a-z\d][a-z\d/_ -]*\.(?:avif|webp|png|jpe?g)$/i.test(value)) return '';
    return new URL(value, document.baseURI).href;
  }
  // The old render scans omit the numbered circles. Use the exact default
  // non-Holo copy in Sets/Dex thumbnails as well as the enlarged viewer.
  if (typeof SM_PROMO_FRONT_BY_NUMBER !== 'undefined') {
    for (const [number,id] of [['SM127',168212],['SM128',168246]]) {
      const entry = SM_PROMO_FRONT_BY_NUMBER.get(number);
      const url = approvedImageUrl('https://tcgplayer-cdn.tcgplayer.com/product/'+id+'_in_1000x1000.jpg');
      if (entry && url) SM_PROMO_FRONT_BY_NUMBER.set(number,{...entry,front:url});
    }
  }
  // Every carousel slot has its own default front; alternate swipes never modify it.
  // A promoted/demoted slot keeps this layer, so horizontal navigation cannot flash a stamped scan.
  const defaults = new WeakMap();
  function defaultImageFor(baseImg) {
    return defaults.get(baseImg?.closest('.tcg-carousel-card'))?.image || null;
  }
  const defaultSourceFor = baseImg => defaultImageFor(baseImg)?.src || '';
  function refreshDisplayedDefault(slot,card,image) {
    if (Number(slot.dataset.offset) !== 0 || modal.style.display !== 'flex' ||
        slot.classList.contains('variant-artwork-alternate')) return;
    const magnifier = document.getElementById('zoomCardMagnifier');
    const enlarged = document.getElementById('zoomCardMagnifierImage');
    if (image && enlarged && magnifier?.hidden === false) {
      enlarged.src = image.src;
      enlarged.alt = image.alt;
    }
    prepareZoomCardShare(card,image?.src || '');
    refreshArtworkPeeks();
  }
  function fitReviewedDefaultFace(image, reviewKey) {
    // The Rebel Clash Rayquaza scan includes the black scan bed outside
    // the yellow card. Fit only its measured face, on every carousel slot.
    // Leave the source and the shared attachment unchanged.
    if (reviewKey !== 'swshp-swsh029:standard' ||
        image.src !== 'https://img.cardcorpus.com/s1/480/8f06de0ca5ec3419ac413117b40e30a6.avif' ||
        image.naturalWidth !== 480 || image.naturalHeight !== 664) return;
    const [left, top, width, height] = [20, 22, 440, 617];
    image.style.objectFit = 'fill';
    image.style.transformOrigin = `${100 * left / (image.naturalWidth - width)}% ${100 * top / (image.naturalHeight - height)}%`;
    image.style.transform = `scale(${image.naturalWidth / width}, ${image.naturalHeight / height})`;
    return true;
  }
  function syncDefault(slot,card) {
    const previous = defaults.get(slot);
    const options = card?.id ? getNamedCardVariantDefinitions(card) : [];
    const option = options.find(o=>o.primary) || options.find(o=>o.key === 'standard') || options[0];
    const printing = cardCorpus?.uiPrinting(card,option,decodeNamedVariantKey);
    // McDonald's grid fronts already identify the physical catalogue print.
    // Do not overlay a digital/rendered base scan that omits its confetti foil.
    // Alternate rows still resolve independently through artworkForOption.
    const nativeExact = !!card && ((typeof getOwnerUploadedDefaultArtwork==='function'&&getOwnerUploadedDefaultArtwork(card,option?.key))||getFossilEditionPair(card) || getVerifiedVintageUnlimitedScan(card) ||
      getMcDonaldsCardArtworkIdentity(card));
    const key = printing && !nativeExact && card?.id ? JSON.stringify([
      card.id,card.name,card.number ?? card.localId,card.originalSetId || card.setId || card.set?.id,card.language,printing
    ]) : '';
    if (key && previous?.key === key && (previous.image || previous.pending || previous.retryAfter > Date.now())) return;
    previous?.cancel?.();
    clearTimeout(previous?.placeholderTimer);
    previous?.layer?.remove();
    defaults.delete(slot);
    slot.classList.remove('variant-default-pending','variant-default-ready');
    if (!key || !resolveCorpus) return;
    const entry = {key,pending:true,image:null,layer:null,retryAfter:0,cancel:null};
    defaults.set(slot,entry);
    slot.classList.add('variant-default-pending');
    const current = () => defaults.get(slot) === entry && slot.isConnected;
    entry.placeholderTimer = setTimeout(() => {
      if (current()) slot.classList.remove('variant-default-pending');
    },2300);
    const finish = (image) => {
      if (!current()) return;
      clearTimeout(entry.placeholderTimer);
      entry.pending = false;
      entry.retryAfter = Date.now()+30000;
      slot.classList.remove('variant-default-pending');
      if (!image) return;
      const layer = document.createElement('div');
      layer.className = 'variant-artwork-layer variant-default-layer';
      if (fitReviewedDefaultFace(image, reviewedDefault)) layer.classList.add('reviewed-face-fit');
      applyScanOutline(image);
      layer.append(image);
      slot.append(layer);
      entry.layer = layer;
      entry.image = image;
      slot.classList.add('variant-default-ready');
      refreshDisplayedDefault(slot,card,image);
    };
    // Reviewed default fronts prevent a generic provider image from
    // showing the logo of a different printing, including on adjacent cards.
    const reviewedDefault=String(card.id).toLowerCase()+':standard';
    const mayHaveReviewedDefault=/^(?:smp-sm(?:04|127|128|170|190|198|199|200)|mep-(?:093|120)|basep-[2-5]|dp7-(?:10[1-3]|sh[1-3])|pl1-(?:8|23|12[89]|130|sh[4-6])|pl3-(?:12|13|14[89]|150|sh[7-9])|pl4-(?:1|5|9|10|9[4-6]|ar[1-9]|sh1[0-2])|hgss1-(?:1|4|7|8|10|11[1-4]|123|one)|hgss2-(?:9[0-5]|two)|hgss3-(?:1|2|9|10|17|8[7-9]|90|three)|bw4-(?:[1-9][0-9]?|10[0-3])|bw3-(?:[1-9][0-9]?|10[0-2])|30th-c-021|bw2-(?:[1-9]|[1-8][0-9]|9[0-8])|bw1-(?:[1-9][0-9]?|10[0-9]|11[0-5])|col1-(?:[1-9][0-9]?|sl(?:[1-9]|1[01]))|ex13-111|swshp-swsh(?:013|029|152|167|178)):standard$/.test(reviewedDefault);
    const scanRequest=mayHaveReviewedDefault ? artworkManifest().then(manifest=>
      approvedImageUrl(manifest[reviewedDefault]?.image) ? manifest[reviewedDefault]
      : resolveCorpus(card,printing,true)) : resolveCorpus(card,printing,true);
    scanRequest.then(scan => {
      if (!current()) return;
      const url = approvedImageUrl(scan?.image);
      if (!url) { finish(null); return; }
      const image = new Image();
      image.alt = card.name;
      image.decoding = 'async';
      image.referrerPolicy = 'no-referrer';
      const settle = (success) => {
        entry.cancel();
        finish(success && image.naturalWidth >= 10 && image.naturalHeight >= 10 ? image : null);
      };
      const timeout = setTimeout(()=>settle(false),6500);
      entry.cancel = () => { clearTimeout(timeout); image.onload = image.onerror = null; entry.cancel = null; };
      image.onload = () => settle(true);
      image.onerror = () => settle(false);
      image.src = url;
    },()=>finish(null));
  }
  const clear = () => {
    ++epoch;
    removeArtworkPeeks();
    panel?.parentElement?.classList.remove('variant-artwork-eligible', 'variant-artwork-alternate');
    panel?.remove(); panel = null;
    if (artworkNote) artworkNote.textContent = '';
    ctx = null; gesture = null; selected = 0; paintedKey = 'standard';
  };
  function paint(force = false) {
    if (!ctx || !panel) return;
    const {key,label} = ctx.options[selected];
    const rows = ctx.container.querySelectorAll('[data-printing-key]');
    rows.forEach(row => {
      const active = row.dataset.printingKey === key;
      row.classList.toggle('variant-artwork-current', active);
      row.querySelector('[data-artwork-preview]')?.setAttribute('aria-current', active ? 'true' : 'false');
    });
    // The overlaid Dex button reflects the selected printing, not a
    // different finish of this same numbered card.
    if (!activeTcgSet) syncZoomDexSlotAction(panel.parentElement,ctx.card);
    const rendered = panel.dataset.printing === key;
    if (rendered && !force) return;
    panel.dataset.printing = key;
    const token = ++epoch;
    const status = panel.querySelector('.variant-artwork-label');
    const plot = panel.querySelector('.variant-artwork-content');
    status.textContent = `${label} · ${selected + 1}/${ctx.options.length}`;
    if (artworkNote) artworkNote.textContent = '';
    const card = ctx.card;
    const option = ctx.options[selected];
    if (key === ctx.defaultKey) {
      plot.replaceChildren();
      paintedKey = key;
      panel.parentElement.classList.remove('variant-artwork-alternate');
      prepareZoomCardShare(card,defaultSourceFor(front()));
      refreshArtworkPeeks();
      return;
    }
    if (key === paintedKey) {
      prepareZoomCardShare(card,plot.querySelector('img')?.src);
      refreshArtworkPeeks();
      return;
    }
    // A still-visible image belongs to the previous selection until decode succeeds.
    resetZoomShare();
    updateZoomShareButton();
    // Keep the last genuine art while a clicked variant is being resolved.
    removeArtworkPeeks();
    decodedArtwork(ctx,option).then(img => {
      if (token !== epoch || !panel) return;
      if (!img) {
        plot.replaceChildren();
        paintedKey = ctx.defaultKey;
        panel.parentElement.classList.remove('variant-artwork-alternate');
        if (artworkNote) artworkNote.textContent = 'Version artwork not available';
        return;
      }
      const imageUrl = img.src;
      img.alt = card.name + ' · ' + label;
      plot.replaceChildren(img);
      paintedKey = key;
      panel.parentElement.classList.add('variant-artwork-alternate');
      const magnifier = document.getElementById('zoomCardMagnifier');
      if (magnifier?.hidden === false) {
        const enlarged = document.getElementById('zoomCardMagnifierImage');
        if (enlarged) { enlarged.src = imageUrl; enlarged.alt = img.alt; }
      }
      prepareZoomCardShare(card,imageUrl);
      refreshArtworkPeeks();
    });
  }

  // BEGIN owner-upload exact alias resolver
  function ownerUploadedArtwork(manifest, card, key) {
    // The independent catalogue's exact card identity and its mapped TCGdex
    // detail ID can differ (e.g. sv3pt5-1 / sv03.5-001). Only these explicit
    // identities are accepted; never infer an image from a number or name.
    const identities = [...new Set([card?.id, card?._tcgDexDetailId]
      .filter(Boolean).map(id=>String(id).toLowerCase()))];
    const images = new Set();
    for (const id of identities) {
      const uploaded = manifest[id+':'+key];
      if (uploaded?.manualUpload !== true || uploaded?.cardId !== id ||
          uploaded?.variantKey !== key ||
          !/^assets\/variant-artwork\/scans\/manual_[a-z0-9_-]+\.webp$/.test(uploaded.image || '')) continue;
      const url = approvedImageUrl(uploaded.image);
      if (url) images.add(url);
    }
    // A conflicting alias must not silently choose an unrelated scan.
    return images.size === 1 ? [...images][0] : '';
  }
  // END owner-upload exact alias resolver

  // Bulk-reviewed CardCorpus reverse scans: identity and physical variant keys
  // are checked again at read time. Owner uploads and earlier curated scans win.
  function bulkReviewedReverseArtwork(manifest, card, option, options) {
    const key=option?.key;
    if(!key||!cardCorpus||card?.language&&!/^en(?:glish|[-_]|$)/i.test(card.language))return '';
    // The viewer may use the historical collection ID/name while the audit
    // uses the exact mapped TCGdex ID and printed metadata. Recover only the
    // explicit archived provider ID; never infer another card from its number.
    const archived=typeof independentCatalogue!=='undefined'&&independentCatalogue?.cardsById?.get(card.id);
    const ids=[...new Set([card.id,card._tcgDexDetailId,archived?._tcgDexDetailId].filter(Boolean).map(id=>String(id).toLowerCase()))];
    // Exact numbered aliases observed in the independent English checklist.
    // Do not strip "Basic" or parenthetical text from arbitrary card names.
    const displayAliases={
      'sve-001':'Basic Grass Energy','sve-002':'Basic Fire Energy','sve-003':'Basic Water Energy',
      'sve-004':'Basic Lightning Energy','sve-006':'Basic Fighting Energy',
      'sve-007':'Basic Darkness Energy','sve-008':'Basic Metal Energy',
      'swsh2-154':"Boss's Orders",'swsh4.5-58':"Boss's Orders",'swsh4.5-60':"Professor's Research"
    };
    if(!ids.some(id=>manifest[id+':'+key]?.reviewedReverseBatch===true))return '';
    if(typeof getSetVariantCategory!=='function'||typeof getSetVariantDisplayLabel!=='function'||
        getSetVariantCategory(card,key,getSetVariantDisplayLabel(card,option,options),options)!=='reverse')return '';
    const eligible=ids.flatMap(id=>{
      const row=manifest[id+':'+key];
      if(row?.reviewedReverseBatch!==true||row.cardId!==id||row.variantKey!==key||
          cardCorpus.number(row.number)!==cardCorpus.number(card.number??card.localId)||
          (cardCorpus.name(row.name)!==cardCorpus.name(card.name) &&
           (!displayAliases[id]||cardCorpus.name(displayAliases[id])!==cardCorpus.name(card.name))))return [];
      const url=approvedImageUrl(row.image);
      return url&&/^https:\/\/img\.cardcorpus\.com\/s1\/(?:240|480|960)\/[a-f0-9]{32}\.avif$/.test(url)?[url]:[];
    });
    const distinct=[...new Set(eligible)];
    return distinct.length===1?distinct[0]:'';
  }

  // Use the same exact-printing checks for the main artwork and the preview.
  // A manifest row, foil name, or unavailable row alone isn't a usable image.
  async function alternateArtworkUrl({card,options}, option) {
    const {key} = option;
    // A single owner-approved upload is keyed by the exact displayed card
    // and variant, not its generic foil label or an unrelated artwork ID.
    const manifest = await artworkManifest();
    const uploaded = ownerUploadedArtwork(manifest,card,key);
    if (uploaded) return uploaded;
    const reviewedW = typeof getReviewedWStampPromo === 'function' && getReviewedWStampPromo(card);
    const jungle = typeof getReviewedJungleArtworkVariant === 'function' && getReviewedJungleArtworkVariant(card);
    const lookupId = reviewedW && key === namedVariantKey(wStampPrinting()) ? reviewedW[0]+'-'+reviewedW[2] :
      jungle && key === namedVariantKey(jungle.printing) ? jungle.id : card.id;
    const lookupKey = String(lookupId).toLowerCase() + ':' + key;
    const jungleEdition = typeof getReviewedJungleEditionPair === 'function' && getReviewedJungleEditionPair(card);
    const p = option.printing || decodeNamedVariantKey(key);
    // TCGplayer's exact Poké Ball Reverse product shows the physical pattern;
    // CardCorpus's reverse entry for #005 points back to its non-holo front.
    const sveNumber=typeof getScarletVioletEnergyVariantNumber==='function'&&getScarletVioletEnergyVariantNumber(card);
    if(sveNumber===5 && [card.id,card._tcgDexDetailId].some(id=>/^sve-0*5$/i.test(String(id||''))) &&
        /^(?:basic )?psychic energy$/i.test(String(card.name||'').trim()) &&
        (!card.language||/^en(?:glish|[-_]|$)/i.test(card.language)) &&
        p?.type==='reverse'&&((p.subtype==='pokeball'&&!p.foil)||(p.foil==='pokeball'&&!p.subtype))&&p.size==='standard'&&!p.stamp?.length)
      return approvedImageUrl('https://tcgplayer-cdn.tcgplayer.com/product/562157_400w.jpg');
    if(typeof isReviewedPoffinCard==='function'&&isReviewedPoffinCard(card)){
      let hash='';
      if(key==='reverseHolo')hash='e9eae506c8fdb785d407662749f39802';
      else if(isReviewedPoffinLeagueReverse(card,p))hash='9b37787a139ba989bcb1a7843c01178e';
      else if(p?.stamp?.join()==='player-rewards-program'){
        hash=p.type==='normal'?'cc1876dcb247e3320121a4e048f93c03':
          p.type==='holo'&&p.foil==='cosmos'?'34f6ddcb9d4430b3b5075c05d2b67e93':'';
      }
      if(hash)return approvedImageUrl('https://img.cardcorpus.com/s1/480/'+hash+'.avif');
      // Never show an unstamped base scan as an exact EUIC printing.
      if(p?.stamp?.some(s=>/^euic-2025-/.test(s)))return '';
    }
    if (typeof isReviewedBlackBoltZekrom34==='function' && isReviewedBlackBoltZekrom34(card) &&
        p?.type==='holo' && !p.foil && p.size==='standard' && p.stamp?.join()==='player-rewards-program') {
      const product={'left-stamp':671743,'right-stamp':704471}[p.subtype];
      if(product)return approvedImageUrl('https://tcgplayer-cdn.tcgplayer.com/product/'+product+'_400w.jpg');
    }
    const meeDeck=typeof getMeeDeckAnniversaryNumber==='function'&&getMeeDeckAnniversaryNumber(card);
    if(meeDeck&&p?.type==='reverse'&&!p.foil&&!p.subtype&&p.size==='standard'&&p.stamp?.join()==='30th-anniversary'){
      const product={2:729817,4:729816,5:729818,7:729815}[meeDeck];
      return approvedImageUrl('https://tcgplayer-cdn.tcgplayer.com/product/'+product+'_400w.jpg');
    }
    // Seven exact TCGplayer fronts visibly show the actual retailer stamp.
    // Verify the set, collector number, name and printing; never substitute
    // an ordinary Holo scan or a similarly named card in another expansion.
    if(p?.type==='holo'&&!p.foil&&!p.subtype&&p.size==='standard'&&p.stamp?.join()==='whats-your-favourite'){
      const deltaNumber=typeof getVerifiedDeltaReignVariantNumber==='function'&&getVerifiedDeltaReignVariantNumber(card);
      const sid=String(card.setId||card.set?.id||'').toLowerCase();
      const setName=String(card.setName||card.set?.name||'').toLowerCase().trim();
      const number=Number(String(card.number||card.localId||'').split('/')[0]);
      const name=String(card.name||'').toLowerCase().trim();
      let product={26:728528,45:728590,53:728534}[deltaNumber];
      if(!product&&['me05','me5'].includes(sid)&&(!setName||setName==='pitch black'||setName==='mega evolution: pitch black')){
        const known={12:['armarouge',705528],20:['primarina',705526],56:['zarude',705527]}[number];
        if(known&&known[0]===name)product=known[1];
      }
      if(!product&&['30th','me55','me6'].includes(sid)&&setName==='30th celebration'&&number===63&&name==='mewtwo')product=717729;
      if(product)return approvedImageUrl('https://tcgplayer-cdn.tcgplayer.com/product/'+product+'_400w.jpg');
    }
    const pitchDeck=reviewedPitchBlackDeckArtwork(card,p);
    if(pitchDeck)return pitchDeck;
    const jungleScan = jungleEdition && p?.type === 'normal' && p.stamp?.join() === '1st-edition' &&
      !p.foil && !p.subtype && p.size === 'standard'
      ? {image:fossilEditionArtworkUrl(jungleEdition[2],480),
        reference:'https://pennysleeve.app/sets/english/jungle/'+jungleEdition[0]+'?copy=first-edition-non-holo'}
      : null;
    const reviewedZapdos = typeof isReviewedFossilZapdos === 'function' && isReviewedFossilZapdos(card) &&
      (!card.language || /^en(?:glish|[-_]|$)/i.test(card.language));
    const zapdosScan = reviewedZapdos && p?.type === 'holo' && p.foil === 'cosmos' &&
      p.subtype === 'tempest-gift-box' && p.size === 'standard' && !p.stamp?.length
      ? 'ec4444e82aa75e83a21ae8b7192a2692' : '';
    const fossilScan = zapdosScan ? {image:fossilEditionArtworkUrl(zapdosScan,480)} :
      jungleScan || getFossilFirstEditionScan(card,option);
    const printing = cardCorpus?.uiPrinting(card,option,decodeNamedVariantKey);
    if (reviewedZapdos && key === 'standard') {
      return new URL('images/card-variants/fossil-zapdos-15-corrected-foil.svg?v=2', document.baseURI).href;
    }
    if (fossilScan) return approvedImageUrl(fossilScan.image);
    const fallback = Object.hasOwn(manifest,lookupKey) ? manifest[lookupKey] : null;
    const verified = fallback?.manualUpload === true || fallback?.reviewedReverseBatch===true ? '' : approvedImageUrl(fallback?.image);
    if (verified) return verified;
    const bulkReverse=bulkReviewedReverseArtwork(manifest,card,option,options);
    if(bulkReverse)return bulkReverse;
    // For the audited set, only a verified per-printing image is allowed.
    // The source uses the base scan for all 87 ordinary Reverses.
    if (typeof reviewedLateBlackWhiteCard==='function' && reviewedLateBlackWhiteCard(card)) return '';
    if (typeof reviewedDragonsExaltedNumber==='function' && reviewedDragonsExaltedNumber(card)) return '';
    if (typeof reviewedDarkExplorersNumber==='function' && reviewedDarkExplorersNumber(card)) return '';
    if (typeof reviewedNextDestiniesNumber==='function' && reviewedNextDestiniesNumber(card)) return '';
    if (typeof reviewedNobleVictoriesNumber==='function' && reviewedNobleVictoriesNumber(card)) return '';
    if (typeof reviewedEmergingPowersNumber==='function' && reviewedEmergingPowersNumber(card)) return '';
    if (typeof reviewedBlackWhiteBaseNumber==='function' && reviewedBlackWhiteBaseNumber(card)) return '';
    const hgss = typeof reviewedHeartGoldSoulSilverNumber==='function' && reviewedHeartGoldSoulSilverNumber(card);
    if (hgss && (key==='reverseHolo' || ['20','26'].includes(hgss) && p?.foil==='pixel-cosmos')) return '';
    if (key==='reverseHolo' && typeof reviewedPlatinumArceusNumber==='function' &&
        reviewedPlatinumArceusNumber(card)) return '';
    const supreme = typeof reviewedSupremeVictorsNumber==='function' && reviewedSupremeVictorsNumber(card);
    if (supreme && (key==='reverseHolo' || ['15','35'].includes(supreme) && p?.foil==='pixel-cosmos')) return '';
    // The #23 Reverse has the Colorless template. Require a curated scan.
    if (key==='reverseHolo' && typeof reviewedPlatinumNumber==='function' &&
        reviewedPlatinumNumber(card)==='23') return '';
    const exact = await resolveCorpus?.(card,printing,false,options.map(o=>cardCorpus.uiPrinting(card,o,decodeNamedVariantKey)));
    return approvedImageUrl(exact?.image);
  }

  const isUsableArtwork = img => !!(img?.complete && img.naturalWidth>=10 && img.naturalHeight>=10);
  function decodedArtwork(state, option) {
    if (option.key === state.defaultKey) {
      const img=defaultImageFor(front()) || front();
      return Promise.resolve(isUsableArtwork(img) ? img : null);
    }
    if (!state.artwork.has(option.key)) {
      const request=alternateArtworkUrl(state,option).then(url => {
        if (!url || ctx!==state) return null;
        return new Promise(resolve => {
          const img=new Image();
          img.alt='';
          img.referrerPolicy='no-referrer';
          img.decoding='async';
          const finish=ok=>{
            clearTimeout(timer);
            img.onload=img.onerror=null;
            const base = defaultImageFor(front()) || front();
            if (ok && isUsableArtwork(img) && (!isUsableArtwork(base) ||
                artworkIdentity(img) !== artworkIdentity(base))) {
              applyScanOutline(img);resolve(img);
            } else resolve(null);
          };
          const timer=setTimeout(()=>finish(false),6500);
          img.onload=()=>finish(true);
          img.onerror=()=>finish(false);
          img.src=url;
        });
      }).catch(()=>null);
      state.artwork.set(option.key,request);
      // Allow manual taps to retry a failed scan without inventing a preview.
      request.then(img=>{if (!img && state.artwork.get(option.key)===request) state.artwork.delete(option.key);});
    }
    return state.artwork.get(option.key);
  }

  const artworkIdentity = img => (img?.currentSrc || img?.src || '')
    .replace(/(img\.cardcorpus\.com\/s1\/)\d+\//,'$1')
    .replace(/(tcgplayer-cdn\.tcgplayer\.com\/product\/\d+)_(?:200w|400w|in_1000x1000)\.jpg$/i,'$1.jpg')
    .replace(/(images\.pokemontcg\.io\/[^?#]+)_hires\.png$/i,'$1.png')
    .replace(/(assets\.tcgdex\.net\/[^?#]+)\/(?:low|high)\.(?:webp|png|jpg)$/i,'$1/front');
  async function nearestArtwork(state, from, direction, exclude, current) {
    for(let index=from+direction;index>=0&&index<state.options.length;index+=direction){
      const img=await decodedArtwork(state,state.options[index]);
      if(!current()) return null;
      if(isUsableArtwork(img) && !exclude.has(artworkIdentity(img))) return {img,index};
    }
    return null;
  }
  let peekGeneration=0, swipeGeneration=0, peekLayer;
  function removeArtworkPeeks() {
    ++peekGeneration;
    peekLayer?.parentElement?.classList.remove('variant-has-peek');
    peekLayer?.remove();
    peekLayer=null;
  }
  function refreshArtworkPeeks() {
    removeArtworkPeeks();
    if (!ctx || !panel || ctx.options.length<2 || ctx.options[selected]?.key!==paintedKey) return;
    const active=panel.querySelector('.variant-artwork-content img') || defaultImageFor(front()) || front();
    if(!isUsableArtwork(active))return;
    const state=ctx, from=selected, generation=peekGeneration;
    const current=()=>ctx===state && from===selected && generation===peekGeneration && !zoomCardMotion.closing;
    const exclude=new Set([artworkIdentity(active)]);
    for(const direction of [-1,1]){
      nearestArtwork(state,from,direction,exclude,current).then(result=>{
        if(!result || !current())return;
        if(!peekLayer){
          peekLayer=document.createElement('div');
          peekLayer.className='variant-artwork-peeks';
          peekLayer.setAttribute('aria-hidden','true');
          panel.parentElement.append(peekLayer);
          panel.parentElement.classList.add('variant-has-peek');
        }
        const face=result.img.cloneNode();
        face.alt='';
        face.className='';
        // Do not duplicate the live carousel image's ID or handlers.
        face.removeAttribute('id');
        face.removeAttribute('onerror');
        face.removeAttribute('onload');
        const preview=document.createElement('div');
        preview.className='variant-artwork-peek-face variant-artwork-content';
        preview.dataset.direction=direction>0?'next':'previous';
        preview.append(face);
        peekLayer.append(preview);
      });
    }
  }
  async function swipeArtwork(direction) {
    if(!ctx || !panel || zoomCarousel.animating)return;
    const state=ctx, from=selected, token=++swipeGeneration;
    const active=panel.querySelector('.variant-artwork-content img') || defaultImageFor(front()) || front();
    const current=()=>ctx===state && from===selected && token===swipeGeneration &&
      !zoomCardMotion.closing && !zoomCarousel.animating && modal.style.display==='flex';
    const target=await nearestArtwork(state,from,direction,new Set([artworkIdentity(active)]),current);
    if(target && current())choose(target.index);
  }
  view.addEventListener('load',event=>{
    if(event.target===front())refreshArtworkPeeks();
  },true);
  // Scroll only the variants list, never the parent viewer or page.
  function revealSelectedRow(){
    if(!ctx?.container)return;
    const container=ctx.container;
    const key=ctx.options[selected]?.key;
    const row=[...container.querySelectorAll('[data-printing-key]')].find(r=>r.dataset.printingKey===key);
    if(!row)return;
    const bounds=container.getBoundingClientRect(),rect=row.getBoundingClientRect();
    if(rect.top<bounds.top)container.scrollTop+=rect.top-bounds.top;
    else if(rect.bottom>bounds.bottom)container.scrollTop+=rect.bottom-bounds.bottom;
  }
  function choose(index) {
    if (!ctx || zoomCarousel.animating || index < 0 || index >= ctx.options.length) return;
    // Retry the selected row if its image was unavailable before publication.
    if (index === selected) {
      if (paintedKey !== ctx.options[index]?.key) paint(true);
      return;
    }
    ++swipeGeneration;
    stopZoomAutoplay();
    hideZoomCardMagnifier();
    selected = index;
    paint();
    revealSelectedRow();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      panel.animate([{opacity:.55}, {opacity:1}], {duration:155, easing:'ease-out'});
  }
  function syncArtworkNote(card) {
    const enabled = !!card;
    if (enabled && !artworkNote) {
      artworkNote = document.createElement('small');
      artworkNote.className = 'variant-artwork-note';
      artworkNote.setAttribute('role', 'status');
      document.getElementById('zoomVariantArea')?.prepend(artworkNote);
    }
    // Reserve the same space for all cards, even single-print cards.
    if (artworkNote) artworkNote.hidden = !enabled;
  }
  function rows(card, container, options, readOnly, preferredKey = null) {
    syncArtworkNote(card);
    const printings = options.filter(option => option.key !== 'other');
    const slot = front()?.closest('.tcg-carousel-card');
    if (!slot || !card?.id || !printings.length) { clear(); return; }
    const defaultKey = (printings.find(p => p.primary) || printings.find(p => p.key === 'standard') || printings[0]).key;
    const lastKey = ctx?.card.id === card.id && panel?.parentElement === slot ? ctx.options[selected]?.key : null;
    const existingKey = printings.some(p=>p.key===lastKey)?lastKey:null;
    if (!existingKey) clear();
    const signature=JSON.stringify(printings.map(p=>[p.key,p.printing]));
    const changed = ctx?.signature !== signature;
    if (!ctx || changed) ctx={card,options:printings,container,defaultKey,signature,artwork:new Map()};
    else Object.assign(ctx,{card,options:printings,container,defaultKey});
    selected = Math.max(0, printings.findIndex(p => p.key === (existingKey || (printings.some(p=>p.key===preferredKey)?preferredKey:defaultKey))));
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'variant-artwork-layer';
      panel.innerHTML = '<div class="variant-artwork-content"></div><span class="variant-artwork-label" aria-live="polite"></span>';
      slot.append(panel);
    }
    // Card details can arrive after the large view opens. Update the
    // gesture surface even when the same card already has a viewer panel.
    slot.classList.toggle('variant-artwork-eligible', printings.length > 1);
    if (printings.length > 1) container.querySelectorAll('[data-printing-key]').forEach(row => {
      const index = printings.findIndex(p => p.key === row.dataset.printingKey);
      if (index < 0) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.artworkPreview = printings[index].key;
      button.setAttribute('aria-label', 'Show artwork: ' + printings[index].label);
      const item = row.querySelector('.tcg-zoom-variant-option');
      if (!item) return;
      const label = item.querySelector('.tcg-variant-label');
      if (!label) return;
      button.className = item.className;
      button.dataset.variantKind = item.dataset.variantKind;
      button.append(label);
      if (readOnly) item.replaceWith(button);
      else {
        // Tapping a price/label previews; only the separate tick mutates ownership.
        item.classList.add('variant-artwork-ownership');
        const owned = item.getAttribute('aria-pressed') === 'true';
        const action = (owned ? 'Remove collected: ' : 'Mark collected: ') + printings[index].label;
        item.setAttribute('aria-label',action);
        item.title = action;
        item.before(button);
      }
      button.addEventListener('click', event => { event.stopPropagation(); choose(index); });
    });
    paint(changed);
  }
  const ownsTarget = el => !!(ctx?.options.length > 1 && panel?.parentElement?.contains(el) &&
    !el?.closest('button,a') && modal.style.display === 'flex');
  // Capture vertical gestures only on the central artwork. Leave horizontal
  // input to the existing carousel and never listen on the price list.
  view.addEventListener('touchstart', event => {
    gesture = null;
    ++swipeGeneration;
    if (event.touches.length !== 1 || !ownsTarget(event.target)) return;
    const t = event.touches[0];
    gesture = {id:t.identifier,x:t.clientX,y:t.clientY,axis:null};
  }, {capture:true,passive:true});
  const axis = (g, dx, dy) => {
    if (g.axis || Math.max(Math.abs(dx),Math.abs(dy)) < 10) return;
    if (Math.abs(dy) > Math.abs(dx)*1.2) g.axis = 'y';
    else if (Math.abs(dx) > Math.abs(dy)*1.15) g.axis = 'x';
  };
  view.addEventListener('touchmove', event => {
    if (!gesture || event.touches.length !== 1) { gesture = null; return; }
    const t = event.touches[0];
    if (t.identifier !== gesture.id) return;
    axis(gesture,t.clientX-gesture.x,t.clientY-gesture.y);
    if (gesture.axis !== 'y') return;
    zoomCarousel.pointer = null;
    if (event.cancelable) event.preventDefault();
  }, {capture:true,passive:false});
  view.addEventListener('touchend', event => {
    if (!gesture) return;
    const g = gesture; gesture = null;
    const t = Array.from(event.changedTouches).find(t => t.identifier === g.id);
    if (!t) return;
    const dy = t.clientY-g.y;
    axis(g,t.clientX-g.x,dy);
    if (g.axis !== 'y' || Math.abs(dy) < 36) return;
    if (event.cancelable) event.preventDefault();
    zoomCarousel.pointer = null;
    zoomCarousel.ignoreClickUntil = performance.now()+350;
    // An upward drag pulls the next artwork up from below the card.
    void swipeArtwork(dy < 0 ? 1 : -1);
  }, {capture:true,passive:false});
  view.addEventListener('touchcancel', () => {gesture = null;}, {capture:true,passive:true});
  view.addEventListener('keydown', event => {
    if (!ownsTarget(event.target) || !['ArrowUp','ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    void swipeArtwork(event.key === 'ArrowDown' ? 1 : -1);
  });
  window.zoomVariantArtwork = {
    clear, rows, ownsTarget, syncDefault, defaultSourceFor, revealSelectedRow,
    thumbnailFor: (card,option,options) => alternateArtworkUrl({card,options},option),
    selectedKeyFor: card => ctx?.card.id === card?.id ? ctx.options[selected]?.key : null,
    shareBlockedFor: card => !!(ctx && ctx.card.id === card?.id &&
      ctx.options[selected]?.key !== ctx.defaultKey && ctx.options[selected]?.key !== paintedKey),
    showingAlternate: () => !!(panel?.querySelector('.variant-artwork-content img') || defaultImageFor(front())),
    artworkForMagnifier: () => panel?.querySelector('.variant-artwork-content img') || defaultImageFor(front())
  };
})();

