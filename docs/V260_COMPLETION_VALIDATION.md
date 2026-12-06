# V260 completion patches

- Recognition and provider diagnostics are advisory; exact barcode and approved prices remain authoritative. Owner dashboard attempts a real Gemini health probe at most once per account/device per day; no receipt contents are sent to cloud AI. Actual per-feature results are recorded only when a request occurs.
- Approved image fingerprints are generated from local cached images in bounded batches; shared index supports up to 5,000 products. No raw scan photos are shared. Search uses original exact-match behavior first.
- Product, supplier and GCash scanners share a role-aware navigation surface while keeping sensitive capture and payment logic isolated.
- Local PDF reading is bounded to 10 MB and eight pages; text layer first, raster OCR for image-only pages. Incomplete pages require review. Original file remains intact. A version-pinned public runtime may need a first online download; no PDF data is uploaded to an AI service. Synthetic real PDF and fixture tests do not measure production recognition accuracy.
- Recovery preview compares encrypted catalog data by ID without modifying current records. This is not a full database restore. Bakery ingredient requirements show stock shortages only with matching recorded name and unit. No automatic stock deduction or customer preorder subsystem is included in this patch.
- Browser checks include portrait and landscape widths; physical hardware, actual owner/staff authentication, live GCash receipt claims, end-to-end live Gemini and a complete isolated database restore drill remain necessary.

## Third functional patch
- Owner-only preorder creation, reserved/ready/collected/cancelled transitions, batch requirements, server-side access policies and compare-and-set updates. This is pickup planning, not a public ordering storefront. Online writes only; no automatic stock or cash posting.
- Shared camera acquisition/release for product and receipt scanning, desktop supplier camera with native input fallback. Recognition pipelines remain isolated.
- Owner live AI validation runs four synthetic product tasks against the existing provider, reporting actual responses. Credentials and customer receipts are not used as fixtures. Physical devices and real payment tests still require the actual user.

## Fourth recovery and validation patch
- Isolated PostgreSQL backup/restore test with synthetic records, actual preorder SQL and owner/staff restrictions.
- Device verification panel runs local app-shell, IndexedDB, viewport and optional camera-access checks. This is not proof of testing every physical device.
