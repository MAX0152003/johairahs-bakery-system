# Johairah's Bakery & Mini Store — V7

A responsive, installable Progressive Web App for Owner and Staff. Built with vanilla JavaScript, CSS, Supabase, and Vercel functions.

**GitHub-connected website:** https://johairahs-bakery-system.vercel.app  
**Supabase project:** `zeofwszebbvfiemrafjp` (Singapore)

## V7 — Source-backed discoveries and Owner approval

- Every successful **authenticated** public product search or camera-identified search automatically attempts to save matching, source-linked product records to `product_discoveries`. It **never** automatically adds an item to the selling catalog.
- Data must include a plausible product name, relevant search terms, a recognized provider, and a traceable HTTPS source URL. The system deduplicates matching barcodes/names and stores separate source/price observations and timestamps. Rejected and already-published items will not be resubmitted as pending. An anti-spam limit applies.
- Public food and price databases are not proof of authenticity; saved candidates remain **unverified drafts** until the Owner checks exact brand, pack size, picture, and price. Unconfirmed AI snippets and old prices must not be presented as current verified retail prices.
- Owner **Product review** shows pending, published, and rejected items; source links; date and reference price per observation; and editable name, brand, quantity, barcode, unit, category, description, image URL, SKU and proposed selling price.
- Owner may upload a replacement image to the public `product-review-photos` bucket (5MB JPG/PNG/WebP, write restricted to active Owners), save the draft, reject it, or approve and **publish** atomically with an independently selected final store price.
- Publication creates a normal `products` record and existing triggers create zero stock, zero average cost and an audited price history entry. It cannot override the approved price of an existing catalog product. Staff cannot see the Owner queue or publish anything.
- No service-role API key is exposed in frontend code. Only a signed-in, active team member can call the draft-capture RPC; only a signed-in Owner can approve or edit drafts.
- DB scripts: `supabase/v7_discovery_review.sql` and `supabase/v7b_draft_values.sql`. They are applied on the existing live project; **do not rerun** against an already migrated database.

## Prior improvements (V5)

- Top-header Log out button removed; the action remains in **My profile** and as an accessible sidebar control.
- My profile compacted into one form. Edit display name, bio, contact number, and photo.
- Staff Price Lookup prioritizes a single large search field, with a clean barcode-scanner action rather than the camera emoji.
- Typing 3 or more characters automatically searches the local store catalog AND public product data after a brief debounce. No separate public search button or external website visit is needed.
- Camera picture identification displays the uploaded/captured photo, reads printed label text via on-device OCR, and optionally makes suggestions through an on-device image classifier. Product search is triggered automatically whenever a name or barcode is recognized. Camera barcode scans prioritize the local catalog.
- Public product names, brands, packaging, and images are displayed **inside** the app using Open Food Facts. Where available, publicly contributed **PHP-denominated observed prices** are displayed with source location/date using Open Prices. Never treat these as Johairah's Owner-approved price.
- Public search results are filtered by matching product names/brands to avoid irrelevant products. No match or no observed price shows an honest unavailable state.
- Owner-approved product images are presented with a subtle perspective/drop-shadow and blend treatment that visually softens white backgrounds; this is **not actual AI background removal or a 3D model**. Missing images use a clean fallback.
- Responsive layout tested at Windows desktop, iPad/tablet, Android-sized and iPhone-sized screens.

## How price lookup works

1. Staff sign in and land in **Price Lookup**.
2. Type product name, brand, SKU, or barcode, or use **Scan product**.
3. The approved catalog is searched immediately. The owner's final selling price is displayed for a selected catalog product.
4. Public food-product references are queried automatically using `/api/public-search?q=...` in parallel. Public price results are historical, may be missing, and **never create or replace an approved store price**.
5. Camera photos stay on the user's device for OCR/on-device classification; public query text is sent to Open Food Facts. Third-party image loading from Open Food Facts can expose device IP to that image host.
6. Unknown items cannot be sold from Cashier mode until the Owner adds and prices them.

## Other business features (from V4)

