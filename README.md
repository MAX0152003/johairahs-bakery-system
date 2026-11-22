# Johairah's Bakery & Mini Store — Version 17

Free public-product search, Owner-approved prices, and barcode/OCR scanning work without a Gemini key or paid subscription. Optional Gemini photo identification requires `GEMINI_API_KEY` as a Supabase secret and remains subject to Google's free quota. Google Search is an explicit external web-search link, not paid embedded Search Grounding.

Full steps: [`docs/GEMINI_SETUP.md`](docs/GEMINI_SETUP.md). Gemini source summaries are reference-only and cannot set Owner-approved prices.

# Johairah's Bakery & Mini Store — V8

A responsive, installable Progressive Web App for Owner and Staff. Built with vanilla JavaScript, CSS, Supabase, and Vercel functions.

**GitHub-connected website:** https://johairahs-bakery-system.vercel.app  
**Supabase project:** `zeofwszebbvfiemrafjp` (Singapore)

## V17 — Rich public references and free Google search access

- **Public references:** Restore visual cards displaying different matching product variants, photos, brands, sizes, source names and available source-backed peso prices. Open Food Facts searches return up to 20 candidate records and the public API can provide up to 24 distinct results.
- **Google Web:** A **Search Google** button opens real Google web results in a new tab, using the product name/barcode and Philippine-price terms. It is not an integrated Google API, does not scrape Google results, and requires no paid key. Staff independently verify any retailer's price.
- **Scanner:** Barcode and local OCR remain first; Google Lens opens separately for manual photo upload when desired. Gemini photo recognition is opt-in through **Try AI on photo** rather than an automatic quota-consuming fallback.
- **Owner approval:** Public price observations, AI descriptions and staff estimates never overwrite a product's approved selling price or grant Staff catalog publishing rights.
- **Catalog visuals:** Staff cards prioritize the Owner's own uploaded product images, preserve full packaging proportions, run safe best-effort plain-background cutouts when permitted by CORS, and use light, reduced-motion-aware 2.5D transforms. Actual complex photo background removal is not guaranteed.
- **Profile:** Header avatar uses contain instead of crop; Profile has a clearly separated logout action at its very bottom.
- **AI popup:** Improved readable identification display, product details/specs and a free Google verification link; unverified data remains explicitly identified.
- **Responsive UX:** Accessible icons/targets, 2-column phone reference/catalog grids, no deliberate horizontal scroll; optional AI requests still respect provider quotas.
- **Regression testing:** Verify UI at phone, tablet and desktop sizes; test text search, camera permission, barcode, owner photo display, Google exit links, modal selection, and signout on physical devices before store use.

## V16 — Reliable barcode verification, Owner photo coverage and camera fallback

- **UPC/EAN validation:** Verified UPC-A, EAN-13 and GTIN-14 leading-zero variants are consistently matched in candidate verification. Conflicting sizes or unrelated codes are not accepted.
- **Owner photo coverage:** The product catalog now shows separate front-package and barcode-photo counts with a front-photo progress bar. Side or back photos do not incorrectly mark the front image as complete.
- **Scan fallback on all devices:** Camera has an accessible manual field for any valid barcode or existing approved SKU, useful on phones, tablets and Windows computers without working cameras.
- **Privacy/cost:** Free local scanning and manual input never require a Gemini API call or Google Search Grounding. Owner-approved selling prices and photo permissions remain unchanged.
- **QA:** The modified application passed syntax checks, barcode tests and simulated browser UX at 375px, 820px and 1440px. Physical camera testing remains necessary.

## V14 — Barcode-first scanning, local OCR and Owner photo verification

