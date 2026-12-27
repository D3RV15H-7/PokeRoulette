# Reviewed artwork fallbacks — 27 December 2026

**Test branch only. No production deployment.** Follow-up to the [initial image-host rehearsal](artwork-host-continuity-2026-12-27.md). The API retirement has been announced; retirement of its separate image host has not been confirmed.

## Result

All 403 current catalogue source records identified as legacy-image-host-only in that earlier reconstruction have an independent, decoded CardCorpus front reference. The original 337 exact matches have been integrated. The remaining 66 were individually reviewed, all 66 decoded, and all 66 front images visually inspected. The six earlier TCGdex candidates are now covered by CardCorpus's individually numbered, independently checked printings rather than an uncertain generic render.

The follow-up [per-record CSV](artwork-host-fallback-review-2026-12-27.csv) records the physical reference for every row. The 66 review results cover:

- Winner-stamped Best of Game Rocket's Mewtwo and Rocket's Hitmonchan (not jumbo or an invented unstamped printing); compare the [Best of Game checklist](https://bulbapedia.bulbagarden.net/wiki/Best_of_Game_(TCG)).
- BW004/BW005 Tinsel Holo, older HGSS Cracked Ice and Pixel Cosmos promos, and four ordinary non-Staff prerelease promos.
- Numbered Yellow A alternates, including the actual League/Cup/Regional stamps and UK product Cosmos prints. See the [Yellow A checklist](https://bulbapedia.bulbagarden.net/wiki/Yellow_A_Alternate_cards_(TCG)). Charmander 18a uses its Sidekick Collection Cosmos print, not the General Mills sequin variant.
- Full Art Hala #143, six Premium Trainer's XY Collection full-art cards, and the unique Sword & Shield promos. The three Illustration Contest 2022 cards visibly carry the artwork contest imprint despite the source's variant not recording it as a separate stamp; see [Bulbasaur SWSH303](https://bulbapedia.bulbagarden.net/wiki/Bulbasaur_(SWSH_Promo_303)) for the UK distribution.

Some historic source/price labels are generic (for example, Holo for Tinsel Holo, or Standard for a numbered Full Art print). The mapping identifies the actual existing base slot, not a new collectible variant. Labels, prices, counts and collection keys remain unchanged. The references use the existing CardCorpus image provider and do not embed or redistribute the image files.

## Implementation

The independent base-artwork adapter validates original source ID, exact English name, collector number (including suffixes and known zero-padding aliases), allowed set identity, and reviewed primary printing signature. Explicitly known merged parent IDs are permitted only with the correct original card ID. With incomplete cold-cache finish data, an exact archived original base image path can establish the already-reviewed numbered base slot; a named or contradictory printing cannot use that shortcut. Existing verified independent artwork retains priority. If all old candidates are legacy-host-only, the independent reference goes first. Both thumbnail and enlarged base views use the same reference. No alternate scan is substituted for a base, and no new alternate is advertised. The McDonald's 2022/2023 full-size logo paths also have a last-resort local collector-supplied set-symbol fallback; these marks are not represented as newly recovered full logos.

## Verification

- All 403 independent image URLs fetched and decoded again (397 distinct image hashes).
- App runtime, current captured pricing/metadata: 403/403 exact fallback routes match.
- Pinned archival metadata, before pricing loads: 403/403 exact fallback routes match.
- Native app image loader, old API and image host deliberately blocked, authenticated account not used. Actual independently fetched image bytes replayed; 806/806 thumbnail/large loads at each of 320×740, 393×852 and 820×390; additionally 806/806 from cold archival cards at 393×852. Both local logo fallbacks decoded in each case. Zero page exceptions. This is a controlled loader rehearsal, not an assertion that every external URL across the entire app is always online.
- 595 JavaScript and nine Python regression tests passed locally (604 total), including six new checks for the exact lookup, archival alias handling, wrong identity/finish/stamp/language rejection and source priority.
- Complete pricing snapshot regression: 36,229 priced and 152 N/A, 36,381 printing rows; identical priced source-ID multiset and missing card/version keys to the pre-change baseline; zero runtime errors.

This closes all 66 open rows and the 403 current-record artwork recovery task. It does not establish that every source in the entire historical archive or every original variant scan is independently available, or that the existing independent providers will never change. The earlier historical-only result included additional aliases/records outside this current snapshot. Existing unavailable-artwork handling remains for printings without a dedicated scan. Production remains unchanged pending owner approval.