- Owner: product and supplier catalog, approved selling prices, receipt posting, inventory movements, supplier comparison, sales and gross-profit reports.
- Staff: price lookup, checkout, payment, own transactions, and refund requests requiring an Owner-defined approval code.
- Refunds are recorded separately; original transaction records remain auditable. Refunds have server-side permissions and stock rules.
- Staff invitation signup is one-step (name, email, password, Owner invitation code once; verify email then sign in). Legacy unactivated accounts may still require an activation step.
- Owner and Staff can edit their profile and sign out.

## Architecture

- `index.html`, `app.js`, `style.css`, `config.js`, `manifest.webmanifest`, `sw.js`, icons: static client app / installable PWA.
- `api/public-search.js`: serverless endpoint for public Open Food Facts search and optional Open Prices PHP observations. Has input validation, relevance filtering, limited request fanout, timeout, and short caching. Uses no privileged Supabase credentials.
- `supabase/`: schema/migration backups. The existing Supabase project already has these migrations applied. Do not replay them on it.
- `tests/public-search.test.cjs`: mock serverless API tests (`node tests/public-search.test.cjs`).

## Deployment

Deploy this folder to Vercel as a static web project with root `index.html` and the `api/` Node function. Vercel project: `johairahs-bakery-system`. Client config uses a **publishable** Supabase key, not a service key.

**GitHub:** `MAX0152003/johairahs-bakery-system` on `main`, linked to Vercel with auto-deployment on push.

**Production caution:** Vercel Hobby is restricted to personal, non-commercial usage. Use compliant commercial hosting for actual shop operation. Live camera scanning, third-party API coverage, and refunds require testing on your actual devices and business data before production use.

## V6 — Price Lookup first (21 November 2026)

Staff and Owner can search the bakery catalog only after typing or scanning. Public products appear as compact photo/name/size/PHP-price references. Selecting one opens a large reference product card, with source and dated price evidence. Staff can enter a **temporary manual estimate** on the reference card; this never inserts a product, changes a sale, or establishes an Owner-approved selling price. A product with no reliable public price displays `—`, not an invented number.

### Automatic reference search providers

- **Open Food Facts:** barcode, product names, sizes, packaging photos. These records generally do not contain Philippine retail prices.
- **Open Prices:** community-recorded prices in PHP by exact barcode when available, with recorded dates. These are not guaranteed to be today's shop prices.
- **PinoyNegosyo 2026 sari-sari price list:** published suggested SRP, updated **31 January 2026**; reference only, not live quotes. The endpoint reads matching entries from the public price-list page at request time. Do not infer price increases from fuel or inflation headlines. Website access may sometimes be blocked or unavailable.
- **Brave Search API:** optional broader live web search, configured with `BRAVE_SEARCH_API_KEY` on Vercel; price in snippets is not verified and is labeled accordingly.
- **Gemini + Google Search:** optional grounded web results, configured with `GEMINI_API_KEY` on Vercel; model-generated references are labeled **AI reference · verify**, not direct shop quotes.
- **Gemini / OpenAI camera:** optional `POST /api/vision-search` identifies a photographed package using a configured `GEMINI_API_KEY` or `OPENAI_API_KEY`, with on-device OCR as fallback. Full exact-variant recognition is not guaranteed.

Siri is not a general third-party website-price-search API and is not integrated. OpenAI web search is not enabled unless the app has a configured API integration. Do not put API keys in `config.js`, source control or browser code.

Paid providers are **disabled by default**, require server-side credentials and Supabase-authenticated requests. For them to work set `SUPABASE_PUBLISHABLE_KEY` (the existing public client key, **not** a service-role key) and optionally `SUPABASE_URL` in Vercel along with each provider's server-side key. Providers may charge per request and have availability, rate, licensing and quota limits. Use a paid/commercial hosting plan appropriate for real business operation; Vercel Hobby does not authorize commercial production.

**Further priorities:** current DTI SRP and regional price variation, exact variant comparison, missing-item requests routed to Owner for catalog approval, offline queue for lookup histories, tested customer receipt and refund workflows, staff permissions and audit logs, and real smartphone camera acceptance testing.
- **OpenAI web search:** optional source-annotated web result extraction (set `OPENAI_API_KEY` server-side); results are marked AI references, not verified retailer prices. Requests consume paid API tokens and web-search calls. The consumer ChatGPT app itself is not a backend API.