- **Camera reliability:** Native barcode scanning waits for two matching reads, pauses on background tabs, and resets after camera switching.
- **Verified GTIN matching:** UPC-A / EAN-13 / GTIN-14 leading-zero representations match after check-digit validation; EAN-8 remains distinct. Approved catalog items and their prices take priority.
- **Free barcode research:** Public Open Food Facts exact-barcode results are retained, including correctly normalized UPC/EAN codes; unrelated codes are rejected.
- **No surprise Gemini quota:** Scan / identify first tries native barcode scanning, the free ZXing decoder, and on-device OCR. Gemini runs on a photo only after the user chooses **Try AI on photo**. Google Search Grounding stays disabled.
- **Owner photo library:** The existing Supabase product photo gallery supports Owner-controlled front, barcode, and side views. New **Needs photo** filters and clear verification badges help build a trustworthy store-specific photo set. Staff can see but cannot approve images.
- **Usability:** Updated camera icons, accessible focus rings, clearer reference/verified labels, touch targets, and responsive styling.
- **Limits:** These features are free to operate but depend on camera/browser support and third-party data availability. Public price references are not Owner-approved store prices.

## V13 — Free-first Price Lookup and Staff Catalog

- **No automatic Gemini charges or quota use:** typing and Search prioritize Owner-approved store records and free public product/price sources. Gemini is optional for manual identification and for camera photos if its free quota allows; the app pauses further AI requests on quota failure without blocking free lookup. Paid web-search integrations are off by default.
- **One Scan / identify camera button** opens live barcode/photo scanning or image upload. Removed duplicate Google Lens camera icon.
- **Separate Staff Catalog** contains all active approved products, category tabs, and manual name/SKU/barcode search; staff cannot change prices or review drafts.
- **Owner product categories:** Drinks, Canned Goods, Noodles, Ingredients, Seasonings and more, with a review-and-apply suggestion tool. Categories use transparent **local classification rules**, not a paid remote AI model.
- **Stricter Owner Review:** only matching, source-backed products with meaningful size/barcode and identifying details are submitted; existing approved products and irrelevant search hits are excluded. Publishing still requires Owner approval.
- **Profile photos:** local crop/zoom/drag before uploading. The Profile page's Log out button is removed (sidebar signout remains).
- **Polished responsive UI:** SVG navigation icons, hidden-but-usable scrollbars, scroll-contained overlays, and improved mobile/tablet/desktop layout.
- **Tests:** `node tests/free-lookup-v13.test.mjs`, `node tests/public-search-v6.test.cjs`, `node tests/public-search.test.cjs`, `python tests/ux-v13.test.py`.

**Limitations:** Free public sources cannot provide every current Philippine retailer price, and camera accuracy varies with device/browser and packaging. Gemini and Google Search are not unlimited/free clones of Google Lens; we do not fabricate prices or links.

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

## Saved barcode scans

Price Lookup and Cashier save valid barcodes with no approved catalog match. An offline scan stays on that device until the same account reconnects. Staff and the Owner can open **Saved scans** to view queued checks, sourced references and possible matches. Adding the brand, label name and package size helps the built-in model rank public references when several products are plausible. Suggested matches still use the usual Owner approval workflow.

For a new environment, apply `supabase/v55_saved_barcode_scans.sql` and deploy the `barcode-recheck` Edge Function with its shared dependency. Register the database job once, substituting the environment’s Supabase URL.

~~~sql
select cron.schedule('bakery-saved-barcode-recheck', '* * * * *',
  $$select app_private.dispatch_saved_barcode_scans('https://PROJECT_REF.supabase.co');$$);
~~~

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


## V10 — Multi-angle photo library and safer scanning

- Owner may upload, crop, and (on uniform plain backgrounds) remove the photo background. Supported views: front, back, side, barcode, other. New primary photo updates approved product images for Staff lookup.
- GTIN-8/UPC-A/EAN-13/GTIN-14 scanned codes must pass check digits unless they are registered internal SKU codes. Two stable detections remain required.
- AI/OCR product matching now offers a confirmable suggestion rather than automatically approving a catalog price. Brand and normalized package sizes are checked together.
- Public PHP price observations show freshness, source, and date. Old and undated observations are not automatically adjusted for inflation.
- Apply `supabase/v10_product_photos.sql` to an existing backend before deploying V10. Never publish API secrets in client files.

Limits: Cropping and background removal work best with a plain backdrop and good lighting; busy backgrounds and CORS-restricted internet images will remain visible as-is. Accurate standalone full-scene segmentation requires an additional licensed image-vision service.
