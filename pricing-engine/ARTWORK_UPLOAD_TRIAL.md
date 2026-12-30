# Owner-only artwork upload trial

The Catalogue Health page offers **Add Artwork** for confirmed reverse or
alternate artwork gaps with an exact variant key, only when the same existing
Firebase user is explicitly permitted. The photo is normalized to 630 × 880
without clipping, distortion, or manual cropping. The preview is confirmed by
the owner and re-encoded before publishing. Only the normalized image (not the
original file or its metadata) is staged. No base/default or preview artwork
can be uploaded during this one-image trial.

## One-time activation, before any real upload

Do not activate until the current security rules have been reviewed. Preserve
the existing collection rules and ensure no other broad rule grants access to
`artworkUploadTrial`. Firebase rules are OR-combined, so a permissive wildcard
would be unsafe.

1. In the Firebase project `poke-roulette-app`, use Authentication → Users to
   identify the owner's actual account UID. Create a separate **Email/Password**
   Firebase Auth account for the automated importer; give it a unique strong
   password, and record its distinct UID. Do not use the owner's password or
   a Firebase Admin service-account key.
2. In Firestore Rules, merge the match block in
   `ARTWORK_TRIAL_RULES.txt` into the existing database match, changing the
   two UID placeholders. Do not replace or weaken other collection rules.
   Use Rules Playground/emulator to verify: only the owner can create the
   single submission; only the importer can update its restricted status
   fields; other accounts and anonymous users cannot read or write this path;
   importer cannot read the owner's collection.
3. In Firestore Data, create collection `artworkUploadTrial`, document
   `config`, with numeric `schemaVersion: 1`, boolean `enabled: true`,
   and string `ownerUid: <owner UID>`. This is an administrative operation,
   not a client-writable document. Do not create a submission manually.
4. In GitHub repository Settings → Secrets and variables → Actions, create
   repository secrets `ARTWORK_OWNER_UID`, `ARTWORK_IMPORTER_UID`,
   `ARTWORK_IMPORTER_EMAIL`, and `ARTWORK_IMPORTER_PASSWORD`. Enter these
   directly in the secure settings UI; never paste them in chat or code.
   Create repository variable `ARTWORK_TRIAL_ENABLED=true` only once rules
   are verified. No credentials are included in the published app.
5. After the updated catalogue-health report has deployed, use the existing
   PokéRoulette Profile sign-in and open Catalogue Health. Only the authorised
   owner will see the trial banner and Add Artwork buttons. Select one
   confirmed missing reverse/alternate artwork, choose the image, inspect
   the automatic fit, confirm exact printing/republication permission,
   and tap Save Artwork. The dashboard displays its queued status.
6. Github's isolated hourly importer checks the current published health
   report, exact card/variant key, approved owner, checksum, dimensions,
   image type and existing manifest. It re-encodes to WebP, writes only one
   image and one manifest entry, and fast-forward commits. It requests the
   existing daily Pages publication; if immediate dispatch is unavailable,
   the following daily publication includes the image. A rejected upload
   cannot replace another image. A successful trial is deliberately capped
   at one submission.

## Security and recovery

The importer signs in as its own restricted Firebase Auth user via the public
web API key. Firestore Rules limit it to the trial document, not the user's
collection. GitHub Actions secrets are server-only; the browser never gets
a repo token. Uploaded images are explicit public-publication submissions,
not private personal collection photos. The exact user identity and original
file name are not embedded in the published manifest. The importer checks
the latest report to prevent stale or mismatching uploads and never overwrites
an existing manifest entry. The repository workflow can be disabled by
setting `ARTWORK_TRIAL_ENABLED=false` and the Firebase config's enabled flag
to false; revoke importer credentials if no longer needed.

The UI is fail-closed until real configuration is present and the signed-in
account matches. Tests use synthetic data and mock Firebase: they do not
establish live Firestore rule permissions. Verify the rules with the actual
accounts before setting the enabling flag.
