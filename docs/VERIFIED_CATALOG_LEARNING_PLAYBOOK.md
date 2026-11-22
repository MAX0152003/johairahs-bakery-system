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
