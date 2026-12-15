# Tracking
- [x] V1003 branch audit (main a42dd7dd6a393520091cf49bf8f575504e3bc364).
- [ ] V1004 reconcile Motion, vision, photo integrity: combined preview regression passed; production pending.
- [ ] V1005–V1008 foundation, navigation, motion, responsive design: targeted responsive/adaptive candidate; prior local design package not fully ported.
- [ ] V1009–V1016 showroom, aisles, inspector, cashier, scanner, bundles and integration.
- [ ] V1017–V1024 stockroom, receipt, review, suppliers, comparison, pricing, photo lab, verification.
- [ ] V1025–V1030 Owner, Admin, Smart, GCash, sales, team, profile, login.
- [ ] V1031–V1038 recognition, photo repair, duplicate prevention, replenishment, expiry, suppliers, profit, bundles. V1003 live synthetic U2Netp, PP-OCRv4, LaMa and geometry tests passed; catalog-wide repair and production enablement still pending.
- [ ] V1039–V1044 offline assets, timeline, handover and customer display previews verified on prior candidate; payment evidence and consolidated diagnostic candidate prepared; V1004 device-local aggregate handover and separate same-device customer screen implemented; V1004 build/interaction acceptance passed; cross-device shared handover not implemented.
- [ ] V1045–V1048 responsive, accessibility, performance and full regression; 24 local isolated viewport/theme checks and 84 actual shell combinations passed on prior preview; V1004 regression passed; V1005 expanded renderer and actionable photo-review tests pending.
- [ ] V1049 authenticated/physical-device acceptance.
- [ ] V1050 production release.

## V1020 continuation (December 15)
Farhan shelved Workrooms and selected production V1020 as the base. Resume AURA milestones on this branch without substituting Workrooms or changing the backend, database, installed-app identity or photo locks. The initial GCash refinement separates the existing claim result from the payment-evidence finding. It changes neither the existing claim guard nor its RPC. Retain the V1020 release identity on development checkouts and allocate a new, consistent version only for a tested release candidate.

GCash candidate browser acceptance: 24 synthetic combinations (320px and 1280px, light and dark, six outcomes). The real receipt form and modal distinguish claim state from incoming-funds verification, keep the existing manual option where allowed, remove the ornamental result banner, fit the viewport without horizontal overflow, close on Escape, and issue no claim commit in the fixture. Run `NODE_PATH=/tmp/bakery-browser/node_modules node scripts/browser-gcash-result-v1050.cjs` after generating `public/`. This is not a real payment test or release.

Full candidate build passed with `npm_config_cache=/tmp/buddy-v1050-npm npm run build`. Its existing Chromium suite reported 126 cross-module viewport/theme combinations. This is independent of the 24 focused GCash combinations and does not establish physical-device or authenticated production acceptance.

### Supplier receiving confirmation
The existing confirmation says quantities and costs will be posted but does not identify the receipt or show the quantities and costs being approved. Build a review from the selected draft's visible stored lines, show supplier, invoice, line count, sellable units and total, and bind the existing post RPC to that reviewed ID. Refuse offline, busy, empty or incomplete loaded drafts. Preserve Owner authorization, duplicate-invoice warning, the existing RPC and stock rules. Verify cancellation, wrong draft/role, unrelated lines, malformed totals and a successful synthetic request without any live receipts.

### Stockroom adjustment form
Replace the two separate native prompts for signed changes with one accessible form, showing the exact product, last loaded stock, signed quantity and reason together. Accept non-zero decimal whole units within the existing PostgreSQL integer bound; do not parse exponent or hex input. Preserve the existing Owner-only adjustment RPC and server balance checks. An unconfirmed save must not be silently retried. Test cancel, sign/validation, keyboard behavior, same product binding, mobile overflow and no duplicate submission with synthetic inventory only.

### Supplier comparison evidence
For a product, compare its latest dated posted receipt with the earlier dated receipt from the same supplier, not a different vendor. Use posting time to order same-day receipts if there is evidence; label same-day order as unverified when timing cannot distinguish the latest. Show the date of the all-history low so an old price is not mistaken for a current quote. Preserve receipt navigation, variant grouping and unit-cost calculations; no purchases or price updates.

### Reported-photo preview cache guard
Previously, a cached transparent reported-photo preview could be shown after an alpha/shape check without the source comparison required for fresh previews, potentially allowing a white-fringe or damaged derivative to bypass review. Reuse only after comparing against the retained original for the same account/product/source/revision and re-evaluating locks and product identity. If the original is unavailable, defer offline; when online re-use the existing verified source retrieval. No live photos, locks, or server policy changes. Test stale/no-original, damaged candidate, new lock during async work and clean cache reuse.

### Sales transaction detail review
The transaction detail overlay lacks focus trapping, Escape dismissal and focus return; it can also display a fabricated zero for missing amount data. Use the existing native dialog, retain existing financial formulas and refund controls, show unknown values as not recorded, and clarify when loaded data has no item lines. No new permissions or mutations. Validate keyboard behavior, phone and desktop fit, exact line/receipt context and unchanged refund behavior using synthetic sales only.

### Verified Nam Nam multipack barcode conflict
The Ever Supermarket promotion list and Sta. Lucia Grocers product listing independently describe public barcode 4807770273247 as twelve 8 g sachets. Keep the existing catalog row and photo unchanged until the Owner can confirm the physical selling unit. Add the public barcode to the existing multipack guard so a mismatched piece cannot be added by scanning in the preview; an exactly approved 12 × 8 g pack can still scan. No prices, inventory, stored barcode or photo changes. Do not guess the single-sachet barcode.

### Staff estimate submission consistency
Choose either durable local save or server submission once per click. A connection change must not switch from a captured local photo into a server insert without it. Check the originating account before and after awaits so a stale estimate form cannot submit or flash confirmation after sign-out or switching accounts. Known outer-pack codes require an Owner-approved pack rather than a Staff single-piece estimate. Keep the existing pending record, upload originals and explicit completion handling; no authentication, moderation or schema changes.

### Older offline estimate drafts
A proposal queued by an older installed app must not bypass the confirmed multipack guard when connectivity returns. Preserve blocked drafts locally, identify the number held for barcode review in Offline readiness, and allow unaffected estimates to sync. Check for an already-accepted server record using the existing account and request ID before holding or resending a draft. No catalog or inventory writes, database changes, or automatic deletion of unsubmitted drafts.

### Correct an estimate held on this device
Allow the signed-in account to review its own held estimate from Offline readiness and replace the outer code with a verified individual-item code. Explicitly allow leaving it blank for Owner review without guessing a new barcode. Preserve original draft ID, photo, price, name and pack size, use the same per-account queue lock as synchronization, and never change the approved catalog. Keep the draft local until the next successful authorized sync, test exact account and held-record boundaries, invalid/same-package rejection and photo preservation.

### Offline optional preparation budget
Some older-worker browser fixtures took longer than 35 seconds to hand over after install. Optional cache warming currently holds a worker event across many serial CDN requests. Bound each optional warming run, keep progress in the existing caches, and don't mark the optional cache ready when a required public download failed or the budget expired. Keep required shell activation, stored photos and account data unchanged. This improves future workers; it cannot shorten background fetches already running inside V1020.
