# Verified retailer photo evidence — 23 November 2026

This is an audit register of product photos **already saved to the live approved catalog**. Product-page URLs, image URLs, and observed retailer SKU/GTIN evidence were checked on the original retailer sites before entry. A product-page slug is not used as the authoritative product name: for example, Nescafé's legacy `25g` slug currently displays a 20g product. Retailer listings, prices, and stock levels are external references **only**. None were copied into owner-approved selling prices, receipt unit costs, or inventory. Owner-uploaded photos were not replaced.

| Catalog item | Evidence basis | Direct image URL | Retailer product page |
| --- | --- | --- | --- |
| Century Tuna Flakes in Oil 155g | GTIN `0748485100401` = listed UPC `748485100401` (leading zero); 155g | https://store.iloilosupermart.com/wp-content/uploads/2020/05/78788544523.jpg | https://store.iloilosupermart.com/product/century-tuna-flakes-in-vegetable-oil-jr-155g/ |
| Nescafé Classic 20g | Exact `4800361339186` barcode and title 20g despite old 25g slug | https://store.iloilosupermart.com/wp-content/uploads/2020/05/749854646.png | https://store.iloilosupermart.com/product/nescafe-classic-25g/ |
| Lucky Me! Pancit Canton Chilimansi 60g | Unique exact variant and 60g; retailer GTIN `4807770270291`; existing catalog GTIN blank | https://store.iloilosupermart.com/wp-content/uploads/2020/05/87456456.jpg | https://store.iloilosupermart.com/product/lucky-me-pancit-canton-chilimansi-60g/ |
| Lucky Me! Pancit Canton Original 60g | Unique exact variant and 60g; retailer GTIN `4807770270055`; existing catalog GTIN blank | https://store.iloilosupermart.com/wp-content/uploads/2020/05/587456456.jpg | https://store.iloilosupermart.com/product/lucky-me-pancit-canton-original-60g/ |
| Lucky Me! Pancit Canton Sweet & Spicy 60g | Unique exact variant and 60g; retailer GTIN `4807770272554`; existing catalog GTIN blank | https://store.iloilosupermart.com/wp-content/uploads/2020/05/54251321231.jpg | https://store.iloilosupermart.com/product/lucky-me-pancit-canton-sweet-spicy-60g/ |
| Royal Swakto 190ml | Exact `4801981127207` barcode and title 190ml despite old 200ml slug | https://store.iloilosupermart.com/wp-content/uploads/2020/05/08731ee104a65c1f4f169440457ea4a2.jpg | https://store.iloilosupermart.com/product/royal-swakto-200ml/ |
| Wilkins Distilled Water 7L | Exact `4801981164714` barcode and 7L size | https://cdn.store-assets.com/s/377840/i/17110324.jpeg | https://www.citimartdelivery.com.ph/products/1517943 |
| Sprite Mismo 290ml | Exact `4801981118601` barcode (retailer listing omits volume) | https://cdn.store-assets.com/s/377840/i/17268557.jpg | https://www.citimartdelivery.com.ph/products/1485914 |
| Jack 'n Jill Nova Country Cheddar 38g | Unique Nova/Cheddar variant and 38g pack; retailer barcode `4800016663819`; catalog barcode blank | https://cdn.store-assets.com/s/377840/i/17079411.jpeg | https://www.citimartdelivery.com.ph/products/1081421 |
| Star Margarine Sweet Blend 100g | Unique exact variant and 100g; retailer barcode `48037433`; catalog barcode blank | https://cdn.store-assets.com/s/377840/i/18949618.jpg | https://www.citimartdelivery.com.ph/products/1023990 |
| Smart Dishwashing Paste Kalamansi 200g | Exact `4800045310241` barcode and size; distinct from Lemon | https://cdn.store-assets.com/s/377840/i/15924798.jpeg | https://www.citimartdelivery.com.ph/products/1011876 |
| Smart Dishwashing Paste Kalamansi 400g | Exact `4800045310272` barcode and size; distinct from Lemon | https://cdn.store-assets.com/s/377840/i/15924793.jpeg | https://www.citimartdelivery.com.ph/products/1011935 |

## Save and rollback checks

- Product identifiers and matching pack sizes were checked against the live `public.products` records.
- Existing owner photos in `public.product_photos` were checked before replacements.
- Approved photo URLs were saved to `public.products.image_url`, with the original retailer page stored in `image_source_url`.
- Every modification has a corresponding `public.catalog_photo_changes_v65` entry and `public.catalog_enrichment_events` entry.
- No `selling_price`, stock count, supplier cost, barcode, or transaction history was changed by this photo update.
- Retailer image URLs can be changed or blocked by their hosts. Future recovery should use the registered source page to re-check identity, availability, and image validity before replacing any photo.

## Verification boundary

A name/pack match is not automatically a barcode match. Only claim a barcode match if the catalog barcode and retailer SKU are verified as equivalent (allowing a leading zero in a UPC/EAN form). Do not join distinct flavors such as Chilimansi and Kalamansi, or Lemon and Kalamansi dishwashing paste. Never use a mismatched GTIN or an ambiguous product variant to fill missing images.
