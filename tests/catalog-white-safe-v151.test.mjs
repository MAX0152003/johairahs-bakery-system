import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
// Owner-requested V153 revert. Original V151 fixtures retained in docs/retired-white-safe-v151-tests.mjs.txt.
test('restored background remover is retained',()=>{const code=readFileSync(new URL('../product-tools.js',import.meta.url),'utf8');assert.ok(!code.includes('whiteSafeBackgroundMask'));assert.ok(code.includes('function preservePaleCatalogPixels'));});
