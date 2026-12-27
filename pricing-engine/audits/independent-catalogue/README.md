# Independent card catalogue — candidate, not deployed
2026-12-27. The live migration is unchanged. This branch stores the independent replacement candidate and compatibility audit, not an app switch.

## Independent data and provenance
- CardCorpus English set and card lists, full records for reviewed variant/name cases, and CardCorpus-published provider ID crosswalks: https://www.cardcorpus.com/docs/sets and https://www.cardcorpus.com/docs/reference . Adapted data CC BY 4.0; no image bytes are included.
- TCGdex English card database: https://github.com/tcgdex/cards-database and live card detail for four exceptional promo references.
- Existing app collection IDs were used strictly as migration keys. The incumbent catalogue was read only for identity comparison and ownership-key tests; the candidate's descriptive data and artwork references were retrieved independently from CardCorpus/TCGdex.
- Candidate JSON SHA256: aa96d0391b1d05a3b5de436c60070e665da44d88b827c25437dea41f9e110baa. TCGdex source tar SHA256: 12490e15687a13add5288005f87a6644dd0659876f9a82bafaa56abfd5f710d8. CardCorpus English cards SHA256: f4f40bd4fca46f6c4f4a1187576473240e83022bf598a5b65151dda7c9f55d53.
- No paid API. No retired-provider image URL or retired-provider dataset URL in candidate JSON.

## Results
20,776 distinct existing IDs / 177 groups: 20,734 exact independently matched CardCorpus number/name records, 38 differences reconciled against full CardCorpus records plus TCGdex crosswalk; 20,772 CardCorpus-derived records in total. Four exceptional references use independent TCGdex card details: BW77/BW78 artwork-only and DP54/DP55 non-English review. All four independent TCGdex image URLs downloaded and decoded (600×825). The latter two are mapped by CardCorpus to French only; do not treat a translated name as proof of English physical release.

Of the 38, most were energy abbreviations, Professor/Boss subtitles, Team Flare wording or Birthday Pikachu names; five retained independently confirmed corrected identities: Black Bolt Antique Cover Fossil #080 (old record incorrectly #60), Aquapolis Golduck #50a, Drowzee #74a, Mr. Mime #95a, Porygon #103a. All existing IDs preserved. Subset display names intentionally remain distinct, notably both Classic Collections.

The candidate has 20,776 independent image *references*, not proof every exact printing image matches the app's chosen base finish. Existing reviewed artwork priorities must remain authoritative. No blanket reassignment of actual images to variants.

## Ownership compatibility
Actual app getCardFingerprint()/getCardOwnershipKeys() replay using both record populations: 5,697 potential fingerprint changes, 5,695 records with a previous alias not present in the candidate. 5,691 unique, collision-free previous app key aliases identified (ownership-aliases.json). Four cases involving two already-ambiguous legacy keys remain deliberately unassigned (ownership-collisions.json): punctuation-only Unown !/? and Black Bolt #60/#80. Existing exact IDs continue to distinguish the cards. These are possible keys, NOT user account or collection data. Do not migrate/delete ambiguous keys. Test synthetic existing ticks before any live cutover.

## Outstanding production gates
1. Preserve the existing stable set/display mappings, ownership keys and exact printing identities in the live runtime; add and verify collision-free aliases without reassigning ambiguous old ticks.
2. Replace archive consumer and archive build workflow, then remove original-provider source references from automated printed-name/artist and rarity-classification inputs. Existing independent price mappings must remain authoritative. Verify all priced and unpriced card/version keys, quantity and collection values in a full runtime regression against the current production feed.
3. Remove the old image host from all runtime registries and generated fallback URLs (41,074 literal references found in incumbent index, including 39,564 registered-front URLs). Reuse exact reviewed artwork and original-print candidate images; check all relevant routes and do not present wrong variants as dedicated scans. Audit set logos, gallery rows and cold starts.
4. Existing archive build and independent-name builder still have upstream dataset download paths; legacy art proofs and fallback reference tables require replacement rather than deleting evidence indiscriminately.
5. No production deployment before Jaan approves the fully tested branch.

Files: candidate.json.gz is the independently generated candidate, exception-review.json records the 42 comparison exceptions, ownership-aliases.json and ownership-collisions.json record synthetic key comparison. The candidate is NOT yet an app catalogue consumed by production.
