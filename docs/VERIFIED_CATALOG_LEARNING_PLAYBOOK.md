# Verified catalog identity and photo recovery — operating rules

This guide documents how the catalog enrichment worker should behave. It is not a claim that the database has already been fully corrected.

## Evidence hierarchy
1. Manufacturer product page or validated GTIN-linked record with the same product variant and pack.
2. Identical barcode from a trustworthy public product database.
3. Retailer product page with matching name, brand, variant and package size.
4. Owner-entered name, brand, receipt text, and local aliases are search hints, not authoritative product identity.

Do not assume a Google image result is a product photograph. Search results and external images must be checked against product identity and a permitted direct source URL. Never invent a photo URL.

## Repeatable background process
1. Select active, unmerged products with missing or questionable identity, photo, metadata source, or image-source URL.
2. Normalize whitespace, case, brand aliases, and package expressions. Keep the original title as an alias.
3. Query verified references by GTIN first, then name + brand + variant + pack. Validate barcode check digit.
4. Reject conflicting GTINs, sizes, flavors, variants, multipacks, and ambiguous candidates.
5. Apply manufacturer-standard name and brand only when identity evidence is sufficiently strong. An exact matching GTIN may override an incorrect owner-entered brand; a name-only search may not.
6. Fill missing pack size, description, category and metadata source from verified evidence. Keep prices, stock, costs, and manually locked categories unchanged.
7. Recover a product image only from a trusted product-specific listing, with a verified source page. Preserve owner-uploaded photos. Reject mismatched, low-quality, blocked, expired, or unrelated images.
8. Save source URL, source name, timestamp, changed fields, and old values in an audit event. Use optimistic concurrency to avoid overwriting simultaneous owner edits.
9. Recheck unresolved products on a bounded schedule with rate limits and retries. An empty result means unresolved, never completed.
10. Track counts separately: metadata corrected, photos recovered, verified sources attached, ambiguous records, source failures, and remaining missing fields.

## Safe examples
- A scanned MILO GTIN identifies a specific MILO sachet: correct an incorrect brand to the verified manufacturer label, retain the old title as an alias.
- Two different ice-cream flavors with similar titles must NOT be merged without exact identity evidence.
- An image search returns a generic drink photo: do NOT attach it to a different package or variant.
- A missing product photo remains pending if no verified source image can be found; do not mark it as repaired.
- A receipt quantity of 1 case of 24 pieces can inform unit conversion only after the case-to-unit relationship is verified; it must not change selling prices.

## Learning without unsafe self-modification
The system should learn through audited corrections, verified aliases, brand dictionaries, package-conversion rules, and feedback records. Do not train on unverified guesses or silently rewrite matching logic. New rules should be tested on known positive and negative examples before rollout.

## Verification checklist
Run automated tests for matching GTIN, wrong GTIN, wrong flavor, wrong size, incorrect owner brand, image source failure, missing image URL, owner-uploaded image protection, duplicate handling, audit provenance, and concurrent owner edits. Verify live database migration, worker schedule, edge-function deployment and production smoke tests separately. A GitHub commit alone does not deploy Supabase Edge Functions or execute database migrations.

## Implemented catalog repairs — November 23, 2026

The correction memory in `verified-catalog-identity-v74.mjs` is a **bounded, evidence-backed identity reference**, not autonomous machine-learning model training. It is applied by `supabase/functions/_shared/catalog-enrichment.mjs` to exact valid GTINs only; incompatible pack sizes reject the match. Former product names are search aliases. Brand, variant, pack, classification, description and manufacturer evidence can be filled, but **selling prices and inventory are never altered**.

Specific corrected products and the verification approach:
- `4807770270116`: retailer GTIN and matching product identity establish **Lucky Me! Itnok Chicken with Egg Instant Mami 50g**, replacing the abbreviated `itnok` label.
- `4800016635250`: confirmed product identity establishes **Jack 'n Jill Pic-A BBQ Overload Snack Mix 90g** instead of `Pic A`.
- `4808647210099`: 50g image GTIN and retailer evidence establish **Calumet Double-Acting Baking Powder 50g**; a separate Calumet product without any barcode keeps its unspecified size.
- `8885013130058`: barcode and manufacturer establish **Aice Chocolate Crispy Stick 60g**, belonging to **Ice Cream** rather than candy. The Aice manufacturer page and an actual Aice product photo replace an unrelated Google thumbnail. The new image is limited to the manufacturer's asset directory and checked for minimum real dimensions.
- Cannon Menthol and Fort Menthol brands are distinguished using product-specific retailer evidence and Philippine BIR brand listings. Modern is recognized as a brand, but its actual color variant is not inferred. Platinum Red/Gold are recognized as Platinum product-line names, but the exact barcodes are not independently matched to a manufacturer.
- **Payless Xtra Big Pancit Canton** has a verified Payless/URC product-line identity. Its exact flavor, retail pack size and product-specific picture remain unknown and must not be invented.

### What image and URL updates do — and do not — establish

When an existing Open Food Facts image filename contains the same normalized barcode as the product, `image_source_url` can be backfilled as a *photo-provenance pointer* to the matching Open Food Facts product page. This alone does **not** prove the name, brand or image quality, and does **not** replace the actual photo. As of this implementation, 51 legacy image-source URL fields were backfilled and individually audited. A manufacturer-confirmed Aice image was also replaced with separate photo and metadata audit events.

A Google advertising redirect is **not** a product image. An image found for another ice cream flavor or package is **not** evidence for this SKU. Missing images remain unresolved rather than being silently replaced by unrelated pictures.

### Production defect found and corrected

The minute-scheduled `barcode-recheck` worker was repeatedly returning **HTTP 546 WORKER_RESOURCE_LIMIT** because it initialized the heavy `gte-small` embedding classifier with many anchor categories inside a resource-bounded request. The scheduled maintenance path now uses lightweight deterministic verification instead; verified GTIN and package checks remain active. After deploying the corrected worker, live `net._http_response` records returned **HTTP 200** with catalog jobs processed and no failures. Run acceptance checks on later scheduled executions too.

The catalog's `claim_catalog_maintenance` / `finish_catalog_maintenance` database functions (V74) explicitly prioritize missing reference URLs and image-source URLs, then recheck unresolved records on a bounded cadence. This is a real active `pg_cron` process, not a promised AI activity outside the deployed system.

### Review and maintenance safeguards

- Store original text in `aliases` before renaming; never merge variants merely because titles overlap.
- Record old/new data and verification URL in `catalog_enrichment_events`. For changed manufacturer/retailer photos, also record `catalog_photo_changes_v65` to preserve reversal history.
- Never copy owner prices, wholesale case prices or supplier costs from a third-party listing.
- Protect owner-uploaded photos. Require exact GTIN + compatible package for the curated manufacturer image.
- Source URLs may be brand-level rather than SKU-level: explicitly flag missing SKU evidence and **never** treat brand-level references as barcode verification.
- Run `node --test tests/*.test.cjs` or the GitHub Actions quality workflow; verify `barcode-recheck` and `catalog-enrich` versions plus the live SQL cron responses. Record remaining incomplete counts. The system is not fully complete while unresolved items remain.

