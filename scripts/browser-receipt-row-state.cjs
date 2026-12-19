const assert=require('node:assert/strict');

async function mountReceiptRows(page,text) {
 await page.evaluate(async text=>{
  const script=document.querySelector('script[src^="/app.js?"]');
  const appPath=script?.getAttribute('src')||'/app.js?v=103600';
  const response=await fetch(appPath);
  if(!response.ok)throw Error('Unable to load receipt handlers');
  const source=await response.text();
  const extract=name=>{
   const i=source.indexOf('function '+name+'('),n=source.slice(i+1).search(/\n(?:async )?function\s/);
   if(i<0||n<0)throw Error('Missing receipt function '+name);
   return source.slice(i,i+n+1).trim();
  };
  const start=source.indexOf("document.querySelectorAll('[data-ocr-suggest]')");
  const end=source.indexOf("document.querySelectorAll('[data-review-receipts]')",start);
  if(start<0||end<0)throw Error('Missing receipt suggestion handlers');
  const pack=source.match(/from '\.\/(smart-packaging-v63\.mjs\?v=\d+)'/)?.[1];
  const modules=await Promise.all([import('/'+pack),import('/smart-operations-v62.mjs'),import('/receipt-cost-assist.js?v=49')]);
  const products=[{id:'bread',name:'Red Bean Bread',unit:'piece'},{id:'soda',name:'Orange Soda',unit:'bottle'}];
  const state={purchases:[{id:'draft',status:'draft',ocr_text:text}],selectedPurchase:'draft',products,purchaseItems:[],offline:true,
   packagingRules:[{product_id:'bread',outer_name:'case',per_outer:12,per_inner:1,inner_name:'piece',unit_name:'piece'},{product_id:'soda',outer_name:'case',per_outer:24,per_inner:1,inner_name:'bottle',unit_name:'bottle'}]};
  const html=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const args={state,productBy:id=>products.find(p=>p.id===id),$:(s)=>document.querySelector(s),html,peso:n=>'₱'+Number(n).toFixed(2),geminiReceiptReview:()=>{},warn:()=>{}};
  for(const name of ['packagingEvidence','findMatchingReceiptLine','detectReceiptPrice','interpretReceiptLine','packagingMath','receiptSuggestions','receiptArithmeticHints']){
   args[name]=modules.find(m=>typeof m[name]==='function')?.[name];
  }
  document.querySelector('#fixture-receipt-rows')?.remove();
  const host=document.createElement('section');
  host.id='fixture-receipt-rows';document.body.prepend(host);
  const functions=['receiptOcrSuggestions','packagingWorksheet','packagingPreview','bindReceiptPackaging'].map(extract).join('\n');
  new Function(...Object.keys(args),'host',functions+`\nhost.innerHTML=receiptOcrSuggestions(state.purchases[0])+'<form id="addPurchaseItem"><select name="product_id"><option value=""></option><option value="bread">Red Bean Bread</option><option value="soda">Orange Soda</option></select><input name="quantity" type="hidden"><input name="line_cost" type="hidden">'+packagingWorksheet()+'</form>';bindReceiptPackaging();\n`+source.slice(start,end))(...Object.values(args),host);
 },text);
}
const bread='Red Bean Bread 3 cases line total ₱300.00';
const missing='Orange Soda line total ₱200.00';
const fields=page=>page.locator('#addPurchaseItem').evaluate(form=>{
 const get=k=>form.elements.namedItem(k);
 return {product:get('product_id').value,outer:get('outer_name').value,count:get('outer_qty').value,units:get('quantity').value,rate:get('quoted_cost').value,basis:get('price_basis').value,line:get('line_cost').value,checked:get('confirm_pack').checked,ready:form.dataset.packApplied,ratio:get('per_outer').value,edited:get('quoted_cost').dataset.ownerEdited};
});
const choose=(page,index)=>page.locator('[data-ocr-suggest="'+index+'"]').click();
async function expectRowSwitch(page,baseline=false) {
 await mountReceiptRows(page,bread+'\n'+missing);
 await choose(page,0);assert.equal((await fields(page)).units,'36');
 await choose(page,1);
 const f=await fields(page);
 assert.equal(f.count,baseline?'3':'');
 assert.equal(f.units,baseline?'72':'');
 assert.equal(f.rate,'200');
 assert.equal(f.checked,baseline);
 assert.equal(f.ready,baseline?'true':'false');
 return f;
}
async function testReceiptRows(page){
 await expectRowSwitch(page);
 await page.locator('[name=outer_qty]').fill('2');assert.equal((await fields(page)).units,'48');
 await mountReceiptRows(page,bread+'\nOrange Soda 2 cases line total ₱200.00');
 await choose(page,0);
 await page.locator('#smartPackClarification summary').click();
 await page.locator('[name=quoted_cost]').fill('999');
 if(!await page.locator('#smartPackClarification').evaluate(el=>el.open))await page.locator('#smartPackClarification summary').click();
 await page.locator('[name=per_outer]').fill('7');
 await choose(page,1);
 const valid=await fields(page);
 assert.deepEqual([valid.count,valid.ratio,valid.units,valid.rate,valid.line,valid.checked,valid.edited],['2','24','48','200','200.00',true,undefined]);
 await page.locator('[name=outer_qty]').fill('4');assert.equal((await fields(page)).units,'96');
 await mountReceiptRows(page,bread+'\nOrange Soda 2 × ₱100.00 = ₱200.00');
 await choose(page,0);await choose(page,1);
 const ambiguous=await fields(page);
 assert.deepEqual([ambiguous.count,ambiguous.units,ambiguous.checked],['','',false]);
 await page.locator('.receipt-ai-arithmetic summary').click();
 await page.locator('[data-ocr-math="0"]').click();
 const figures=await fields(page);
 assert.deepEqual([figures.product,figures.count,figures.units,figures.rate,figures.ratio,figures.basis,figures.checked],['','2','','100','','outer',false]);
 await mountReceiptRows(page,bread+'\nOrange Soda 24 bottles per case line total ₱200.00');
 await choose(page,0);await choose(page,1);
 assert.deepEqual([(await fields(page)).count,(await fields(page)).checked],['',false]);
 await mountReceiptRows(page,bread+'\nOrange Soda 2 cases 24 bottles per case line total ₱200.00');
 await choose(page,1);assert.deepEqual([(await fields(page)).count,(await fields(page)).units],['2','48']);
 await page.locator('#fixture-receipt-rows').evaluate(el=>el.remove());
}
module.exports={expectRowSwitch,testReceiptRows};
