# Independent catalogue runtime rehearsal, 27 Dec 2026
The current app HTML was replayed in isolated phone-size browser sessions using the published price snapshot and TCGdex source set fixtures. One session used the existing archive; the other used the independent candidate through the same catalogue adapter (source validation adjusted, exact TCGdex detail IDs retained, Unown question-mark normalised before splitting; no production change). Both loaded 20,776 records, 177 groups, 21,635 price-source records, zero uncaught page errors.

| Set | Old raw merge rows | Candidate raw merge rows |
|---|---:|---:|
| Base | 102 | 102 |
| Aquapolis | 199 | 186 |
| EX Unseen Forces main | 117 | 117 |
| Unown subset | 28 | 28 |
| Holon Phantoms | 111 | 111 |
| Ancient Origins | 101 | 101 |
| BW Promos | 103 | 101 |
| DP Promos | 56 | 56 |
| Lost Origin | 217 | 217 |
| Black Bolt | 173 | 172 |
| 30th Classic | 30 | 30 |

These are raw merge counts, NOT the final app's collectible variant counts. Candidate removes duplicate raw provider aliases in Aquapolis (four A and nine zero-padded H numbers) and BW004/BW005; corrects Black Bolt #080. Need verify final display and exact ownership aliases for these cases before any deployment, no tick deletion. The four uncollectible / non-English review records are still present in source inventory with flags; no classification or eligibility change has been deployed. Unown ? must be normalised before splitting; independent raw TCGdex spells it %3F.

Remaining: integrated loader and independent source build scripts, all actual ownership and price version comparisons, full artwork host independence and proof/rarity reconciliation. Do not enable workflow publishing until branch has passed these gates and owner approves.
