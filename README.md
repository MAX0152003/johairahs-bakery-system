# Johairah's Bakery & Mini Store — Unified Price Lookup V12

## V13 — Free-first Price Lookup and staff workflow

- **Free search first:** typing and Search use approved catalog + public product references, without consuming Gemini quota. Optional **Try AI identification** is available on demand; camera **Scan / identify** handles barcode/photo identification. Google Search Grounding remains disabled by default.
- **AI limits:** free Gemini quota cannot be removed or bypassed; a quota error no longer blocks normal product lookup. Do not advertise live Google prices when only ungrounded AI identification is available.
- **Staff catalog:** separate read-only Catalog navigation, manual product search, category filters, product photos and Owner-approved PHP prices.
- **Owner catalog:** category-sorted product table with category filter. Keyword rules suggest categories for display; they are not paid AI classification or automatic database edits.
- **Review quality:** internet discoveries are filtered for source links, relevant product names, package size/barcode and identifying details before they are submitted to the Owner review queue. Owner approval remains required.
- **Profile:** photo cropping and zoom before upload; no logout button inside the Profile form (sidebar sign-out remains).
- **Layout:** consistent icons, scroll containment and responsive Staff product tiles. Test physical cameras and signed-in flows on devices before daily operations.


## Unified Free-Tier Price Lookup — text, camera and barcode

- **One search area:** Price Lookup displays Owner-approved matches, free public product references and Gemini identification together. The separate Gemini panel and repeated ungrounded-source warning have been removed.
- **Both camera controls:** The Lens-style camera icon in the search input and the **Scan / identify** camera use the same Gemini photo-identification pathway. After identification, the app searches the local catalog and available free reference providers using the identified product name/weight. Scanned barcodes still prioritize the local approved catalog.
- **Free-tier friendly:** Google Search Grounding stays **off** (no new billing or API key). Gemini identifies a product only; real PHP prices and photos come independently from Open Food Facts, Open Prices, PinoyNegosyo and any other configured public provider. No guessed PHP price is presented as a verified retail offer.
- **Details:** Select a result for a large photo, name, size, source and PHP reference price where available. An AI-only match displays **Price unavailable** and allows a Staff estimate clearly marked as unapproved.
- **Owner approval:** Existing authenticated public searches save plausible source-linked discoveries into the Owner Review queue. Unverified AI-only identification never creates a sellable product or modifies an Owner-approved price.
- **Performance:** Camera photos are compressed in the browser before secure Supabase Edge Function submission. Gemini text calls are debounced and automatic only when no approved match exists, with server-side quotas.
- **Compatibility:** Responsive mobile, tablet, and Windows desktop UI. The merged flow was tested at 375px, 820px and 1440px widths using mocked product and AI responses; physical camera accuracy still needs testing.

## Gemini-powered Price Lookup (Supabase Edge Function)

Gemini **3.5 Flash-Lite** (3.1 Flash-Lite backup) supports product-name/photo identification through the authenticated Supabase `product-search` Edge Function. **Basic AI identification runs without Google Search Grounding by default** so free-tier users do not receive Grounding HTTP 429 errors. The Owner must set `GEMINI_API_KEY` in Supabase Secrets. To enable live Google-grounded store links/prices after Google API billing is active, additionally set `GEMINI_GROUNDING_ENABLED=true` in Supabase Secrets. No Gemini key belongs in Vercel. See [Gemini setup](docs/GEMINI_SETUP.md). Internet references never override Owner-approved prices.

A responsive, installable Progressive Web App for Owner and Staff. Built with vanilla JavaScript, CSS, Supabase, and Vercel functions.

**GitHub-connected website:** https://johairahs-bakery-system.vercel.app  
**Supabase project:** `zeofwszebbvfiemrafjp` (Singapore)

## V8 — Matching, price comparison, notifications and offline Price Lookup

- **Duplicate review:** The Owner review panel suggests likely matches across pending discoveries and approved catalog entries. Exact barcodes rank first; incompatible barcodes, brands and package sizes do not match. Owner can explicitly merge matching *pending* discoveries; the server prevents different barcodes, brands and pack sizes, retains source history, and marks the older draft as merged for audit. **No automatic merging or approved-price modification.**
- **Philippine price observations:** Source entries preserve PHP currency, original link, retailer/location (when supplied), pack-size snapshot, type (observed vs suggested) and observation date. The review panel labels undated references and those older than 60 days. It compares dated *observed* prices for matching package sizes and flags >=10% differences. This is a signal to verify, not a forecast or automatic inflation adjustment. A suggested SRP is not the same as a retail transaction price.
- **Owner notifications:** The review dashboard displays unread new discoveries and priced observations, plus warnings for notable shifts. Marking alerts as read persists per Owner account in `owner_review_reads`, so it works across devices. Alerts are in-app; no push/SMS/email alerts are sent.
- **Offline approved-price lookup:** While signed in, the app saves the current approved product catalog, SKU, barcode, aliases, photo URLs and store prices to this device for lookup when connectivity drops. It labels the snapshot with its last-sync time. It never shows internet references offline, writes transactions, approves prices, or changes inventory offline. Signing out removes the cache for that user. Offline reload requires an unexpired existing session and previously cached client modules: **first open the app online, then reload it online once after installation to populate service-worker script caches**. If the session expires while offline, sign in again once internet returns.
- **Database migration:** `supabase/v8_matching_prices_alerts.sql` is already applied to the linked live Supabase project; do not re-run it. Review permissions are enforced by RLS and Owner-checked RPCs.
- Tests: `python tests/review-v8.test.py`, `node tests/public-search-v6.test.cjs`, `python tests/review-v7.test.py`.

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

