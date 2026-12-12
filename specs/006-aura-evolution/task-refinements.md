# Task-focused preview refinement
Scope: simplify signed-out entry, retain a fixed browse stage, make focused product facts more legible, anchor the cashier total to the cart, and give receipt evidence precedence over decoration. Use original design, store fixtures and unchanged routes/permissions. Do not touch checkout, photo, or GCash claim logic. Unknown stock must never display as zero.
Verification: run full build and existing viewport/browser regressions; add focused presentation assertions. Production and physical-device sign-off are separate.

Operations follow-up: allow one exact-cart action per deliberate keyboard Enter, with an IME/held-key guard and selection for the next barcode. Do not run catalog enrichment during checkout. Give the tablet stock ledger a local keyboard-focusable scroll region while allowing phone rows to wrap. No sale or stock writes in browser fixtures.

Photo follow-up: Product Review presents loaded photo evidence directly to the Owner, not behind a provider check. Report the selected primary image or gallery evidence (not a stale record URL or a manually selected alternate), explain review reasons, ignore empty gallery paths, skip protected candidates in the existing reported-photo scheduler, and stop an in-flight display preview if the original identity or protection changes. Fixtures only; no live source, derivative, or lock writes.
