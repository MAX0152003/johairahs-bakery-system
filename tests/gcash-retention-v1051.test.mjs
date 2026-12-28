import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../'+path, import.meta.url), 'utf8');

test('GCash receipt image decoding is bounded for mobile Safari', () => {
  const media = read('receipt-media-v127.mjs');
  const page = read('gcash-v103.js');
  assert.match(media, /resizeWidth=1100; options\.resizeHeight=1100/);
  assert.match(media, /maxSide=1400,maxPixels=1200000/);
  assert.match(media, /file\.size > 5 \* 1024 \* 1024/);
  assert.match(page, /receipt-media-v127\.mjs\?v=288/);
  assert.match(page, /maxSide:1400,maxPixels:1200000/);
  assert.match(page, /maxPasses:mobileReceipt\?4:7/);
  assert.match(page, /mobile\?1\.35:2/);
  assert.match(page, /mobile\?1\.2:1\.6/);
  assert.doesNotMatch(page, /automaticReceiptOCR\(file,/);
});

test('receipt history, cached snapshots and offline drafts expire after four days', () => {
  assert.match(read('offline-resilience-v184.mjs'), /const maxAge=4\*86400000/);
  assert.match(read('offline-gcash-v134.mjs'), /Date\.now\(\)-4\*86400000/);
  const sql = read('supabase/migrations/20261228110650_gcash_four_day_history_retention.sql');
  assert.match(sql, /gcash_receipt_log[\s\S]*?interval '4 days'/);
  assert.match(sql, /gcash_incidents_v168[\s\S]*?interval '4 days'/);
  assert.match(sql, /gcash_receipt_keys/);
});


test('GCash mobile receipt processing uses a lower pixel budget and retains partial OCR fields on failure', () => {
  const page = read('gcash-v103.js');
  const fast = read('receipt-fast-v282.mjs');
  assert.match(fast, /maxSide=1800,maxPixels=1400000,minWidth=800/);
  assert.match(fast, /receiptZoomSize\(w,h,\{maxSide,maxPixels,minWidth\}\)/);
  assert.match(page, /maxSide:mobile\?1350:1750,maxPixels:mobile\?950000:1450000/);
  assert.match(page, /maxSide:1050,maxPixels:850000/);
  assert.match(page, /checkReceiptSize\(file\);images=await receiptCanvases/);
  assert.match(page, /const readings=partialReadings/);
  assert.match(page, /recognized fields retained/);
});
