'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.resolve(__dirname,'..',p),'utf8');

test('Archived/Active updates catalog panel and preserves position after Photo Library removal',()=>{
 const app=read('app.js'),css=read('ui-stability-v60.css');
 const start=app.indexOf("$('#toggleArchivedProducts')?.addEventListener(");
 const end=app.indexOf("bindAutomaticCategory($('#addProduct'))",start);
 assert.ok(start>0&&end>start);
 const handler=app.slice(start,end);
 assert.match(handler,/refreshProductCatalogPanel\(\)/);
 assert.doesNotMatch(handler,/render\(\)/);
 const panel=app.slice(app.indexOf('function refreshProductCatalogPanel(){'),app.indexOf('function removeArchivedProductFromList'));
 assert.match(panel,/table\.innerHTML=productTable\(\)/);
 assert.doesNotMatch(panel,/requestAnimationFrame\(\(\)=>window\.scrollTo/);
 assert.doesNotMatch(panel,/photo-library-progress/);
 assert.doesNotMatch(app.slice(app.indexOf('function productsPage(){'),app.indexOf('function productTable(){')),/Product photo library/);
 assert.match(css,/display:none!important/);
});
test('Review tab switches and item selection never remount Staff Estimates',()=>{
 const app=read('app.js');
 const switches=app.slice(app.indexOf("document.querySelectorAll('[data-reviewfilter]')"),app.indexOf("$('#clearProductReviewHistory')"));
 assert.match(switches,/refreshReviewHistoryPanel\(\)/);
 assert.doesNotMatch(switches,/render\(\)/);
 assert.match(app,/function reviewHistoryMarkup\(\)/);
 assert.match(app,/previous\.outerHTML=reviewHistoryMarkup\(\)/);
 assert.match(app,/bindDiscoveryActions\(\)/);
 const select=app.slice(app.indexOf("document.querySelectorAll('[data-discovery]')"),app.indexOf("$('#ackReviewAlerts')"));
 assert.match(select,/refreshReviewHistoryPanel\(\)/);
 assert.doesNotMatch(select,/render\(\)/);
 const page=app.slice(app.indexOf('function discoveriesPage(){'),app.indexOf('function refreshReviewHistoryPanel(){'));
 assert.match(page,/data-staff-estimate-mount/);
 assert.match(page,/reviewHistoryMarkup\(\)/);
});
test('Review rows include owner-only individual Delete, with safe audit-preserving backend',()=>{
 const app=read('app.js');
 const start=app.indexOf('function reviewHistoryMarkup(){'),end=app.indexOf('function discoveriesPage(){');
 const snippet=app.slice(start,end);
 const render=new Function('state','visibleProductReviews','activeDiscovery','html','discoveryPhoto','fmtDate','uiIcon','reviewForm','matchFlagCount','empty',
  snippet+'\nreturn reviewHistoryMarkup;')(
  {discoveryFilter:'rejected',selectedDiscovery:null},
  ()=>[{id:'d-1',product_name:'Example Product',status:'rejected',brand:'Demo',pack_size:'20g',times_seen:2,last_seen:'2026-11-22'}],
  ()=>({id:'d-1',status:'rejected'}),
  s=>String(s),()=> 'PHOTO',()=> 'Nov 22',()=> 'ICON',()=> 'DETAIL',()=>0,()=> 'EMPTY'
 );
 const html=render();
 assert.match(html,/data-deletereview="d-1"/);
 assert.match(html,/class="review-list-row"/);
 assert.match(html,/Published/);
 assert.match(html,/Rejected/);
 assert.match(html,/Merged/);
 assert.match(app,/db\.rpc\('hide_completed_review_record'/);
 const sql=read('supabase/v60_archive_and_review_list_cleanup.sql');
 assert.match(sql,/SECURITY DEFINER/);
 assert.match(sql,/role='owner'/);
 assert.match(sql,/status IN \('published','rejected','merged'\)/);
 assert.match(sql,/hidden_from_review=true/);
 assert.doesNotMatch(sql,/DELETE FROM public\.product_discoveries/);
});
test('Archived Delete leaves sales, receipts and price audit data and excludes removed rows',()=>{
 const app=read('app.js'),sql=read('supabase/v60_archive_and_review_list_cleanup.sql');
 assert.match(app,/id="deleteFromManager"/);assert.match(app,/removeArchivedProductFromList\(p,close\)/);
 assert.match(app,/archive_hidden_at/);
 assert.match(app,/db\.rpc\('remove_archived_product_from_list'/);
 assert.match(app,/id="restoreFromManager"/);
 assert.match(sql,/SECURITY INVOKER/);
 assert.match(sql,/UPDATE public\.products/);
 assert.match(sql,/archive_hidden_at=now\(\)/);
 assert.match(sql,/active=false/);
 assert.doesNotMatch(sql,/DELETE FROM public\.products/);
 assert.match(sql,/REVOKE ALL ON FUNCTION public\.remove_archived_product_from_list/);
});
test('Alphabetical catalog and partitioned sidebar are responsive',async()=>{
 const {groupCatalog}=await import('../catalog-tools.js');
 const rows=[
  {id:'1',sku:'A',name:'Zest-O Juice 200ml',category:'Drinks',category_manual:true,active:true,unit:'piece',selling_price:10,brand:'Zest-O',pack_size:'200ml'},
  {id:'2',sku:'B',name:'Angel Milk 370ml',category:'Drinks',category_manual:true,active:true,unit:'piece',selling_price:60,brand:'Angel',pack_size:'370ml'},
  {id:'3',sku:'C',name:'Kopiko Coffee 27g',category:'Coffee',category_manual:true,active:true,unit:'piece',selling_price:15,brand:'Kopiko',pack_size:'27g'},
 ];
 const result=groupCatalog(rows);
 assert.deepEqual(result.map(x=>x.category),['Coffee','Drinks']);
 assert.deepEqual(result[1].products.map(x=>x.name),['Angel Milk 370ml','Zest-O Juice 200ml']);
 const app=read('app.js'),css=read('ui-stability-v60.css');
 assert.match(app,/nav-section-label/);
 assert.match(app,/const groups=\[/);assert.match(app,/keys\.filter\(key=>allowed\.includes\(key\)\)/);
 assert.match(css,/@media\(max-width:640px\)/);
 assert.match(css,/#editExistingProduct\.product-manager-cover/);
});
test('Manage Product dialog locks background scroll and restores exact page offset on close',()=>{
 const app=read('app.js'),css=read('ui-stability-v60.css');
 const manager=app.slice(app.indexOf('function openEditProductDialog('),app.indexOf('function setCatalogProductActive('));
 assert.match(manager,/const lockedY=window\.scrollY/);
 assert.match(manager,/classList\.add\('product-manager-open'\)/);
 assert.match(manager,/classList\.remove\('product-manager-open'\)/);
 assert.doesNotMatch(manager,/Object\.assign\(document\.body\.style,bodyBefore\)/);
 assert.match(css,/touch-action:none!important/);
 assert.match(css,/touch-action:pan-y!important/);
 assert.match(css,/overflow:hidden!important/);
});
test('V60 app and CSS assets are synchronized with offline service worker',()=>{
 const html=read('index.html'),sw=read('sw.js');
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=60);
 for(const asset of ['/app.js?v='+version,'/ui-stability-v60.css?v=60']){
  assert.ok(html.includes(asset));assert.ok(sw.includes(asset));
 }
 assert.ok(sw.includes('johairahs-shell-v'+version));
});