## V9 — stricter matching, verified scanning and immediate duplicate review

- **Only actual store matches appear.** Price Lookup hides the approved catalog unless a product name, approved alias, exact SKU or barcode matches the search. Category-only queries never reveal products. A requested pack size (e.g. 290 ml) does not match a different recorded size (e.g. 500 ml). Confirm variants before quoting any price.
- **No invented catalog pictures.** Approved products display only Owner-managed images. Photos found online are reference images and are not silently used as approved catalog artwork.
- **Conservative camera recognition.** Native and ZXing barcode scanners now require consecutive matching reads to reduce accidental scans; native formats are checked against browser support. Photo OCR only auto-selects a catalog product for an unambiguous strong name match, and cloud AI suggestions must have high confidence and a single matching catalog candidate. Generic ImageNet classifications are no longer used to guess exact Philippine retail products. Uncertain matches remain suggestions for a person to verify.
- **Automatic duplicate flags in Owner Product Review.** Database trigger records possible draft/catalog duplicates when a discovered product arrives or is edited, with barcode, brand, pack-size checks and name similarity. Owner sees a warning in the queue and **Review match** side-by-side comparison. No product is merged, published or repriced without an Owner action. Existing merge controls still perform final guarded merges.
- **Security.** Optional paid Google/OpenAI/Brave API calls require a signed-in *active* Owner or Staff member. Their credentials stay on the server. Offline approved-price lookup still uses a separately stored cache and is clearly labeled; offline checkout remains unavailable.

### How to connect Google Search / Gemini and ChatGPT / OpenAI

1. In the **existing** Vercel project `johairahs-bakery-system`, open **Settings → Environment Variables**. Keep its existing production domain (`https://johairahs-bakery-system.vercel.app`) and GitHub connection unchanged.
2. For Google-powered product-photo identification and grounded web search: create a Gemini API key in **Google AI Studio** and set the **server-only** `GEMINI_API_KEY` variable. Select a supported model in `api/public-search.js` and `api/vision-search.js` if the configured model has changed. Account billing, grounding availability and quotas depend on your Google account.
3. For OpenAI vision and web search: create an **OpenAI API** key via the OpenAI developer platform and set the server-only `OPENAI_API_KEY`. Optional `OPENAI_VISION_MODEL` and `OPENAI_SEARCH_MODEL` choose supported API models. A ChatGPT consumer subscription alone does not automatically provide API access or API credit.
4. Optionally set `BRAVE_SEARCH_API_KEY` to request wider retailer web search results. Set `SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_URL` for the server functions to verify that callers are active team members; **never** use a `service_role`/secret key in the browser.
5. **Redeploy** the existing Vercel project after saving environment settings. Test the same URL with an active Staff/Owner account and confirm that result citations, dates, sizes, and prices are correct. A key not configured = that provider is **not active**. Never put secrets in GitHub, public JS, messages or commits.

For higher scanning accuracy in the future, prioritize: UPC/EAN check digits for numeric-only barcodes, multiple clean label photos under varying light, a small Owner-approved pack-image dataset, exact barcode+weight consistency, product aliases for Filipino spellings, and a reviewable confidence indicator. Price data should carry retailer, Philippine location, captured date and source URL; AI-extracted or historical observations are estimates, never verified current selling prices.

**V9 schema:** `supabase/v9_duplicate_flags.sql` adds persistent read-only Owner match flags and a database trigger. It has been applied to the existing Supabase project. Do not rerun it on the same database. Local schema history is provided only as a reference.
## Version 10 — Better scanning and product photos

- Owner-only gallery of front, side, back and barcode photos for approved products. Owner selects main image.
- Uploads are cropped on-device; edge-connected plain backgrounds can become transparent. Busy/background images remain original (no false AI segmentation claim).
- Staff can switch between approved product views in Price Lookup.
- GTIN-8/UPC-A/EAN-13/GTIN-14 check digits validated before scanner accepts unknown barcodes; known internal SKUs remain supported.
- On-device and cloud photo identification are suggestions requiring confirmation; brand and package-size mismatches block exact matching.
- Public prices show recent/aging/outdated or undated status, while source date and location remain visible to the Owner.
- Database migration: `supabase/v10_product_photos.sql`; update is deployed at the unchanged URL.
