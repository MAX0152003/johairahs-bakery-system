# V39 — Hybrid Public Product References

## What the app searches

**Structured product references** (`/api/public-search`): Open Food Facts, Open Beauty Facts, Open Products Facts, Open Prices, and the PinoyNegosyo retail guide. Data is collected from public records where provided and is not guaranteed accurate, current, or exhaustive. Open Food Facts requests are subject to its usage policies and applicable data/image licenses.

**Wider-web discovery** (`/api/hybrid-discovery`): Wikipedia's public API supplies limited general/brand context. Optional, independently operator-configured SearXNG can return additional web page links. Without SearXNG, the system offers direct Google Web/Images, Bing, DuckDuckGo, Shopee PH, and Lazada PH searches that open in users' browsers. These links are **not represented as internally fetched web results**.

**Do not claim full Google Search or Google Lens API integration.** Google Custom Search JSON API was closed to new users in January 2026 and its existing-customer phase-out was announced for January 2027. There is no unrestricted free Google Lens API for the public store app. We do not scrape copyrighted search result pages or use the Bing RSS feed, which has noncommercial/reuse restrictions. All paid OpenAI/Gemini/Brave paths remain disabled by the free-only policy.

## Trust model

1. **Owner-approved store data** is the only source used for checkout and inventory.
2. **Exact source barcode** indicates only that the query code equals a third-party record's code; it is not proof the packaging image or source ingredients are correct.
3. **Name and pack match** indicates textual agreement that still requires the Owner to inspect variant and brand.
4. **Name-only** is unverified: no automatic DB review submission and no store-price inference.
5. **Crowdsourced source-reported facts** (ingredients, allergens, labels, source modification date) are visible where provided. They are never automatically copied into approved product rows. The physical package remains authoritative for allergens.
6. **Open Prices** are dated, sometimes geographically limited observations. **PinoyNegosyo** prices are suggested retail data with unverified publication/update date. Neither is a live Store price.
7. **Wikipedia / wider-web results / search engine links** are research-only. They never yield auto-approved names, photos, prices, or barcodes; they are not saved into Supabase.
8. **Product discoveries** can be queued automatically only for matching official Open Food Facts records with an exact barcode query or matching product-name query that explicitly includes a compatible package size, and remain **Owner-review required**.

## Database

Production Supabase now has `public.public_reference_source_registry`, seeded with six vetted source types. The database table has RLS, authenticated active-team SELECT policy, no anonymous SELECT permission, and no client write permissions. Each row records the source origin, its intended data scope, and reliability note. No retail product price or quantity was invented or silently written. Existing product/SKU/price and discovery tables are unchanged.

## Free optional web-results connector

An owner-operated SearXNG JSON service can be enabled with a **server-only** setting:
`SEARCH_METASEARCH_URL=https://search.your-own-domain.example/`

The system only accepts an HTTPS base URL in the environment. It never accepts an arbitrary user-supplied URL to fetch, uses a five-second search timeout, rejects HTTP redirects, limits and escapes snippets, and labels every page as **unverified**. Do not configure a third-party public instance without its operator's permission; public instances may reject JSON, block automated requests, or stop operating. If unavailable, the verified product search and browser web links still work.

This integration is intentionally **disabled until a legitimate operator-controlled instance exists**. SearXNG can itself have hosting and network usage costs; it is not claimed to provide unlimited free searches.

## QA checklist

- Search and scan 8, 12, 13 and 14-digit GTIN labels; verify mismatches are not returned as confirmed matches.
- Search a common brand with a specified size, and compare it with a different size.
- Search an unknown brand and verify the web links remain functional even if public databases return nothing.
- Open product details: product source URL, separate price source URL, dates, and community information must be clearly labelled.
- Confirm no unverified web result becomes a product, approved selling price, stock record or a discovery automatically.
- Verify Staff/Owner on iPhone Safari, Android Chrome, tablet portrait/landscape and desktop.
- Confirm no paid API billing path is active and no client-side secret is exposed.
