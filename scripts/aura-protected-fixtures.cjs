// Loopback-only real app bootstrap with simulated authenticated roles. No network or backend writes.
const assert=require('node:assert/strict');
const fixtureSdk=String.raw`export function createClient(url) {
 if(url!=='https://qa.invalid'||!window.__auraFixtureRole)throw Error('Acceptance fixture may only use the mock backend');
 const role=window.__auraFixtureRole,id=role==='owner'?'aaaaaaaa-1111-4000-8000-aaaaaaaaaaaa':'bbbbbbbb-1111-4000-8000-bbbbbbbbbbbb';
 const user={id,email:'fixture@qa.invalid'},profile={user_id:id,active:true,role,full_name:'Fixture operator'};
 const product={id:'cccccccc-1111-4000-8000-cccccccccccc',name:'Fixture bread',barcode:'012345678905',sku:'QA1',active:true,selling_price:20,category:'Bread'};
 const receipt={id:'dddddddd-1111-4000-8000-dddddddddddd',supplier_id:'e1',status:'draft',invoice_no:'QA-001',purchased_on:'2026-12-13',total_cost:60};
 const staffBabies=[
  {id:'ee000000-1111-4000-8000-aaaaaaaaaaaa',name:'Little Steps Baby Wipes',category:'Baby Care',sku:'QA2',active:true,selling_price:59},
  {id:'ee000000-1111-4000-8000-bbbbbbbbbbbb',name:'Little Steps Gentle Baby Wash Refill 250 mL',category:'Baby Care',sku:'QA3',active:true,selling_price:89}
 ];
 const rows={profiles:[profile],products:role==='staff'?[product,...staffBabies]:[product],suppliers:role==='owner'?[{id:'e1',name:'Fixture supplier'}]:[],purchases:role==='owner'?[receipt]:[],purchase_items:role==='owner'?[{id:'fixture-line',purchase_id:receipt.id,product_id:product.id,description:product.name,quantity:4,line_cost:60}]:[],setup_state:[{owner_registration_open:false}]};
 const ok=data=>({data,error:null}),deny=message=>({data:null,error:{message}});
 function from(t){const q={select(){return this},eq(){return this},order(){return this},limit(){return this},in(){return this},neq(){return this},gte(){return this},lt(){return this},range(){return this},is(){return this},maybeSingle:async()=>ok(rows[t]?.[0]||null),single:async()=>ok(rows[t]?.[0]||null),then(a,b){return Promise.resolve(ok(rows[t]||[])).then(a,b)},insert(){throw Error('Unexpected write')},update(){throw Error('Unexpected write')},delete(){throw Error('Unexpected write')},upsert(){throw Error('Unexpected write')}};return q;}
 const chan={on(){return this},subscribe(){return this},unsubscribe(){}};
 return {from,auth:{getSession:async()=>ok({session:{user,access_token:'fixture-token',expires_at:Math.floor(Date.now()/1000)+3600}}),getUser:async()=>ok({user}),onAuthStateChange(){},startAutoRefresh(){},stopAutoRefresh(){}},
 storage:{from(){return {getPublicUrl:()=>({data:{publicUrl:location.origin+'/icon.svg'}})}}},functions:{invoke:async()=>deny('External providers disabled')},channel:()=>chan,removeChannel(){},
 rpc:async(name,args={})=>{
  if(name==='post_purchase'||name==='gcash_check_receipt_v168'||name==='checkout_sale_v62')window.__auraFixtureJournal.push({name,args});
  if(name==='checkout_sale_v62')return args.p_items?.length===1&&args.p_items[0].product_id===product.id&&args.p_items[0].expected_price===20&&args.p_received===20&&args.p_payment_method==='cash'?ok({sale_id:'fixture-sale',transaction_no:'QA-SALE',total:20}):deny('Unexpected simulated cashier request');
  if(name==='post_purchase'||name==='gcash_check_receipt_v168')return deny('No receiving or payment writes in this smoke test');
  if(name==='refund_code_status')return ok({configured:false});if(name==='gcash_receipt_log_summary')return ok({records:[]});return ok([]);
 }};
}`;
async function runProtectedFixtures(browser,origin) {
 const url=new URL(origin);assert.equal(url.protocol,'http:');assert.equal(url.hostname,'127.0.0.1','Fixture refuses a non-loopback server');
 for(const role of ['owner','staff']){
  const context=await browser.newContext({viewport:role==='owner'?{width:1366,height:860}:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];page.setDefaultTimeout(8000);page.on('pageerror',e=>errors.push(e.message));let stage='boot';
  try{
   await context.addInitScript(role=>{
    window.__auraFixtureRole=role;window.__auraFixtureJournal=[];
    Object.defineProperty(navigator,'onLine',{value:true}); // This fixture simulates online login against its isolated SDK.
    Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{throw new DOMException('Fixture denied camera','NotAllowedError')}}});
   },role);
   await context.route('**/*',route=>{
    const u=new URL(route.request().url());
    if(u.origin===origin){if(u.pathname==='/config.js')return route.fulfill({contentType:'text/javascript',body:"window.JOHAIRAH_CONFIG={url:'https://qa.invalid',publishableKey:'qa-public-key'};"});return u.pathname.startsWith('/api/')?route.abort():route.continue();}
    if(u.hostname==='esm.sh'&&['/@supabase/supabase-js@2.90.1','/@supabase/supabase-js@2.95.0'].includes(u.pathname))return route.fulfill({contentType:'text/javascript',body:fixtureSdk});
    return route.abort();
   });
   await page.goto(origin+'/index.html');await page.locator('.j361-shell').waitFor({state:'visible',timeout:15000});
   assert.equal(await page.locator('.j361-shell').getAttribute('data-workspace'),role==='owner'?'admin':'staff');
   const journal=()=>page.evaluate(()=>window.__auraFixtureJournal);
   stage='Station floor routes';
   const storeFloor=page.getByRole('button',{name:'Open store floor'});
   const floor=page.getByRole('dialog',{name:'Store floor'});
   assert.equal(await storeFloor.count(),1);
   await storeFloor.click();
   await floor.waitFor({state:'visible'});
   assert.equal(await floor.locator('[data-floor-open]').count(),1);
   assert.equal(await floor.locator('[data-floor-select]').count(),role==='owner'?4:3);
   if(process.env.AURA_ARTIFACTS_DIR)await page.screenshot({path:require('node:path').join(process.env.AURA_ARTIFACTS_DIR,role+'-station-floor.png')});
   if(role==='owner'){
    await floor.getByRole('button',{name:/Receiving desk/}).click();
    await floor.getByRole('button',{name:'Supplier receipts'}).click();
    await floor.getByRole('button',{name:'Open receiving'}).click();
    await floor.waitFor({state:'detached'});
    await page.getByRole('heading',{name:'Supplier receipts',exact:true,level:1}).waitFor({state:'visible'});
   }else{
    assert.equal(await floor.getByRole('button',{name:/Receiving desk/}).count(),0);
    await floor.getByRole('button',{name:/Back office/}).click();
    assert.equal(await floor.getByRole('button',{name:'Team & access'}).count(),0);
    await page.keyboard.press('Escape');await floor.waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'jhbStationFloor1010');
   }
   assert.deepEqual(await journal(),[]);
   console.log('AURA actual '+role+' Store floor role gate and navigation passed without writes');
   if(role==='owner'){
    stage='Owner receiving';
    const nav=page.locator('[data-atelier986=receipts] .atelier-nav986'),capture=page.locator('[data-atelier986=receipts] [data-atelier-pane986=capture]');
    const navBox=await nav.boundingBox(),captureBox=await capture.boundingBox();assert.ok(navBox&&captureBox&&navBox.y+navBox.height<=captureBox.y+1,'Receiving views must appear before the active workbench');
    await page.locator('[data-atelier986=receipts] [data-atelier-choice986=review]').click();await page.locator('#postPurchase').click();
    const dlg=page.getByRole('dialog',{name:'Post receipt to stock?'});assert.match(await dlg.innerText(),/Fixture supplier.*QA-001[\s\S]*4 sellable units/);
    await dlg.getByRole('button',{name:'Cancel'}).click();assert.deepEqual(await journal(),[]);
    stage='Owner mobile receipt and pricing';
    await page.setViewportSize({width:390,height:844});
    await page.locator('[data-atelier986=receipts] [data-atelier-choice986=capture]').click();
    await page.evaluate(()=>window.scrollTo(0,0));
    const save=page.locator('#addReceipt .aura-receiving-save');
    const receiptArea=await save.evaluate(el=>{
     const box=el.getBoundingClientRect(),dock=document.querySelector('.bottom-nav').getBoundingClientRect();
     return {top:Math.round(box.top),bottom:Math.round(box.bottom),dock:Math.round(dock.top),hit:el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))};
    });
    assert.ok(receiptArea.hit&&receiptArea.bottom<=receiptArea.dock,'Save draft must sit above dock: '+JSON.stringify(receiptArea));
    await page.locator('#j313TopMenu').click();
    await page.locator('#mainSidebar [data-workspace-switch]').click();
    await page.locator('.bottom-nav [data-page=pricing]').click();
    const setPrice=page.locator('.pricing-mobile-cards [data-editprice]').first();
    const priceArea=await setPrice.evaluate(el=>{
     const box=el.getBoundingClientRect(),dock=document.querySelector('.bottom-nav').getBoundingClientRect();
     return {top:Math.round(box.top),bottom:Math.round(box.bottom),dock:Math.round(dock.top),hit:el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))};
    });
    assert.ok(priceArea.hit&&priceArea.bottom<=priceArea.dock,'First price action must sit above dock: '+JSON.stringify(priceArea));
    console.log('TUFT 390×844 Owner Save draft/first Set price:',receiptArea,priceArea);
    await page.setViewportSize({width:1366,height:860});
    await page.getByRole('button',{name:'Switch to Admin'}).click();
    stage='Owner keyboard scroll regions';
    await page.locator('#mainSidebar .nav-link[data-page=smart]').click();
    await page.locator('[data-smart-filter=catalog]').click();
    const fieldCounts=page.getByRole('region',{name:'Catalog field review counts'});
    await fieldCounts.focus();
    assert.equal(await fieldCounts.evaluate(e=>e===document.activeElement && e.tabIndex===0),true);
    if(await fieldCounts.evaluate(e=>e.scrollHeight>e.clientHeight)){
     await fieldCounts.press('ArrowDown');
     await page.waitForFunction(()=>document.activeElement.scrollTop>0);
    }
    await page.getByRole('button',{name:'Switch to Owner'}).click();
    await page.locator('#mainSidebar .nav-link[data-page=pricing]').click();
    await page.setViewportSize({width:915,height:860});
    const tableRegion=page.getByRole('region',{name:'Approved prices table'});
    await tableRegion.focus();
    assert.equal(await tableRegion.evaluate(e=>e===document.activeElement && e.tabIndex===0),true);
    assert.equal(await tableRegion.getByRole('table').count(),1);
    const history=page.locator('.aura-price-history');
    await history.locator('summary').click();
    const historyTable=history.getByRole('region',{name:'Recent price adjustments table'});
    await historyTable.focus();
    assert.ok(await historyTable.evaluate(e=>e===document.activeElement&&e.tabIndex===0),'price adjustments table keyboard focus');
    await history.locator('summary').click();
    await tableRegion.focus();
    if(await tableRegion.evaluate(e=>e.scrollWidth>e.clientWidth)){
     await tableRegion.press('ArrowRight');
     await page.waitForFunction(()=>document.activeElement.scrollLeft>0);
    }
    await page.setViewportSize({width:390,height:844});
    const card=page.locator('.pricing-mobile-card').first();
    assert.equal(await card.getByRole('heading',{name:'Fixture bread'}).count(),1);
    assert.equal(await card.locator('.operational-photo852').getAttribute('aria-hidden'),'true');
    console.log('AURA keyboard-accessible Pricing and Smart Operations regions and decorative pricing thumbnail passed');
   }else{
    stage='Staff route boundaries';for(const key of ['team','receipts','admin','inventory','discoveries'])assert.equal(await page.locator('[data-page="'+key+'"]').count(),0);
    stage='Staff dark phone catalogue';
    await page.evaluate(()=>localStorage.setItem('j450-theme',JSON.stringify('dark')));
    await page.reload();await page.locator('.j361-shell').waitFor({state:'visible'});
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.j450Theme),'dark');
    await page.locator('.bottom-nav button[data-page=catalog]').click();
    const rack=page.locator('[data-rack864=staff]'),shelf=rack.locator('[data-main865]'),zone=rack.locator('[data-rack-zone864]');
    const picker=page.locator('#staffCategoryPicker');
    await picker.selectOption({label:'Baby Care (2)'});
    assert.equal(await shelf.locator('.rack-head864 h2').textContent(),'Baby Care');
    assert.equal(await shelf.locator('[data-rack-category864]').count(),1);
    assert.equal(await shelf.getByText('Browse rack',{exact:true}).count(),0);
    assert.equal(await rack.getByRole('slider',{name:/Browse products/}).count(),0);
    const shape=()=>shelf.evaluate(el=>({width:Math.round(el.getBoundingClientRect().width),height:Math.round(el.getBoundingClientRect().height)}));
    const before=await shape();assert.ok(before.height<=365&&before.width<390,JSON.stringify(before));
    const controls=page.locator('.staff-catalog-controls');
    assert.equal(await controls.evaluate(el=>getComputedStyle(el).position),'static');
    const name=rack.locator('[data-rack-name864]');
    const first=await name.textContent();
    await zone.press('ArrowRight');
    assert.notEqual(await name.textContent(),first);
    assert.deepEqual(await shape(),before);
    await rack.getByText('Jump to product',{exact:true}).click();
    const slider=rack.getByRole('slider',{name:/Browse products/});
    await slider.press('Home');assert.equal(await name.textContent(),first);
    await zone.scrollIntoViewIfNeeded();
    const box=await zone.boundingBox(),y=box.y+box.height/2;
    await page.mouse.move(box.x+box.width*.75,y);await page.mouse.down();
    await page.mouse.move(box.x+box.width*.24,y,{steps:6});await page.mouse.up();
    assert.notEqual(await name.textContent(),first);
    assert.deepEqual(await shape(),before);
    await page.setViewportSize({width:320,height:700});
    assert.equal((await shape()).height,before.height);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await rack.getByRole('button',{name:'View product details'}).click();
    await page.getByRole('dialog').waitFor({state:'visible'});
    assert.match(await page.getByRole('dialog').innerText(),/Little Steps/);
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({state:'hidden'});
    for(const size of [{width:768,height:1024},{width:1366,height:860}]) {
     await page.setViewportSize(size);await shelf.waitFor({state:"visible"});
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    }
    await page.setViewportSize({width:390,height:844});
    console.log('TUFT Staff catalogue in Dark: shelf',before,'at 390px, 320px without overflow; arrows, scrub, drag and Details passed');
    stage='Staff register';await page.locator('.bottom-nav button[data-page=checkout]').click();
    const registerOrder=await page.locator('#scanInput').evaluate(el=>{
     const next=el.closest('.cashier-search902').nextElementSibling;
     return {top:Math.round(el.getBoundingClientRect().top),secondary:next.matches('.aura-register-tools')};
    });
    assert.ok(registerOrder.top<300&&registerOrder.secondary,'Register input must precede tools: '+JSON.stringify(registerOrder));
    console.log('TUFT 390×844 Staff search:',registerOrder);

    await page.locator('#cameraScan').click();
    const camera=page.getByRole('dialog',{name:'Scan product'});
    await camera.getByText('Camera unavailable. Upload a photo or enter the barcode.').waitFor();
    assert.equal(await camera.locator('#readLabelNow').isDisabled(),true);
    assert.equal(await camera.locator('#cameraImageInput').isEnabled(),true);
    const manual=camera.getByRole('textbox',{name:'Manual barcode'});
    await manual.fill('not-a-store-sku');await manual.press('Enter');
    assert.match(await camera.locator('#cameraStatus').textContent(),/Enter a valid barcode or existing store SKU/);
    await manual.fill('QA1');await manual.press('Enter');
    await page.waitForFunction(()=>document.getElementById('nativeCartCount623')?.textContent.includes('1 pcs'));
    await manual.press('Escape');
    await camera.waitFor({state:'detached'});
    assert.equal(await page.locator('#cameraScan').evaluate(e=>e===document.activeElement),true);
    await page.locator('#cartDock860').click();
    const checkout=page.locator('#checkoutForm'),complete=checkout.getByRole('button',{name:'Complete sale'});
    await checkout.locator('[name="received"]').fill('19');await complete.click();assert.deepEqual(await journal(),[]);
    await checkout.locator('[name="received"]').fill('20');page.once('dialog',d=>{assert.match(d.message(),/Complete sale for/);return d.accept();});await complete.click();
    await page.waitForFunction(()=>window.__auraFixtureJournal.some(x=>x.name==='checkout_sale_v62'));
    assert.equal((await journal()).filter(x=>x.name==='checkout_sale_v62').length,1);
   }
   assert.deepEqual(errors,[]);console.log('AURA signed-in fixture '+role+' passed: '+(role==='owner'?'receiving context and cancel':'protected routes and approved-barcode checkout'));
  }catch(error){throw Error('Protected '+role+' fixture stopped at '+stage+'; page errors: '+errors.join(' | '),{cause:error})}
  // The outer harness closes the browser and every fixture context together.
 }
}
module.exports={runProtectedFixtures,fixtureSdk};
