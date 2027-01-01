import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');

test('product detail uses a transparent stage without modifying package pixels',async()=>{
 const css=await read('product-stage-v1048.css');
 assert.match(css,/dialog\\.catalog-gallery-detail1026\\.luxe-product980 \\.product-display-stage/);
 assert.match(css,/background:transparent!important/);
 assert.match(css,/background-image:none!important/);
 assert.match(css,/object-fit:contain!important/);
 assert.match(css,/img\\.photo-cutout-applied/);
 assert.match(css,/filter:drop-shadow/);
});

test('transparent stage is bundled and release cache identity is synchronized',async()=>{
 const [sources,index,worker,app]=await Promise.all(['retail-style-sources-v410.json','index.html','sw.js','app.js'].map(read));
 assert.ok(JSON.parse(sources).includes('/product-stage-v1048.css?v=1048'));
 assert.match(index,/name="app-build" content="1062"/);
 assert.match(index,/retail-bundle-v410\\.css\\?v=106200/);
 assert.match(worker,/APP_BUILD='1062'/);
 assert.match(worker,/johairahs-shell-v1062-aura-palette/);
 assert.match(app,/function isBundleCatalogProduct\\(p\\)/);
});
