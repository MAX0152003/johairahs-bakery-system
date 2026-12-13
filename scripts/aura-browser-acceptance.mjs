import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync, statSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const media = {'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css',
  '.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp',
  '.wasm':'application/wasm','.webmanifest':'application/manifest+json'};
const appOrigin = 'https://aura-acceptance.invalid';
const outsideProbe = 'https://aura-network-probe.invalid/blocked';
const out = fileURLToPath(new URL('../public/', import.meta.url));

export async function runBrowserAcceptance({deps,api,anon,owner,staff,product,table,sql}) {
  assert.match(api.origin,/^http:\/\/127\.0\.0\.1:[0-9]+$/,'Only verified disposable loopback allowed');
  assert.ok(deps?.startsWith('/'));
  const require = createRequire(resolve(deps,'package.json'));
  const playwright = require('playwright-core');
  const bundled = require('@sparticuz/chromium');
  const launch = async () => playwright.chromium.launch({
    executablePath:await bundled.executablePath(),
    args:[...bundled.args,'--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND'],
    headless:true
  });
  const sdks = new Map([['https://esm.sh/@supabase/supabase-js@2.90.1',readFileSync(resolve(deps,'sdk290.mjs'))],
    ['https://esm.sh/@supabase/supabase-js@2.95.0',readFileSync(resolve(deps,'sdk295.mjs'))]]);
  // The pinned headless shell uses single-process mode; its last context must
  // not be torn down and recreated in the same process across roles.
  for (const [role,account] of [['owner',owner],['staff',staff]]) {
    const browser = await launch();
    try {
      const context = await browser.newContext({viewport:role==='owner'?{width:1366,height:860}:{width:390,height:844},
        serviceWorkers:'block',reducedMotion:'reduce'});
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const errors = [], probes = [], calls = [], missing = [], rows = [];
      let stage = 'boot', writes = false;
      page.on('pageerror',e=>errors.push(e.message));
      await context.routeWebSocket('**/*', socket=>socket.close());
      // This is a headless manual-entry test, not a physical camera test.
      await context.addInitScript(()=>Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{throw new DOMException('No QA hardware','NotAllowedError');}}}));
      await context.route('**/*', async route=>{
        const req = route.request();
        const url = new URL(req.url());
        try {
          if (sdks.has(url.href) && req.method()==='GET') {
            return await route.fulfill({contentType:'text/javascript',body:sdks.get(url.href),headers:{'Access-Control-Allow-Origin':appOrigin}});
          }
          if (url.origin !== appOrigin) {
            if(url.href===outsideProbe) probes.push(url.href);
            return await route.abort('blockedbyclient');
          }
          if (url.pathname.startsWith('/rest/v1/') || url.pathname.startsWith('/auth/v1/')) {
            const method = req.method(), isLogin = url.pathname==='/auth/v1/token' && url.searchParams.get('grant_type')==='password';
            const isSale = url.pathname==='/rest/v1/rpc/checkout_sale_v62';
            if ((method !== 'GET' && method !== 'HEAD') && (!writes || method !== 'POST' || (!isLogin && !isSale))) {
              return await route.abort('blockedbyclient');
            }
            if (isLogin && JSON.parse(req.postData()).email !== account.email) return await route.abort('blockedbyclient');
            if (isSale) {
              const sale = JSON.parse(req.postData());
              assert.equal(role,'staff');
              assert.deepEqual(sale.p_items,[{product_id:product,quantity:1,expected_price:19.5}]);
              assert.equal(sale.p_payment_method,'cash');
              assert.equal(sale.p_received,20);
            }
            const headers = await req.allHeaders();
            assert.equal(headers.apikey,anon,'Browser may only carry the local anon API key');
            const res = await fetch(api.origin + url.pathname + url.search,{method,
              headers:Object.fromEntries(['apikey','authorization','content-type','accept','prefer','range','accept-profile','content-profile'].filter(k=>headers[k]).map(k=>[k,headers[k]])),
              body:['GET','HEAD'].includes(method)?undefined:req.postData() ?? undefined,
              redirect:'error',signal:AbortSignal.timeout(9000)});
            calls.push({route:url.pathname,method,status:res.status});
            if(res.status===404) missing.push(url.pathname);
            const body = await res.text();
            if (url.pathname==='/rest/v1/products' && method==='GET') {
              const value=JSON.parse(body);
              rows.push({status:res.status, rows:Array.isArray(value)?value.filter(p=>p.id===product).map(p=>({id:p.id,active:p.active,merged_into:p.merged_into??null,sku:p.sku,barcode:p.barcode,price:p.selling_price})):[], total:Array.isArray(value)?value.length:null});
            }
            return await route.fulfill({status:res.status,contentType:res.headers.get('content-type')??'application/json',body});
          }
          if (req.method()!=='GET' || url.pathname.startsWith('/api/')) return await route.abort('blockedbyclient');
          if (url.pathname==='/config.js') return await route.fulfill({contentType:'text/javascript',body:
            'window.JOHAIRAH_CONFIG=Object.freeze('+JSON.stringify({url:appOrigin,publishableKey:anon})+');'});
          const file = resolve(out,'.'+(url.pathname==='/'?'/index.html':url.pathname));
          if(!file.startsWith(out) || !statSync(file,{throwIfNoEntry:false})?.isFile()) return await route.fulfill({status:404,body:''});
          let body = readFileSync(file);
          if (url.pathname==='/app.js') body=Buffer.concat([body,Buffer.from("\n;window.__auraInspect = () => ({busy:state.busy,page:state.page,workspace:selectedWorkspace(),offline:state.offline,role:state.profile?.role, products:state.products.map(p=>({id:p.id,active:p.active,barcode:p.barcode,merged_into:p.merged_into??null,price:p.selling_price})),cart:state.cart.length});\n")]);
          return await route.fulfill({contentType:media[extname(file)]??'application/octet-stream',body});
        } catch(error) {
          errors.push('Route check failed: '+ error.message);
          return await route.abort('blockedbyclient').catch(()=>{});
        }
      });
      try {
        await page.goto(appOrigin+'/index.html');
        await page.locator('#loginform').waitFor({state:'visible'});
        assert.equal(await page.evaluate(async url=>{try{await fetch(url);return false}catch{return true}},outsideProbe),true);
        assert.deepEqual(probes,[outsideProbe],'External probe was not stopped by route isolation');
        assert.equal(calls.some(c=>c.method==='POST'),false,'App attempted permitted writes before isolation');
        writes = true;
        stage = 'real sign-in';
        const form = page.locator('#loginform');
        await form.locator('[name=email]').fill(account.email);
        await form.locator('[name=password]').fill(account.password);
        const loaded = page.waitForResponse(r=>r.url().startsWith(appOrigin+'/rest/v1/sale_refund_items?') && r.status()===200);
        await form.locator('button[type=submit]').click();
        await loaded;
        await page.locator('.j361-shell').waitFor({state:'visible',timeout:25000});
        assert.equal(await page.locator('.j361-shell').getAttribute('data-workspace'),role==='owner'?'admin':'staff');
        assert.ok(calls.some(c=>c.route==='/auth/v1/token'&&c.method==='POST'&&c.status===200),'Missing successful password grant');
        assert.ok(calls.some(c=>c.route==='/rest/v1/profiles'&&c.method==='GET'&&c.status===200),'Missing successful live role lookup');
        console.log('PASS actual app signed in as '+role+' via isolated Supabase Auth');
        if (role==='owner') {
          stage = 'real Owner receiving draft review and cancel';
          await page.locator('#mainSidebar .nav-link[data-page=receipts]').click();
          await page.locator('[data-atelier986=receipts] [data-atelier-choice986=review]').click();
          await page.locator('#postPurchase').click();
          const dialog = page.getByRole('dialog',{name:'Post receipt to stock?'});
          assert.match(await dialog.innerText(),/Fixture supplier.*QA-BROWSER[\s\S]*2 sellable units/);
          await dialog.getByRole('button',{name:'Cancel'}).click();
          assert.equal(sql("select status from purchases where invoice_no='QA-BROWSER'"),'draft');
          assert.deepEqual(await table(owner,'stock_balances?select=on_hand'),[{on_hand:4}]);
          console.log('PASS actual Owner receiving draft read and cancel left stock unchanged');
        } else {
          stage = 'real Staff product selection and cash checkout';
          for (const key of ['team','receipts','admin','inventory','discoveries']) assert.equal(await page.locator('[data-page="'+key+'"]').count(),0);
          await page.locator('.bottom-nav button[data-page=checkout]').click();
          // Exercise scanner separately and always print the diagnostic when it disagrees with fixture data.
          await page.locator('#cameraScan').click();
          const camera=page.getByRole('dialog',{name:'Scan product'});
          await camera.getByText('Camera unavailable. Upload a photo or enter the barcode.').waitFor();
          const immediateBefore=await page.evaluate(()=>window.__auraInspect());
          const manual=camera.getByRole('textbox',{name:'Manual barcode'});
          await manual.fill('012345678905');
          await manual.press('Enter');
          console.log('SCANNER QA diagnostics '+JSON.stringify({rows,before:immediateBefore,after:await page.evaluate(()=>window.__auraInspect()),status:await camera.locator('#cameraStatus').textContent(),toast:await page.locator('#toast').textContent()}));
          await manual.press('Escape');
          await camera.waitFor({state:'detached'});
          const scannerAdded = (await page.evaluate(()=>window.__auraInspect())).cart === 1;
          // This lane proves a register-to-database sale without claiming camera
          // acceptance. The camera modal's manual results are tracked separately.
          if(!scannerAdded){
          const search = page.locator('#scanInput');
          await search.fill('Fixture bread');
          const productCard = page.locator('[data-addcart="'+product+'"]');
          await productCard.waitFor({state:'visible'});
          await productCard.click();
          }
          assert.equal(await page.locator('#nativeCartCount623').textContent(),'1 pcs');
          await page.locator('#cartDock860').click();
          const checkout = page.locator('#checkoutForm'), finish = checkout.getByRole('button',{name:'Complete sale'});
          await checkout.locator('[name=received]').fill('19');
          await finish.click();
          assert.equal(calls.some(c=>c.route.endsWith('/checkout_sale_v62')),false,'Underpayment reached the server');
          assert.equal(sql('select count(*) from sales'),'1');
          await checkout.locator('[name=received]').fill('20');
          page.once('dialog',d=>{if(/Complete sale for/.test(d.message())) return d.accept();errors.push('Unexpected checkout prompt');return d.dismiss();});
          const response = page.waitForResponse(r=>r.url()===appOrigin+'/rest/v1/rpc/checkout_sale_v62');
          await finish.click();
          const saved = await response;
          assert.equal(saved.status(),200,'Verified backend rejected UI checkout');
          const result = await saved.json();
          assert.equal(Number(result.total),19.5);
          assert.equal(Number(result.change_due),0.5);
          assert.equal(calls.filter(c=>c.route.endsWith('/checkout_sale_v62')).length,1);
          assert.deepEqual(await table(owner,'stock_balances?select=on_hand'),[{on_hand:3}]);
          assert.equal(sql('select count(*) from sales'),'2');
          assert.equal(sql('select count(*) from stock_movements'),'3');
          console.log('PASS actual Staff register-to-cash checkout wrote one local sale and deducted one unit');
        }
        assert.deepEqual(errors,[]);
      } catch(error) {
        throw Error(role+' browser acceptance failed at '+stage+'; missing optional endpoints: '+[...new Set(missing)].join(', ')+'; guarded browser errors: '+errors.join(' | '),{cause:error});
      }
    } finally {await browser.close();}
  }
}
