'use strict';
const { readFileSync } = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const read = file => readFileSync(path.join(__dirname, '..', file), 'utf8');

test('existing drinks, frozen, and grocery entries sort into the new categories', async () => {
  const { CATEGORY_ORDER, groupCatalog, categoryOf } = await import('../catalog-tools.js');
  const rows = [
    { name: 'Nescafé Classic Stick', category: 'Drinks', merged_skus: ['NS-OLD'] },
    { name: 'Sugar-free Original Coffee Mix', category: 'Grocery' },
    { name: 'Cocacola Zero Sugar', category: 'Ingredients' },
    { name: 'Kopiko Coffee Candy', category: 'Drinks' },
    { name: 'Cheezy Corn Crunch', category: 'Grocery' },
    { name: 'Cornetto Chocolate', category: 'Snacks' },
    { name: 'Selecta Birthday 3in1', category: 'Grocery' },
    { name: 'Frozen French Fries', category: 'Frozen & Ice Cream' },
  ];
  assert.equal(CATEGORY_ORDER[CATEGORY_ORDER.indexOf('Drinks') + 1], 'Coffee');
  assert.deepEqual(rows.map(categoryOf), [
    'Coffee', 'Coffee', 'Drinks', 'Candies & Chocolates', 'Snacks', 'Ice Cream', 'Ice Cream', 'Frozen Foods',
  ]);
  assert.equal(categoryOf({ ...rows[0], category_manual: true }), 'Drinks');
  assert.equal(groupCatalog(rows, 'NS-OLD', 'Coffee')[0].products[0], rows[0]);
});

test('image upgrades require a real larger image on a trusted matching source', async () => {
  const { inspectCatalogImage, isBetterCatalogPhoto, safeCatalogImage } =
    await import('../supabase/functions/_shared/catalog-photo-quality.mjs');
  const png = Buffer.from('89504e470d0a1a0a0000000d494844520000032000000258', 'hex');
  const large = await inspectCatalogImage('https://images.openfoodfacts.org/images/test.png', async (url, init) => {
    assert.equal(init.redirect, 'error');
    assert.equal(init.headers.Range, 'bytes=0-65535');
    return new Response(png, { headers: { 'Content-Type': 'image/png' } });
  });
  assert.deepEqual(large, { width: 800, height: 600 });
  assert.equal(isBetterCatalogPhoto(large, { width: 200, height: 240 }), true);
  assert.equal(isBetterCatalogPhoto(large, { width: 780, height: 580 }), false);
  assert.equal(isBetterCatalogPhoto(large, null), false);
  assert.equal(isBetterCatalogPhoto({ width: 900, height: 100 }, { unavailable: true }), false);
  assert.equal(safeCatalogImage('https://images.openfoodfacts.org.evil.example/photo.png'), '');
  assert.equal(safeCatalogImage('https://www.daily.com.ph/categories/p/12.html'), '');
});

test('catalog enrichment will not select a different multipack or several plausible AI categories', async () => {
  const { isVerifiedCatalogReference, createCatalogClassifier } =
    await import('../supabase/functions/_shared/catalog-enrichment.mjs');
  const product = { name: 'Sample Coffee', brand: 'Sample', pack_size: '250 g', barcode: '036000291452' };
  const ref = { product_name: 'Sample Coffee', brands: 'Sample', quantity: '1/4 kg', code: '0036000291452' };
  assert.equal(isVerifiedCatalogReference(product, ref), true);
  assert.equal(isVerifiedCatalogReference(product, { ...ref, quantity: '250g 6’s' }), false);
  assert.equal(isVerifiedCatalogReference(product, { ...ref, brands: 'Different' }), false);
  const classifier = createCatalogClassifier(async label => label.includes('espresso') || label === 'example label' ? [1, 0] : [0, 1]);
  assert.equal(await classifier('example label'), 'Coffee');
  const ambiguous = createCatalogClassifier(async () => [1, 0]);
  assert.equal(await ambiguous('example label'), '');
});

test('automatic catalog suggestions do not submit an estimate or populate review history', () => {
  const app = read('app.js'), proposal = read('staff-product-drafts.js'), migration = read('supabase/v56_catalog_automation.sql');
  assert.doesNotMatch(app, /id="(?:missingPhotoFilter|organizeCatalog|suggestProduct)"/);
  assert.doesNotMatch(proposal, /staff-autofill-button/);
  assert.match(app, /schedulePublicSearch\(state\.staffCatalogSearch\)/);
  assert.match(app, /state\.discoveries\.filter\(d=>d\.status!=='pending'/);
  assert.match(migration, /revoke execute on function public\.save_discovered_products/);
  const onlySubmit = proposal.slice(proposal.indexOf('form.onsubmit=async event'));
  assert.ok(onlySubmit.includes("db.from('staff_price_estimates').insert(record)"));
  assert.equal(proposal.match(/staff_price_estimates'\)\.insert/g)?.length, 1);
});
