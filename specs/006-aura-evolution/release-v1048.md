# V1048 release candidate: V1020 continuation

V1048 keeps the existing layout and workflows. It is a Vercel-protected preview, not production. The live link and its original restore bookmark remain the production reference. Use synthetic data only for any test that could write. The preview shares normal backend contracts; do not submit real sales, GCash claims, receiving, or stock changes in it. No database migration or account changes are in scope.

## Release gates

| Gate | Evidence required before promotion |
|---|---|
| Core workflow regression | Exact candidate full build, real Chromium fixture of both roles and their scoped controls, synthetic checkout, Staff estimates, Owner receiving/inventory, sales and catalog evidence, and separate GCash state matrix showing no claim commit. |
| Upgrade and recovery | Starting from V1020 in the same browser origin, validate the original bookmark and saved fixture, explicit Restore app, matching controlling worker before redirect, offline recovery page, and approved photos. Never delete browser data. |
| Physical and isolated acceptance | On an iPhone, verify camera permission, keyboard visibility, dark/light and standalone reopen. On Windows and tablet, verify the scanner sends one item for one scan, cart keyboard focus, and rollback/update with open work. Verify authenticated Owner/Staff journeys on an isolated environment; do not exercise write flows on production. These are not covered by viewport emulation. |
| Catalog integrity | Track photo review separately from feature tests. Resolve exact SKU, source, lock and revision before approving a replacement. The known Coke Zero and Nam Nam package conflicts need physical-label evidence. Keep approved originals and avoid claiming the entire catalog is verified. |
| Rollout | Obtain a separate production decision after acceptance. Confirm the existing Vercel alias, exact version and original bookmark without clearing storage. If the hosted promotion is unavailable or the verification disagrees, leave the live app as is. |
