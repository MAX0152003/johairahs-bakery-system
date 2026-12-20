'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const search = require('../api/public-search.js');
const refs = import('../supabase/functions/_shared/barcode-references.mjs');
const barcode = '036000291452';
const variant = '0036000291452';
const row = (product_name, quantity, details = {}) => ({ product_name, quantity,
  code: variant, brands: 'Sample', source: 'Open Food Facts', ...details });

test('public reference lookup rejects malformed GTIN check digits before network access', async () => {
  const {barcodeForms} = await refs;
  assert.deepEqual(barcodeForms('036000291453'), []);
  assert.deepEqual(barcodeForms('00000000'), []);
  assert.deepEqual(barcodeForms('73513537'), ['73513537']);
});

test('saved scans accept valid leading-zero variants while preserving EAN-8', async () => {
  const {savedBarcodeKey} = await import('../saved-barcode-scans.js');
  assert.equal(savedBarcodeKey(barcode), '00036000291452');
  assert.equal(savedBarcodeKey(variant), savedBarcodeKey(barcode));
  assert.equal(savedBarcodeKey('73513537'), '73513537');
  assert.equal(savedBarcodeKey('036000291453'), '');
  assert.equal(savedBarcodeKey('00000000'), '');
});

test('background source results rank exact codes above clues and flag package conflicts', async () => {
  const {barcodeForms, chooseBarcodeReferences} = await refs;
  const forms = barcodeForms(barcode);
  assert.deepEqual(forms, [barcode, variant, '00036000291452']);
  assert.deepEqual(barcodeForms('73513537'), ['73513537']);
  const exact = row('Sample Cream Crackers', '200 g');
  const differentCode = row('Sample Cream Crackers', '200 g', {code:'5449000000996'});
  const otherSize = row('Sample Cream Crackers', '2 x 200 g');
  assert.equal(chooseBarcodeReferences([differentCode], forms).status, 'retry');
  assert.equal(chooseBarcodeReferences([differentCode], forms, 'Sample Cream Crackers 200 g').status, 'possible');
  assert.equal(chooseBarcodeReferences([differentCode, exact], forms).candidates[0], exact);
  assert.equal(chooseBarcodeReferences([exact, otherSize], forms).status, 'possible');
  assert.equal(chooseBarcodeReferences([
    row('Sample Cream Crackers 200 g', '200 g'),
    row('Sample Cream Crackers 200 g', '200 g × 2')
  ], forms).status, 'possible');
  assert.equal(chooseBarcodeReferences([exact, {...exact, brands:'Other'}], forms).status, 'possible');
});

test('background retry finds a leading-zero exact barcode when other directories fail', async () => {
  const {recheckBarcode} = await refs;
  const requests = [];
  const fetcher = async url => {
    requests.push(String(url));
    if (url.startsWith('https://world.openfoodfacts.org/') && url.includes('/'+variant+'.json')) {
      return {ok:true, json:async()=>({product:{code:variant, product_name:'Sample flour', quantity:'1 kg'}})};
    }
    if (url.startsWith('https://world.openfoodfacts.org/')) return {status:404, ok:false};
    throw Error('Directory unavailable');
  };
  const result = await recheckBarcode({barcode, attempts:2, hint:''}, {fetcher});
  assert.equal(result.status, 'reference');
  assert.equal(result.candidates[0].code, variant);
  assert.equal(result.candidates[0].quantity, '1 kg');
  assert.ok(requests.some(url => url.startsWith('https://query.wikidata.org/sparql?')));
});

