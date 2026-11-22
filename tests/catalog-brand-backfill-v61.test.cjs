'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
test('Owner-curated existing-product brand backfill changes only certain missing brand, with audit',()=>{
 const sql=fs.readFileSync(path.join(__dirname,'../supabase/v61b_safe_catalog_brand_backfill.sql'),'utf8');
 assert.match(sql,/nullif\(btrim\(p.brand\),''\) IS NULL/);
 assert.match(sql,/HAVING count\(DISTINCT brand\)=1/);
 assert.match(sql,/UPDATE public.products p SET brand=c.brand/);
 assert.match(sql,/INSERT INTO public.catalog_enrichment_events/);
 assert.match(sql,/jsonb_build_object\('brand'/);
 assert.doesNotMatch(sql,/SET selling_price|SET barcode|SET name|SET active|DELETE FROM public.products/);
 assert.match(sql,/p.merged_into IS NULL/);
});
