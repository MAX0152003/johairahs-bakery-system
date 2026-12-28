import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = path => fs.readFileSync(new URL('../'+path, import.meta.url), 'utf8');

test('GCash receipt image decoding is bounded for mobile Safari', () => {
  const media = read('receipt-media-v127.mjs');
  const page = read('gcash-v103.js');
  assert.match(media, /resizeWidth:\s*1400/);
  assert.match(media, /maxSide=1800,maxPixels=2200000/);
  assert.match(media, /file\.size > 5 \* 1024 \* 1024/);
  assert.match(page, /receipt-media-v127\.mjs/);
  assert.match(page, /maxSide:1800,maxPixels:2200000/);
  assert.match(page, /images\.raw\.toBlob\(resolve,'image\/jpeg'/);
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
