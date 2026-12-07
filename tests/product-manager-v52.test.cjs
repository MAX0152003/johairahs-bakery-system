'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
test('Owner catalog offers only Manage and Delete, not three separate product actions',()=>{
 const source=read('app.js');
 const table=source.slice(source.indexOf('function productTable(){'),source.indexOf('function catalogPage(){'));
 assert.match(table,/data-editproduct=/);
 assert.match(table,/virtualChunks\(g.shown/);assert.match(source,/id="archiveFromManager"/);assert.match(source,/setCatalogProductActive\(p,false,close\)/);
 assert.ok(!table.includes('data-editprice='));
 assert.ok(!table.includes('data-editmedia='));
 assert.match(source,/function openEditProductDialog/);
});
test('Unified manager shows product, approved pricing, automatic image and archive without photo-view/upload controls',()=>{
 const app=read('app.js');
 const start=app.indexOf('function openEditProductDialog');
 const end=app.indexOf('function setCatalogProductActive',start);
 const screen=app.slice(start,end);
 for(const term of ['editExistingProductForm','product-manager-price-grid','selling_price','manager-photo-summary','manager-photo-preview','archiveFromManager','restoreFromManager']){
  assert.ok(screen.includes(term),term+' absent from manager');
 }
 assert.doesNotMatch(screen,/productUploadForm|Photo view|Upload photo|data-primaryphoto/);
 assert.match(screen,/selling_price:Math.round\(price\*100\)\/100/);
 assert.match(screen,/eq\('id',p\.id\)\.select\('id'\)\.single\(\)/);
});
test('Delete is non-destructive, owner-gated and protects stock and draft receipts',()=>{
 const app=read('app.js'),sql=read('supabase/v52_catalog_manager.sql');
 assert.match(app,/db\.rpc\('set_catalog_product_active'/);
 assert.match(app,/state\.cart=state\.cart\.filter/);
 assert.match(app,/ownerCatalogArchivedOnly/);
 assert.match(app,/data-restoreproduct/);
 assert.match(sql,/SECURITY INVOKER/);
 assert.match(sql,/role='owner'/);
 assert.match(sql,/v_qty<>0/);
 assert.match(sql,/r.status='draft'/);
 assert.match(sql,/active=p_active/);
 assert.match(sql,/REVOKE ALL ON FUNCTION.*PUBLIC,anon/);
 assert.ok(!sql.includes('DELETE FROM public.products'));
});
test('PWA and responsive manager version match',()=>{
 const html=read('index.html'),sw=read('sw.js'),css=read('product-manager-v52.css');
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=52);
 const managerAsset=html.match(/\/product-manager-v52\.css\?v=\d+/)?.[0];
 assert.ok(managerAsset);
 for(const asset of ['/app.js?v='+version,managerAsset]){
  assert.ok(html.includes(asset));assert.ok(sw.includes(asset));
 }
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.match(css,/@media\(max-width:560px\)/);
 assert.match(css,/object-fit:contain!important/);
});
