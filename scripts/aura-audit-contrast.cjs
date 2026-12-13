'use strict';
// Verify color pairs on actual app renderers with fake roles and a loopback-only backend.
const assert=require('node:assert/strict');
const {fixtureSdk}=require('./aura-protected-fixtures.cjs');
async function runAuditContrast(browser,origin){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 assert.equal(typeof fixtureSdk,'string','isolated auth fixture');
 const previewSdk=fixtureSdk.replace('session:{user,access_token:', 'session:window.__auditSignedOut?null:{user,access_token:').replace('getUser:async()=>ok({user})','getUser:async()=>ok({user:window.__auditSignedOut?null:user})');
 for(const theme of ['light','dark']){
  const context=await browser.newContext({viewport:{width:390,height:844},colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'});
  await context.addInitScript(theme=>{Object.defineProperty(navigator,'onLine',{configurable:true,get:()=>true});window.__auraFixtureRole='owner';window.__auraFixtureJournal=[];window.__auditSignedOut=location.search==='?auditPublic=1';localStorage.setItem('j450-theme',JSON.stringify(theme));},theme);
  await context.route('**/*',route=>{
   const u=new URL(route.request().url());
   if(u.origin===origin){
    if(u.pathname==='/config.js')return route.fulfill({contentType:'text/javascript',body:"window.JOHAIRAH_CONFIG={url:'https://qa.invalid',publishableKey:'qa-public-key'};"});
    if(u.pathname.startsWith('/api/'))return route.fulfill({json:{}});
    return route.continue();
   }
   if(u.hostname==='esm.sh'&&u.pathname.startsWith('/@supabase/supabase-js@'))return route.fulfill({contentType:'text/javascript',body:previewSdk});
   return route.abort();
  });
  const page=await context.newPage();
  const ratio=async s=>page.locator(s).first().evaluate(el=>{
   const channels=v=>{const a=v.match(/[0-9.]+/g);return a&&a.length>=3?a.map(Number):[];};
   const lum=c=>c.slice(0,3).map(n=>{let v=n/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
   const st=getComputedStyle(el),fg=channels(st.webkitTextFillColor||st.color);
   let bg=[],p=el;
   while(p){const c=channels(getComputedStyle(p).backgroundColor);if(c.length>=3&&(c[3]??1)===1){bg=c;break;}p=p.parentElement;}
   if(fg.length<3||bg.length<3)return {ratio:0,fg,bg};
   const a=lum(fg),b=lum(bg);return {ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),fg,bg};
  });
  const check=async s=>{const c=await ratio(s);assert.ok(c.ratio>=4.5,theme+' '+s+' contrast '+JSON.stringify(c));};
  const move=async key=>{await page.locator('#mainSidebar .nav-link[data-page="'+key+'"]').evaluate(e=>e.click());await page.locator('.aura-tuft-store[data-screen="'+key+'"]').waitFor();};
  try{
   await page.goto(origin+'/index.html');await page.locator('.aura-tuft-store[data-workspace=admin]').waitFor();
   assert.equal(await page.locator('html').getAttribute('data-j450-theme'),theme);
   if(theme==='light'){
    await check('.ops-kpi[data-metric670=products] .flow-metric-label710');
    assert.ok(await page.locator('.j311-launch-grid [data-page=lookup]').isHidden());
    assert.ok(await page.locator('.bottom-nav [data-page=lookup]').isVisible());
    assert.ok(await page.locator('.j311-launch-grid [data-page=checkout]').isVisible());
    await move('products');
    assert.equal(await page.locator('#staffEstimateQueue,#j458RepairPhotos').count(),0,'maintenance stays out of the catalog browsing path');
    await page.locator('.j458-catalog-summary [data-page=discoveries]').click();
    await page.locator('.aura-tuft-store[data-screen=discoveries]').waitFor();
    await page.locator('#staffEstimateQueue').waitFor();
    await page.locator('.aura-review-tools>summary').click();
    await page.locator('#jhbReviewPhotosV578').click();
    const photoReview=page.getByRole('dialog',{name:'Catalog photo review'});
    await photoReview.waitFor();
    await photoReview.getByRole('button',{name:'Close',exact:true}).click();
    await photoReview.waitFor({state:'detached'});
    await move('gcash');
    const scan=await page.getByRole('button',{name:'Scan receipt',exact:true}).boundingBox();
    assert.ok(scan&&scan.y<310&&scan.height>=44,'mobile GCash capture fits near the top');
    await move('smart');await check('.j458-ai-header h2');
    await page.locator('#mainSidebar [data-workspace-switch]').evaluate(e=>e.click());
    await page.locator('.aura-tuft-store[data-workspace=owner]').waitFor();
    await check('.owner-financial-cards .kpi>span');
    await move('sales');await check('.op382-net>b');
   }else{
    await move('smart');await check('#smartOperationsHub [data-smart-filter=all]');
    await move('team');await check('#generateStaffCode');
    await move('inventory');await check('#stockCountForm .btn[type=submit]');
    await page.locator('.bottom-nav [data-page=profile]').click();await check('.profile-form .btn[type=submit]');
    await page.locator('#mainSidebar [data-workspace-switch]').evaluate(e=>e.click());
    await page.locator('.aura-tuft-store[data-workspace=owner]').waitFor();await move('pricing');await check('.pricing-mobile-bottom>span');
    await page.goto(origin+'/index.html?auditPublic=1');await page.locator('#loginform').waitFor();await check('#loginform .auth-primary');
   }
   assert.deepEqual(await page.evaluate(()=>window.__auraFixtureJournal),[]);
  }finally{await page.close();}
 }
 console.log('Audit contrast and compact shortcuts: both themes, exact task controls, no store writes');
}
module.exports={runAuditContrast};