test('AI can rank sourced label options and leaves them pending human review', async () => {
  const {recheckBarcode} = await refs;
  const calls = [];
  const results = [
    {code:'5449000000996', product_name:'Original Sample Coffee', brands:'Sample', quantity:'250 g'},
    {code:'012345678905', product_name:'Classic Sample Coffee', brands:'Sample', quantity:'250 g'}
  ];
  const found = await recheckBarcode({barcode, attempts:1, hint:'Sample Coffee 250 g'}, {
    fetcher:async url=>url.startsWith('https://search.openfoodfacts.org/')
      ? {ok:true,json:async()=>({hits:results})} : {ok:false,status:404},
    embed:async value => {
      calls.push(value);
      return value.includes('Original') ? [0, 1] : [1, 0];
    }
  });
  assert.equal(found.status, 'possible');
  assert.equal(found.candidates[0].product_name, 'Classic Sample Coffee');
  assert.equal(calls.length, 3);
  assert.ok(found.candidates.every(item=>item.public_price===undefined));
});

test('public search handles local terms, typos and multipacks without mixing variants', () => {
  const {canonicalSearch, merge, score} = search._test;
  assert.equal(canonicalSearch('Gatas na pulbos 1 kg'), 'powdered milk 1 kg');
  assert.equal(canonicalSearch('Coke 330 ml'), 'coca cola 330 ml');
  assert.ok(score('Sample Crackers 200 g', 'Sample Crackres 200 g') > 0);
  assert.equal(score('Sample Crackers 2 x 200 g', 'Sample Crackers 200 g'), 0);
  const options = merge([row('Sample Flour','1 kg'),row('Sample Flour','2 x 1 kg',{code:''})], 'Sample Flour 1 kg');
  assert.deepEqual(options.map(item=>item.quantity), ['1 kg']);
});

test('grocery search ranks Philippine products and preserves fractional pack sizes', () => {
  const {parseDailyProduct, parsePinoyPriceList, merge} = search._test;
  const markup = '<tr><td>Flour All-Purpose (1/4 kg)</td><td>1</td><td>20</td><td>25</td></tr>';
  const [quarter] = parsePinoyPriceList(markup,'flour');
  assert.equal(quarter.quantity,'1/4 kg');
  assert.equal(quarter.public_price.price,25);
  assert.equal(merge([quarter],'flour 250 g').length,1);
  assert.equal(merge([quarter],'flour 4 kg').length,0);
  const grocery = merge([
    row('White Rice','1 kg'),
    row('Rice Milk','1 L',{code:'012345678905'}),
    row('SmartHeart Adult Chicken w/ Rice 85g','85g',{code:'',country_ph:true,public_price:{price:30}}),
    row('Rice Sinandomeng','1 kg',{code:'',country_ph:true,public_price:{price:60}})
  ],'rice');
  assert.deepEqual(grocery.map(item=>item.product_name),['Rice Sinandomeng','White Rice']);
  const iceCream = parseDailyProduct('<span id="hikashop_product_name_main">Ice Cream Pop 95g8s</span>',
    'https://www.daily.com.ph/categories/p/1-ice-cream.html');
  assert.equal(iceCream.quantity,'8 x 95 g');
});

test('a hung price request preserves other products and their available prices', async () => {
  const original = global.fetch;
  const body = {};
  const response = { setHeader() {}, end(value) {Object.assign(body, JSON.parse(value));} };
  global.fetch = async url => {
    if (url.startsWith('https://prices.openfoodfacts.org')) {
      const code = new URL(url).searchParams.get('product_code');
      if (code === variant) return new Promise(() => {});
      return { ok:true,json:async()=>({items:[{id:5,product_code:code,currency:'PHP',date:'2026-01-01',price:45}]}) };
    }
    if (url.startsWith('https://search.openfoodfacts.org')) return {
      ok:true,json:async()=>({hits:[
        {code:variant,product_name:'Test Bakery Flour',quantity:'1 kg'},
        {code:'012345678905',product_name:'Other Test Bakery Flour',quantity:'1 kg'}
      ]})
    };
    throw Error('Directory unavailable');
  };
  try {
    await search({method:'GET', query:{q:'Test Bakery Flour 1 kg'}},response);
    assert.equal(response.statusCode,200);
    assert.equal(body.products[0].product_name,'Test Bakery Flour');
    assert.equal(body.products[0].public_price,null);
    assert.equal(body.products[1].public_price?.price,45);
  } finally {
    global.fetch = original;
  }
});
