const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const publicRoot=path.resolve(__dirname,'../public'),map={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.json':'application/json'};
const server=http.createServer((req,res)=>{try{const pathname=new URL(req.url,'http://fixture').pathname,n=path.resolve(publicRoot,'.'+(pathname==='/'?'/night-review.html':pathname));if(!n.startsWith(publicRoot+'/')||!fs.statSync(n).isFile())throw Error('missing');res.setHeader('Content-Type',map[path.extname(n)]||'application/octet-stream');res.end(fs.readFileSync(n));}catch{res.writeHead(404).end('Not found');}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--no-sandbox','--disable-background-networking'],headless:true});try{
const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',serviceWorkers:'block'});const out=[],errors=[];await context.route('**/*',r=>{const u=r.request().url();if(u.startsWith(origin))return r.continue();if(u.startsWith('https://esm.sh/@supabase/supabase-js@2.90.1'))return r.fulfill({contentType:'text/javascript',body:'export function createClient(){throw Error("Review must never initialize live Supabase");}'});out.push(u);return r.abort()});const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
await p.goto(origin+'/night-review.html',{waitUntil:'domcontentloaded'});await p.locator('.night-market').waitFor({timeout:15000});assert.ok(await p.getByText('Open the store.').isVisible());assert.ok(await p.locator('.nm-review-banner').isVisible());
async function nav(page){await p.locator('.bottom-nav [data-page="'+page+'"]').click();}
async function tools(page){await p.locator('#nmTools').click();await p.locator('#mainSidebar [data-page="'+page+'"]').click();}
await nav('checkout');assert.equal(await p.locator('#mainContent').getAttribute('tabindex'),'-1');assert.ok(await p.locator('.store-cashier860').isVisible());
await tools('lookup');assert.ok(await p.locator('#scanInput').isVisible());assert.ok(await p.locator('#cameraScan').isVisible());
await nav('gcash');assert.ok(await p.locator('#gcashModule').isVisible());
await tools('receipts');assert.ok(await p.locator('#addReceipt').count()>0);
await tools('inventory');assert.ok(await p.locator('#j363StockSearch').count()>0);
await tools('suppliers');assert.ok((await p.locator('#mainContent').innerText()).includes('Sample Wholesale'));
await tools('team');assert.ok(await p.getByText('Sample Staff',{exact:true}).count()>0);
await nav('profile');assert.equal(await p.locator('.profile-lanyard980').count(),0);
await p.locator('#nmSwitchSampleRole').click();await p.getByText('Ready for the shift.').waitFor();
await nav('catalog');assert.ok(await p.locator('.night-market-catalog').isVisible());assert.equal(await p.locator('#staffCatalogSearch').count(),0);assert.ok(await p.locator('.nm-product').count()>=3);
await p.locator('#nmTools').click();assert.equal(await p.locator('#mainSidebar [data-page=inventory]').count(),0);await p.keyboard.press('Escape');assert.equal(await p.locator('#mainSidebar').isVisible(),false);
for(const theme of ['light','dark'])for(const width of [320,390,768,1280]){await p.setViewportSize({width,height:850});await p.evaluate(t=>{localStorage.setItem('j450-theme',t);document.documentElement.dataset.j450Theme=t;},theme);
for(const page of ['staff-home','catalog','checkout','gcash','profile']){await nav(page);const dims=await p.evaluate(()=>({doc:document.documentElement.scrollWidth,inner:innerWidth,dock:document.querySelector('.bottom-nav').getBoundingClientRect().width}));assert.ok(dims.doc<=dims.inner+2,theme+' / '+width+' / '+page+' overflow: '+JSON.stringify(dims));assert.ok(dims.dock<=width);}}
await p.setViewportSize({width:1280,height:900});await p.locator('#nmSwitchSampleRole').click();await p.getByText('Open the store.').waitFor();if(process.env.NIGHT_REVIEW_SCREENSHOT)await p.screenshot({path:process.env.NIGHT_REVIEW_SCREENSHOT,fullPage:true});
assert.deepEqual(errors,[]);assert.deepEqual(out,[]);console.log('V1037 real-renderer sample review passed. Owner and Staff navigation, Catalog/Lookup separation, safe isolated transport, both themes, four viewport widths, no external actions.');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1});
