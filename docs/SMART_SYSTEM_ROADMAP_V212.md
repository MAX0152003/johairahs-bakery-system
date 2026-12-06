# Johairah's free intelligence plan
V212 adds a read-only field-gap audit in Smart Operations and a curated source registry. No new external inference dependency, catalog import, billing activation or database migration is made in this release. Existing local and public lookup engines remain.

## Evidence model
Each product should have owner SKU and name, optional validated GTIN, brand, variant, net size and sale unit, pack hierarchy with confirmed conversion, category and aliases, photos with source/revision/lock and permission, reference metadata source/date, approved selling price, separate dated supplier cost and public price, optional expiry/lot and correction/audit record. Do not require barcode or brand for legitimate loose or bakery products. Keep public reference data separate, respect ODbL attribution and applicable image licensing. Never create product facts from speculative model output.

## Prioritized development
- V213: persistent local catalog photo/text embeddings, key by product ID + exact source revision, invalidation, cache quota. Flat cosine search sufficient at this store size; no new hosted vector DB.
- V214: product evidence and source quality scoring with GTIN, variant, pack, manufacturer/source, timestamps, independent corroboration and abstention. Existing public providers remain separate; respect source rate limits and terms. No scraped bulk database.
- V215: owner-confirmed correction memory; alias and packaging rules learn from explicit corrections and posted receipts; versioned, scoped, reversible. Never learn from guesses.
- V216: multi-engine receipt preprocessing using local resize, edge detection and OCR; preserve original, compare conflicting fields, reconcile line totals and supplier amounts; require owner confirmation.
- V217: product photo quality repair, safe resize and crop, revision-aware backups, avoid destructive masks and never overwrite locked photos.
- V218: supplier demand and stock recommendations with observed-day coverage, intermittent demand, backtesting and confidence; exclude untracked stock, account for refunds/stockouts when evidence exists. Read-only forecasts.
- V219: bakery production planning and expiry/FEFO suggestions from confirmed recipes, yield, stock and batch dates; no automatic posting.
- V220: offline outbox reliability, idempotency keys, conflict review and server-authoritative GCash claims. Never declare new cash verified from screenshot alone.
- V221: optional local desktop LLM pilot using WebLLM and a separately license-verified small model. No downloads on metered/low-memory phones; structured advisory output only. Cloud free adapters remain disabled unless dedicated no-billing accounts are configured.
- V222: QA for privacy/RLS, injection and untrusted AI outputs, accessibility, cache eviction, iPhone/iPad/Windows/Android, synthetic and consented real samples, no paid fallback.

## Reference registry
See open-source-intelligence-registry-v212.json. Not every listed repository should be installed. Prefer the current browser and Supabase stack, pinned stable versions, model-weight and dataset licensing review, and regression tests. Do not deploy heavy Python services or unreviewed research datasets merely because a repository is public.
