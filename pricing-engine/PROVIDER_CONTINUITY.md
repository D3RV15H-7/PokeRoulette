# Pokémon TCG API continuity rehearsal (27 December 2026)

The upstream Pokémon TCG API is due to retire on 1 March 2027 ([maintainer notice](https://github.com/PokemonTCG/pokemon-tcg-data/blob/master/README.md#this-project-is-being-deprecated)). This experimental branch replaces the five retired-API paths with the existing live TCGdex integration plus a static, immutable historical compatibility catalogue. It does **not** deploy production or require a paid API.

## Data and integrity

- Historical catalogue: 177 source sets, 20,776 source card IDs, revision `90f27d0e14cefe48ccb2b8922a7a356b2fcf0072` of PokemonTCG/pokemon-tcg-data. These are provider records, not the collectible printing total. The generated JSON keeps identity, card number, rarity, type, artist and image references only; no downloaded image files or archived quotes.
- First deployment builds the checksum-validated asset from the pinned archive. Later daily runs reuse that same validated asset from the previous deployment. TCGdex continues supplying live/new card checklists and details. Shared Cardmarket/TCGplayer pricing and collection storage remain unchanged.
- All five former API call sites (Sets, cards in a set, Dex/Wheel checklist, artwork metadata retry, printed-type search) now use the static compatibility source. Exact set/number/name matching preserves old IDs. The merged EX Unseen Forces Unown subset uses the existing `exu` IDs, including encoded `%3F` for Unown ?, with no duplicate subset in Sets.

## Local test results

Cold Chromium profiles at 320×740, 393×852 and 820×390, with the retired hostname explicitly blocked, replayed the historical public card catalogue and real TCGdex search/checklist responses captured on 27 December. Card detail enrichment used the existing published source metadata fixture. No signed-in account was used.

- 582 sampled Dex/Wheel card identities across six Pokémon (Mew 63, Charizard 113, Pikachu 222, Unown 125, Spiritomb 25, Mimikyu 34) matched the dual-source historical/TCGdex reference exactly. All six list caches complete and reopen; no requests to the retired API or JavaScript page errors. Pre-existing cross-provider duplicate identity aliases in Dex remain deliberately unchanged, pending separate ownership-aware review. Exact Futsal metadata resolves the pre-existing Pikachu partial-cache case.
- Base Set, EX Unseen Forces, Dragon Frontiers, Ancient Origins, Pitch Black, Delta Reign and Trick or Trade 2024 loaded through the normal Sets path. Existing shared market prices applied, temporary synthetic checked/unchecked states round-tripped, and all 252 Unseen Forces printings priced, including Unown ?. Dragon Frontiers' existing two Gold Star quote gaps remain unavailable rather than inventing prices.
- Entire shared-price runtime audit (same captured snapshot as the December audit): 36,381 displayed printings, 36,229 priced, 152 gaps, zero runtime audit errors. This is a pricing/rendering regression with existing source metadata, not evidence every future provider response will match.
- Printed-type search: historical Fire index contained 1,596 records; exact Base Set Charizard #4 was found; an intentionally wrong name at the same number was rejected by artwork metadata retry.
- Separate image-host availability is not established by the API shutdown notice. Existing exact scan sources remain, including the legacy image CDN as a fallback; further image-host-only parity checks are required before production approval.

## Release gate

The branch's dedicated workflow builds the pinned archive and runs tests without Pages deployment. Do not merge until the branch workflow passes, current/new releases and a phone-size visual smoke test are satisfactory, and the owner approves the change. No paid provider or production data migration is required for this test.
