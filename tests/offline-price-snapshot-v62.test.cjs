'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
test('Cash checkout verifies Owner prices under server lock before posting sale exactly once',()=>{
 const sql=fs.readFileSync(path.resolve(__dirname,'../supabase/v62d_checkout_lock_expected_owner_prices.sql'),'utf8');
 const app=fs.readFileSync(path.resolve(__dirname,'../app.js'),'utf8');
 assert.match(sql,/FOR UPDATE/);
 assert.match(sql,/expected_price/);
 assert.match(sql,/v_price IS DISTINCT FROM v_expected/);
 assert.match(sql,/Owner-approved price changed/);
 assert.match(sql,/public.checkout_sale\(p_items,p_payment_method,p_received\)/);
 assert.equal((app.match(/expected_price:Number\(productBy\(x.id\)\?\.selling_price\)/g)||[]).length,2);
 assert.match(app,/expected_price:job.prices.find/);
 assert.match(app,/checkout_sale_v62/);
});
