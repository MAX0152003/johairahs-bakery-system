import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('catalog shelves suppress bundle-only products without deleting or blocking checkout products',async()=>{
 const app=await read('app.js');
 assert.match(app,/function isBundleCatalogProduct\(p\)/);
 assert.match(app,/mode!=='checkout'&&isBundleCatalogProduct\(p\)/);
 assert.match(app,/const first=rows\[0\],cashier=mode==='checkout'/);
});

test('staff review summary keeps both peso values intact in a responsive grid',async()=>{
 const [app,style]=await Promise.all([read('staff-estimate-approval.js'),read('product-review-catalog-v1047.css')]);
 assert.match(app,/class="staff-estimate-head-prices"/);
 assert.match(style,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)!important/);
 assert.match(style,/white-space:nowrap!important/);
 assert.match(style,/font-variant-numeric:tabular-nums/);
 assert.match(style,/@media\(max-width:620px\)/);
});

test('product shelf presentation removes colored tile backplates without stretching product photos',async()=>{
 const style=await read('product-review-catalog-v1047.css');
 assert.match(style,/\.category-shelf866 \.lane-stage911/);
 assert.match(style,/background:transparent!important/);
 assert.match(style,/object-fit:contain!important/);
 assert.match(style,/mix-blend-mode:normal!important/);
});
