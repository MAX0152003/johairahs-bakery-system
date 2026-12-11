# Feature Specification: Premium operational experience convergence
Created: 2026-12-12 | Status: Draft for next bounded implementation/verification
Input: Owner rejects ordinary dashboard styling and asks that operational modules meet the product catalog's premium visual standard. V986 candidate already exists; this spec captures the desired outcome, not a declaration that it is implemented.

## User stories
P1: Owner can receive and review supplier deliveries without a wall of metrics, repetitive cards or a confusing long page. Given a draft exists, switching Capture / Review / History retains unsaved mounted form values and selected receipt; posting remains explicit.
P1: Owner can browse the inventory as a product-led stockroom, identify counts and stock status, and access the precise stock record. Given a product is missing an image or has an exceptionally long name, the layout remains readable; quantities never change from browsing.
P2: Owner can browse suppliers and open their recorded purchase history, then create a supplier without duplicate workflows or losing search functionality.
P2: Owner and Staff see the same high-craft visual grammar throughout authorized modules, with appropriate permission boundaries.

## Requirements
FR-001: Remove oversized metric boxes and repetitive pink stock rectangles; use compact editorial summaries and real product imagery.
FR-002: Provide task-focused receipt views and a directory-first supplier workflow; preserve receipt OCR, packaging conversion, invoice checks and explicit posting.
FR-003: Separate visual shelf and stock ledger, synchronize search and filters, preserve adjustment entry point.
FR-004: Maintain Light/Dark/Auto, mobile and Windows layouts, correct image proportions and visible labels/actions, and respect reduced motion.
FR-005: Preserve existing V984 stable rack, category stages, swipe behavior, barcode workflows, price and photo locks, and cloud processing. No inventory mutation or new paid dependency.
FR-006: Establish visual evidence using actual available screenshots at matching theme, viewport and data; record subjective owner review separately.

## Acceptance
AC-001: At 360, 390, 440 and 1280 CSS px, no page horizontal overflow, clipped essential text or overlapping images/actions. Test both themes and long product names.
AC-002: Switching receiving views preserves form values and access to draft review/history; saving a draft opens review, and posting still requires existing verification.
AC-003: Inventory filters and ledger remain synchronized; selecting a shelf product reaches its exact stock record. Quantities are unchanged.
AC-004: Supplier search and history show the correct supplier; create flow retains current authorization.
AC-005: Existing build/regressions pass. Record real-device and authenticated test gaps explicitly.
AC-006: Owner accepts visual composition after seeing actual output; until then mark aesthetic acceptance pending, even if automated tests pass.

## Scope and assumptions
Design changes only; current approved business logic remains authoritative. The exact premium look is subjective; use latest owner screenshot/reference when available. Physical-device and authenticated data access may be unavailable; do not represent fixtures as live validation.
