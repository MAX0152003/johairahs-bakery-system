# Project LIVING STORE — release ledger

V871–V878 are incremental releases, not a declaration of V900 completion.

- V871: mobile shared-photo transition; account-scoped unpaid session cart queue; owner-only price and daily closing previews.
- V872: adaptive Rush presentation after rapid product additions, manual override; discard unpaid held carts; independent price preview; owner-only daily sales/refund replay.
- V873: matched receipt delivery preview, historical product pair suggestions, price discount scenario, manual GCash settlement comparison and two additional command answers.
- V874: adjustable two-to-six-item bundle previews, default three-item layout, confirmation before shrinking and unchanged-photo reuse.
- V875: authenticated-account tab-only unpaid cart recovery, storage failure fallback, explicit logout warning, and queue control refresh. Cross-browser stabilization remains pending.
- V876: live receipt terminal stages, stale-result reset, explicit pending/hold/matched labels and reduced-motion receipt feed.
- V877: live cashier readout, actual accepted-product feedback, contained conveyor and bounded cart exit; no new transaction logic.
- V878: genuine photo inspection with visible zoom/reset, bounded pan, keyboard arrows, touch pinch and contained image layout.
- V879 candidate: accessible receiving-box disclosure (up to 24 matched products), contained responsive opening animation, and cart increment routed through existing validated add flow. CI and browser verification pending.
- V880 candidate: account-isolated in-memory basket preview keep/restore, owner inventory restock evidence, downloadable closing review and cost-based discount ceiling. Build and real-device verification required.
- Remaining: persistent multi-cart across browser lifecycle, approved bundle workflow and full receiving choreography. Closing export is not a posted ledger.
- V881 candidate: recover saved bundle preview after same-tab refresh, label search/category selection with exact print count, expiry filters and paging of loaded lots. V882 candidate: device-persistent unpaid carts with cross-tab atomic hold/take/discard when Web Locks and local storage are available, with legacy tab queue fallback. Actual device verification required. V883–V885 candidate batch: V883 all matched receiving products in scrollable box with unit costs; V884 posted-only supplier comparison grouped by receipt with validated quantity/cost and source links; V885 restock plan with supplier receipt evidence and download. Real-device validation still required.
- V886–V890 candidate batch: date-isolated closing adjustments, read-only retained GCash evidence by Philippine date, replay filters, recorded-cost margin scenario choices, and owner checklist/notes in closing export. Per preview-only scope, formal posted closing and automatic retail-sale reconciliation are not implemented; no checkout reference linkage exists. Browser verification outstanding.
- V891–V895 candidate: measured render adaptive throttling, opt-in scanner audio, scoped haptic preference, manual lightweight presentation, and read-only command center stock coverage/draft receipt/readiness answers. No business-state changes.
- V896–V900 release candidate: label association and first-focus skip link; account-bound scanner teardown and owner-only posted receipt navigation; replay rendering deduplication and closing-review reset on changed inputs; source syntax, cache manifest and browser build gate; consolidated build 900. Chromium gate runs synthetic fixtures at five viewport sizes using actual renderers and modules, without accessing production records. Independent Firefox/WebKit, physical-device and authenticated end-to-end acceptance remain required; do not represent these as passed without evidence.

No database migrations. Held carts use device storage with Web Locks when available, otherwise legacy tab storage; sign-out clears the account queue and they never reserve stock. Closing previews do not prove payment receipt. Do not mark V900 complete until every phase is verified.
