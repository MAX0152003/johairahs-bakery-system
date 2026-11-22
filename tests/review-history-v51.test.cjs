'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const read=filename=>fs.readFileSync(path.resolve(__dirname,'..',filename),'utf8');
test('Clear all appears on finished review tabs, never pending, and confirms before hiding',()=>{
 const app=read('app.js');
 assert.match(app,/const clearedTab=\['published','rejected','merged'\]\.includes/);
 assert.match(app,/id="clearProductReviewHistory"/);
 assert.match(app,/visibleProductReviews\(\)\.filter\(d=>d\.status===status\)/);
 assert.match(app,/confirm\('Clear all '/);
 assert.match(app,/clear_product_review_history/);
 assert.match(app,/hidden_from_review!==true/);
});
test('Legacy online reviews retain their history while pending matches stay out of the estimate queue',()=>{
 const app=read('app.js'),sql=read('supabase/v51_review_history.sql');
 assert.match(app,/state\.discoveries\.filter\(d=>d\.status!=='pending'/);
 assert.match(app,/data-staff-estimate-mount/);
 assert.match(sql,/catalog_product_id=x\.product_id/);
 assert.match(sql,/PERFORM public\.merge_discovered_products/);
 assert.match(sql,/app_private\.normalized_review_text\(d\.pack_size\)/);
 assert.match(sql,/reviewed_by=\(SELECT auth\.uid\(\)\)/);
 assert.match(sql,/hidden_from_review=true/);
 assert.ok(!sql.includes('DELETE FROM public.products'));
 assert.match(sql,/Only completed review tabs may be cleared/);
});
test('Owner permissions and versioned mobile app remain safe',()=>{
 const html=read('index.html'),sw=read('sw.js'),css=read('review-history-v51.css');
 const current=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(current)>=51);
 for(const entry of ['/app.js?v='+current,'/review-history-v51.css?v=51']){
  assert.ok(html.includes(entry));
  assert.ok(sw.includes(entry));
 }
 assert.ok(sw.includes('johairahs-shell-v'+current));
 assert.match(css,/@media\(max-width:520px\)/);
 const sql=read('supabase/v51_review_history.sql');
 assert.match(sql,/Active Owner access required/g);
 assert.match(sql,/REVOKE ALL ON FUNCTION public\.clear_product_review_history/);
 assert.match(sql,/REVOKE ALL ON FUNCTION public\.auto_merge_product_reviews/);
});
