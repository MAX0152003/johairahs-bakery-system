'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');

test('Auto-managed product image and optional fallback URL appear together without upload/view controls',()=>{
 const app=read('app.js');
 assert.equal((app.match(/aria-label="Automatic product image"/g)||[]).length,1);
 assert.ok(app.includes('manager-photo-preview'));
 const manager=app.slice(app.indexOf('function openEditProductDialog('),app.indexOf('function setCatalogProductActive('));
 assert.ok(!manager.includes('id="productUploadForm"'));
 assert.ok(!manager.includes('Photo view<select'));
 assert.ok(app.includes('name="image_url" type="url"'));
 assert.ok(app.includes('form="editExistingProductForm"'));
 assert.ok(app.includes('id="saveProductManager"'));
 assert.ok(!app.includes('aria-label="Optional product image URL"'));
 const css=read('product-manager-v58.css');
 assert.ok(css.includes('overflow-x:hidden!important'));
 assert.ok(css.includes('touch-action:pan-y!important'));
 assert.ok(css.includes(':has(#editExistingProduct)'));
});

test('Approved barcode scans are not submitted or displayed as pending',()=>{
 const app=read('app.js'),scans=read('saved-barcode-scans.js');
 assert.ok(app.includes('isApprovedBarcode:code=>state.products.some'));
 assert.ok(scans.includes('if (!id || !code || approvedKey(barcode)) return'));assert.match(scans,/const approvedKey=code=>isApprovedBarcode\(code\)\|\|resolvedKeys\.has/);
 assert.match(scans,/const approved = row => row\?\.status==='catalog'\|\|isApprovedBarcode\(row\?\.barcode\)/);assert.match(scans,/approvedScanMatch\(\{barcode:candidate\?\.code,candidates:\[candidate\]\},catalogProducts\(\)\)/);
 assert.ok(scans.includes('rows=rows.filter(row=>!approved(row))'));
 assert.ok(scans.includes(".neq('status','catalog')"));
 assert.ok(scans.includes('function clearApproved()'));
 const sql=read('supabase/v58_approved_scan_estimate_cleanup.sql');
 assert.ok(sql.includes('mark_approved_barcode_scans'));
 assert.ok(sql.includes('collapse_approved_staff_estimates'));
 assert.ok(sql.includes("SET status='merged',catalog_product_id=NEW.catalog_product_id"));
 assert.ok(!sql.includes('DELETE FROM public.staff_price_estimates'));
 assert.ok(!sql.includes('UPDATE public.products SET selling_price'));
});

test('Visual duplicate collapse never merges different price, pack, brand or barcode',async()=>{
 const {bestCatalogDisplay}=await import('../catalog-tools.js');
 const a={id:'keep',name:'Kopiko Brown 27g',sku:'A',brand:'Kopiko',barcode:'4801234567890',pack_size:'27g',unit:'piece',selling_price:15,active:true};
 const b={...a,id:'donor',sku:'B',image_url:'https://example.com/photo.png',description:'Better reference'};
 const identical=bestCatalogDisplay([a,b]);
 assert.equal(identical.length,1);
 assert.equal(identical[0].id,'donor');
 assert.ok(identical[0].merged_skus.includes('A'));
 assert.equal(bestCatalogDisplay([a,{...b,selling_price:17}]).length,2);
 assert.equal(bestCatalogDisplay([a,{...b,pack_size:'45g'}]).length,2);
 assert.equal(bestCatalogDisplay([a,{...b,barcode:'4801234567891'}]).length,2);
 assert.equal(bestCatalogDisplay([a,{...b,brand:'Other Brand'}]).length,2);
 const app=read('app.js');
 assert.match(app,/const products=bestCatalogDisplay\(state.products\),intent=/);assert.match(app,/smartSearch\(state.search,products,9\)/);
 assert.ok(app.includes('const matches=exactStoreMatches(state.search);'));assert.ok(!app.includes('bestCatalogDisplay(exactStoreMatches(state.search))'));
 assert.ok(app.includes('const shown=bestCatalogDisplay(state.products)'));
});

test('Staff changes no longer reload sales, receipts, and stock for every realtime event',()=>{
 const app=read('app.js');
 assert.ok(app.includes('function handleRealtimeProduct(payload)'));
 assert.ok(app.includes('async function refreshCatalogLight()'));
 assert.ok(app.includes('function deferCatalogRender()'));
 assert.ok(app.includes('function refreshStaffEstimateQueue()'));
 assert.ok(app.includes('handleRealtimeProduct(payload);'));
 assert.equal((app.match(/window.addEventListener\('jhb:staff-estimates-reviewed'/g)||[]).length,1);
 const realtime=app.slice(app.indexOf('function handleRealtimeProduct('),app.indexOf('function refreshStaffEstimateQueue('));
 assert.ok(!realtime.includes('void load()'));
 assert.ok(!realtime.includes('await load()'));
 const queue=read('staff-estimate-approval.js');
 assert.ok(queue.includes('lastReconcile'));
 assert.ok(queue.includes('jhb:estimate-queue-refresh'));
});

test('V58 PWA and updated photo/estimate assets are consistently cached',()=>{
 const html=read('index.html'),sw=read('sw.js');
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=58);
 assert.ok(html.includes('/app.js?v='+version));
 assert.ok(html.includes('/product-manager-v58.css?v=58'));
 assert.ok(/\/staff-estimate-approval\.js\?v=\d+/.test(html));
 assert.ok(sw.includes('/app.js?v='+version));
 assert.ok(sw.includes('/product-manager-v58.css?v=58'));
 assert.ok(sw.includes('johairahs-shell-v'+version));
});
