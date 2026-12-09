// Real browser integration fixture: only synthetic products and an in-memory cart.
const assert=require('node:assert/strict');
const {createServer}=require('node:http');
const {readFileSync}=require('node:fs');
const {resolve,sep}=require('node:path');
const root=resolve(__dirname,'..');
const common='<!doctype html><html data-j450-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/retail-bundle-v410.css"><link rel="stylesheet" href="/cinematic-workspace-v884.css"></head><body>';
const shell='<div class="shell j410-retail j361-shell premium-ui670 flow-ui700 flow-repair710 immersive-ui750 interactive-ui780 cinematic-ui800 flow-unified810 editorial-ui840" data-workspace="staff" data-screen="catalog"><main class="content" id="mainContent"><header class="topbar j311-topbar"><div class="top-title"><h1>Store</h1></div></header><div class="j361-workspace">';
const products=Array.from({length:9},(_,i)=>({id:'fixture-'+i,name:'Sample product '+(i+1),price:i+10,pack:'100 g',image:'/sample.svg'}));
const old= '<section data-immersive-stage750 class="immersive-stage750"><div data-immersive-slide750>'+products.slice(0,7).map(p=>'<button class="immersive-pack750" data-immersive-product750="'+p.id+'"><img src="/sample.svg" data-catalog-photo="1" data-product-id="'+p.id+'" data-product-pack="100 g" data-product-brand="Fixture"><span class="immersive-name750">'+p.name+'</span><strong>₱'+p.price+'.00</strong></button>').join('')+'</div></section>';
const catalog=common+shell+old+'</div></main></div><script type="module">'+
"import {mountScenes840,disposeScenes840} from '/scenes-v840.mjs';const products="+JSON.stringify(products)+";"+
'const cart=new Map();window.fixture={cart,checkouts:0,details:0,dispose:disposeScenes840};document.querySelectorAll("[data-immersive-product750]").forEach(b=>b.onclick=()=>window.fixture.details++);const adapter={products:()=>products,canShop:()=>true,cart:()=>[...cart].map(([id,qty])=>({...products.find(p=>p.id===id),qty})),add(lines){for(const l of lines){const q=(cart.get(l.id)||0)+l.qty;if(q<=0)cart.delete(l.id);else cart.set(l.id,q)}return {ok:true}},checkout(){window.fixture.checkouts++},views:()=>({back:"/sample.svg",side:"/sample.svg"})};mountScenes840(document.querySelector(".editorial-ui840"),{page:"catalog",canAnimate:()=>true,commerce:adapter});document.documentElement.dataset.ready="1";</script></body></html>';
const ops=common+shell.replace('data-screen="catalog"','data-screen="admin"')+'<section class="j458-actions"><div class="sectiontop"><h2>Quick actions</h2></div><div class="j311-launch-grid">'+Array.from({length:10},(_,i)=>'<button type="button" data-action="'+i+'">Action '+(i+1)+'</button>').join('')+'</div></section><section class="j458-worklist"><div class="sectiontop"><h2>Existing work form</h2></div><form id="fixture-form"><label>Quantity <input id="fixture-input" name="qty" value="17"></label><button>Save</button></form></section></div></main></div><script type="module">import {mountScenes840,disposeScenes840} from "/scenes-v840.mjs";window.fixture={clicks:0,saves:0,dispose:disposeScenes840};document.querySelectorAll("[data-action]").forEach(b=>b.onclick=()=>window.fixture.clicks++);document.getElementById("fixture-form").onsubmit=e=>{e.preventDefault();window.fixture.saves++};mountScenes840(document.querySelector(".editorial-ui840"),{page:"admin",canAnimate:()=>true});document.documentElement.dataset.ready="1";</script></body></html>';
const sample='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 260"><rect x="20" y="15" width="140" height="230" rx="12" fill="#ad342d"/><rect x="30" y="83" width="120" height="92" rx="8" fill="#f6cc60"/><text x="90" y="135" text-anchor="middle" font-size="20" font-family="Arial" fill="#29231e">SAMPLE</text></svg>';
async function run(browser,engine){
 const server=createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(p==='/'||p==='/ops'){res.setHeader('content-type','text/html');return res.end(p==='/'?catalog:ops)}if(p==='/sample.svg'){res.setHeader('content-type','image/svg+xml');return res.end(sample)}try{const path=resolve(root,'.'+p);assert.ok(path.startsWith(root+sep));res.setHeader('content-type',p.endsWith('.css')?'text/css':p.endsWith('.mjs')?'text/javascript':'application/octet-stream');res.end(readFileSync(path))}catch{res.statusCode=404;res.end()}});
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));const url='http://127.0.0.1:'+server.address().port;
 try{for(const viewport of [{width:360,height:800},{width:440,height:900},{width:768,height:900},{width:1280,height:900},{width:844,height:390}]){
  const page=await browser.newPage({viewport,reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.goto(url);await page.waitForFunction(()=>document.documentElement.dataset.ready==='1');
   const stage=page.locator('.ref841');assert.ok(await stage.isVisible());assert.ok(await page.locator('[data-immersive-stage750]').getAttribute('data-ref841-suspended')!==null);
   const arc=page.locator('.ref841-arc');await arc.focus();await page.keyboard.press('ArrowRight');
   await page.waitForFunction(()=>document.querySelector('.ref841-title')?.textContent==='Sample product 2');
   const spin=page.locator('.ref841-spin-area');await spin.focus();const before=await page.locator('.ref841-spin-img').evaluate(e=>e.style.transform);await page.keyboard.press('ArrowRight');assert.notEqual(await page.locator('.ref841-spin-img').evaluate(e=>e.style.transform),before);
   await page.getByRole('button',{name:'Add one Sample product 1',exact:true}).click();
   assert.equal(await page.evaluate(()=>window.fixture.cart.get('fixture-0')),1);
   const picks=page.locator('.j861-option');await picks.nth(0).click();await picks.nth(1).click();await picks.nth(2).click();
   const submit=page.locator('.j861-bundle-submit');assert.ok(await submit.isEnabled());await submit.click();
   assert.equal(await page.evaluate(()=>[...window.fixture.cart.values()].reduce((a,b)=>a+b,0)),4);
   assert.ok((await page.locator('.j861-nav-cart').textContent()).includes('4'));
   await page.locator('.j861-rail').focus();await page.keyboard.press('End');
   await page.waitForFunction(()=>document.querySelector('.j861-ruler')?.value==='8');
   assert.equal(await page.locator('.j861-readout strong').textContent(),'Sample product 9');
   await page.locator('.j861-faq summary').first().click();assert.ok(await page.locator('.j861-faq details').first().evaluate(e=>e.open));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'document has horizontal overflow');
   await page.locator('.j861-nav-cart').click();assert.equal(await page.evaluate(()=>window.fixture.checkouts),1);
   await page.locator('.ref841-exit').click();assert.ok(!(await stage.isVisible()));assert.equal(await page.locator('[data-immersive-stage750]').getAttribute('data-ref841-suspended'),null);
   await page.locator('.ref841-launch').click();assert.ok(await stage.isVisible());
   await page.evaluate(()=>window.fixture.dispose());assert.equal(await page.locator('.ref841').count(),0);
   await page.goto(url+'/ops');await page.waitForFunction(()=>document.documentElement.dataset.ready==='1');
   const rail=page.locator('.j311-launch-grid');assert.ok(await rail.getAttribute('data-cine-rail884')!==null);assert.ok(await rail.evaluate(e=>e.scrollWidth>e.clientWidth));
   await rail.focus();await page.keyboard.press('End');await page.waitForFunction(()=>{const r=document.querySelector('.j311-launch-grid');return r.scrollLeft>=r.scrollWidth-r.clientWidth-4});
   await page.locator('[data-action="9"]').click();assert.equal(await page.evaluate(()=>window.fixture.clicks),1);
   assert.equal(await page.locator('#fixture-input').inputValue(),'17');await page.locator('#fixture-input').fill('22');await page.locator('#fixture-form button').click();assert.equal(await page.evaluate(()=>window.fixture.saves),1);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));assert.deepEqual(errors,[]);
   console.log(engine+' '+viewport.width+'x'+viewport.height+' cinematic commerce and preserved operational actions passed');
  }finally{await page.close()}
 }}finally{await new Promise(ok=>server.close(ok))}
}
module.exports={run};
