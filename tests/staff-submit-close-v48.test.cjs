'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=filename=>fs.readFileSync(path.join(__dirname,'..',filename),'utf8');
test('Only successful Staff submissions close both the form and its public reference popup',()=>{
 const source=read('staff-product-drafts.js');
 const mark=source.indexOf("const {error}=await db.from('staff_price_estimates').insert(record);");
 const done=source.indexOf("submitted=true;",mark);
 const failure=source.indexOf("}catch(error){status.textContent='Could not submit",mark);
 assert.ok(mark>0&&done>mark&&failure>done);
 const success=source.slice(done,failure);
 assert.match(success,/dialog\.close\(\)/);
 assert.match(success,/if\(originatingDialog\?\.open\)originatingDialog\.close\(\)/);
 assert.match(success,/notify\('Estimate sent for Owner approval/);
 assert.match(success,/requestAnimationFrame\(/);
 assert.match(success,/next\.focus\(\{preventScroll:true\}\)/);
 const catchBlock=source.slice(failure,failure+175);
 assert.ok(!catchBlock.includes('dialog.close()'));
 assert.ok(!catchBlock.includes('originatingDialog.close()'));
});
test('Cancel returns to originating control, success leaves search ready for another product',()=>{
 const s=read('staff-product-drafts.js');
 assert.match(s,/const originatingDialog=opener\?\.closest\('dialog'\)/);
 assert.match(s,/if\(!submitted&&opener\?\.isConnected\)opener\.focus/);
 assert.match(s,/#scanInput, #staffCatalogSearch/);
 assert.match(s,/if\(submitting\)event\.preventDefault\(\)/);
});
test('V48 app and installed PWA both use new Staff module',()=>{
 const app=read('app.js'),html=read('index.html'),sw=read('sw.js');
 assert.ok(app.includes("staff-product-drafts.js?v=48"));
 const version=html.match(/app-build" content="(\d+)"/)?.[1];
 assert.ok(Number(version)>=48);
 assert.ok(html.includes('/app.js?v='+version));
 assert.ok(sw.includes('johairahs-shell-v'+version));
 assert.ok(sw.includes("'/app.js?v="+version+"'"));
 assert.ok(sw.includes("'/staff-product-drafts.js?v=48'"));
});
