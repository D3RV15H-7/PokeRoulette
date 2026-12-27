# Independent card catalogue and provider continuity

The branch replaces the retired API, its original saved data catalogue, image routes, and metadata-build dependencies. Historical migration reports are retained for audit only, not used to build the app.

## Current sources
- CardCorpus English records (CC BY 4.0) and TCGdex independently supply the historical and live card catalogue. The build prepares a pinned, checksum-validated independent compatibility asset with 20,776 stable source IDs across 177 groups. The IDs and collision-free ownership aliases preserve collection continuity, not descriptive data from a retired provider.
- TCGdex and CardCorpus supply independently numbered cards, illustrator metadata and artwork. Curated local and TCGplayer printing scans remain authoritative where they represent the exact version. Missing exact alternate images remain unavailable rather than borrowing a different print.
- Official Pokémon checklists, independently matched CardCorpus records, and exact numbered marketplace references supply rarity refinements.
- Cardmarket/TCGplayer quotes retain their existing weekly priority and exact printing identity rules. Old cached price proof links must reconcile with the independent marketplace record or publication is blocked.
- PokéAPI is unrelated to this migration and continues to provide Pokémon data/sprites for the wheel and battle feature.

## Rehearsal and publication
The branch's provider continuity workflow builds the independent catalogue, printed references and rarity index; runs the regression suite; prepares the publishable site against the current public price snapshot; and rejects obsolete provider links in published runtime files. It does not deploy the live app. The production daily workflow runs the same publication gate after generating prices and copying the assets.

Review [runtime and collection continuity](audits/independent-catalogue/runtime-integration.md), [metadata source validation](audits/independent-catalogue/metadata-source-integration.md), [artwork checks](audits/independent-catalogue/artwork-source-integration.md), and [final evidence and price parity](audits/independent-catalogue/final-source-rehearsal.md). Collection fixtures are synthetic; no personal collection was read or modified.

Deploy only after the isolated branch tests and phone-size viewer checks have passed and the owner approves. Preserve the live site until that approval.
