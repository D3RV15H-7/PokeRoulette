# Independent source rehearsal – branch only

The existing live app remains unchanged until the owner explicitly approves deployment.

## Rarity
* Built 2,911 exact independent legacy classification references from CardCorpus English set records, 38 official Pokémon set checklists, and exact TCGplayer numbered product listings when a checklist was unavailable or image-only. No old data archive is read by the replacement builder. Regenerating the reference from the same independent source files produced a byte-identical file.
* Published test index contains 23,919 metadata identities, 1,712 refined legacy classifications across 92 groups, and all 985 previously reviewed printed-symbol proofs re-linked to the same English print's independent scan. One character-specific title (Rebel Clash Boss's Orders #200) was confirmed against CardCorpus's Giovanni subject metadata.
* Dragon Vault: all 21 individual independent scans were decoded and their collector-number corners inspected. None prints a rarity symbol; the expansion logo is not a rarity mark. All 21 now remain unmarked.
* Thirteen Sword & Shield alternate-art Secret Rares (Chilling Reign, Evolving Skies, Fusion Strike) are no longer mislabeled Rainbow Rare. CardCorpus explicitly identifies the Secret Rare category, and the exact English TCGplayer products distinguish Alternate Art Secret from the numerically adjacent rainbow printing. The regular cards' labels and printed silver-star styling remain separate. The official Platinum Arceus checklist identifies AR1–AR9 as Rare, not an additional Holo Rare classification merely because they are foil; existing Rotom and Arceus Rare classifications are retained.
* Independent official checklists confirm Magnezone #36 Forbidden Light and Meloetta EX RC11 Legendary Treasures classifications. Existing reviewed Double Crisis full-art Ultra Rares retain their prior labels.
* 605 JS and 9 Python local regression tests passed, including source attribution, exact identity, legacy labels and published proof path checks.

## Price parity and proof links
* With identical earlier TCGdex metadata, current published price feed and actual runtime, comparison against the previous app: 36,229 → 36,227 priced printing rows, exactly the two French-only DP promos; 152 unchanged N/A keys; no other previously priced printing lost. With freshly refreshed TCGdex metadata, same-feed comparison against the previous app: 36,225 → 36,223 priced printing rows (same two French-only promos); 208 unchanged N/A keys. The difference in gap count between these two tests reflects changed independent upstream metadata, not the artwork or catalogue migration. No processing errors.
* The 20 historical proof URLs in the published price snapshot were reconciled against exact independently sourced CardCorpus marketplace IDs. Milotic Supreme Victors #70's stale proof ID 882910 was replaced with the actual displayed and independently verified quote product 278761. No quote value, currency or printing row was modified. An unmatched old quote (including a stale bootstrap quote for the other Milotic product) now blocks publishing rather than acquiring a fabricated proof.
* Production publish now gates the fully built bundle against any retired API/image URLs, archived catalogue artifact or old repository references; independent source credits are up to date. Historical migration reports and backward-compatible internal collection IDs are kept in the repository only; they are not dependencies on that former service.

## Remaining verification
The test branch must pass its production-equivalent CI and final phone-size viewer tests before approval is requested. The owner need not recheck thousands of cards. No production deployment has been initiated.
