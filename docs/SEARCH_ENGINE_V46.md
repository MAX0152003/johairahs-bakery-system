# V46 — Product finding and price observation tools

## Search sources

- Approved store records remain authoritative for checkout, inventory and store selling prices.
- Free structured references: Open Food Facts, Open Beauty Facts, Open Pet Food Facts, and Open Products Facts. Record names, photos, brands, barcode and size are community-contributed and must be checked against the actual package.
- Philippines price examples: Open Prices (community-observed, dated PHP UNIT prices for exact barcodes where present), Daily Supermarket (publicly available specific product listings when accessible) and PinoyNegosyo (suggested price guide with unverified publication date).
- Wider online product finding: the **Search more product listings** expansion and **Compare product prices** expansion link to product searches on Google Shopping, Shopee PH, Lazada PH and Bing Shopping. These are real **external searches**, not internally scraped merchant results. They do **not** automatically populate product cards with unsourced seller prices.
- The application does not have unlimited access to Google, Google Lens, Shopee or Lazada result indexes. No paid subscriptions or keys are enabled.

## What the built-in free assistant does

1. Searches up to 36 relevant structured product references per query, including pet-food products. Source requests are cached and bounded to respect free-provider rate limits.
2. Handles common possessive brand spelling, e.g. Lady's Choice versus Ladys Choice, and preserves exact pack-size checks. Different pack sizes must **never** be silently merged into one SKU.
3. Recovers public product images by exact barcode or compatible brand, name and package size; missing or broken images fall back safely. No AI image is fabricated as an actual packaging photograph.
4. Helps Staff complete Suggest a Product using local barcode recognition, OCR and source-backed product matches. Price and photo are autofilled only for compatible product evidence and remain subject to Owner approval.
5. Shows concise result coverage: count of products, photos and source-backed PHP price references.
6. Offers on-demand **price observation history** under the product details: `/api/price-trends?barcode=...`. It validates barcode, PHP currency, UNIT prices, real dates, deduplicated records, and uses the same barcode only. This is not a predictive price model, monitored seller feed or guarantee of today's price.
7. Date/source links stay available to verify any price. Retailer search links open the store's own listings for manual checking.

## Source and price safety

- Not every product has a price or photograph. Display **unavailable** rather than invent one.
- Historical prices can differ by date, shop, locality and promotions. Even an observed range must not be treated as the current market average. A retail quote must be checked directly with that seller.
- Ingredient/allergen fields are community-contributed and are not authoritative over original packaging.
- No web or community result can directly change the approved selling price, inventory or checkout records.
- No paid OpenAI, Gemini or Brave search APIs are called while FREE_AI_ONLY is active.
- The Supabase public source registry records Open Pet Food Facts, without enabling automatic catalog approvals.

## Mobile QA checklist

- Search `Lady's Choice mayonnaise 80ml` and `ladys choice mayonnaise 80ml`; verify equivalent brand matching without switching package size.
- Search `Sprite 330ml` and ensure `Sprite 500ml` cannot be treated as the same package variant.
- Tap a public reference, open **Compare product prices**, verify links open correct product listings in external sites.
- For a product with a real Open Prices history, verify dated PHP prices only, with source links; if none, show a clear no-data message.
- Search products without pictures: existing safe evidence search should attach only actual matched source imagery, otherwise preserve the photo placeholder.
- On iPhone, Android, Windows/tablet, verify image containment and no horizontal scrolling in the popup or comparison section.
- Verify Staff suggestions still require Owner review and cannot directly change approved prices.

Relevant source documentation: 
https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/
https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/tutorials/scanning-cosmetics-pet-food-and-other-products/
https://github.com/openfoodfacts/open-prices
