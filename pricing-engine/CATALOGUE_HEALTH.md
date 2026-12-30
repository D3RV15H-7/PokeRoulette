# Catalogue health
The existing Daily PokeRoulette prices workflow generates a separate read-only
health report after preparing the published app. It runs on the daily schedule,
manual workflow runs, first deployment, and commits with "catalogue health" in
the message. Ordinary UI pushes carry forward the last report without repeatedly
requesting all artwork metadata. A failed audit publishes an explicit failed
status while keeping the most recent available results; the price deployment
continues.

The dashboard at `catalogue-health.html` is reachable through **Info → Prices &
Card Data → Catalogue Health**. Reports contain public catalogue data only;
no collections, sign-in details, or account information. `catalogue-health-v1.json`
holds summary, filters, review candidates, and per-set counts.
`catalogue-health-state-v1.json` holds comparison rows (public catalogue only).
The audit uses the same runtime variant, price, collection identity, and rarity
functions as the prepared app, combining the price snapshot, independent
catalogue and built-in checklists; it is not a claim to have searched every
possible English printing on the internet. The separate ongoing release checks
are still necessary.

Artwork counts are routes, not visual verification of every individual image.
The existing CardCorpus English catalogue metadata is checked with bounded
concurrency, and up to 80 configured image links are sampled each scheduled
run. Missing or unavailable metadata is distinguished from a missing configured
scan. Price changes, unmatched source quotes, potential duplicates, and unknown
rarities require review, not automatic changes to ownership or catalogue rows.

Run from the root after preparing the Pages site:
`python pricing-engine/scripts/catalogue-health.py --site _app/_site --metadata _app/data/source-card-metadata-v1.json`.
Use `--offline` for a local fixture (reports art metadata as unresolved).
`--chromium` may point to a local Chromium. Install Playwright and Chromium
using the workflow commands. Python summary tests live in the existing
pricing-engine tests directory.
