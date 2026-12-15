// Run with NODE_PATH pointing to Playwright and Chromium. All evidence is synthetic.
const assert=require('node:assert/strict');
const {readFile}=require('node:fs/promises');
const {createServer}=require('node:http');
const {resolve,extname}=require('node:path');
const {chromium}=require('playwright-core'), pack=require('@sparticuz/chromium');
const pub=resolve(__dirname,'../public');
const types={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
(async()=>{
 const html=await readFile(resolve(pub,'index.html'),'utf8');
 const css=html.replace(/<template id="retail-style-source-manifest">[\s\S]*?<\/template>/,'').match(/<link rel="stylesheet"[^>]*>/g).join('');
 const fixture='<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1">'+css+'</head><body><main id="fixture"></main></body></html>';
 const server=createServer(async(req,res)=>{
  try{
   const path=new URL(req.url,'http://localhost').pathname;
   if(path==='/fixture')return res.writeHead(200,{'content-type':'text/html'}).end(fixture);
   const file=resolve(pub,'.'+decodeURIComponent(path));
   assert(file.startsWith(pub+'/'));
   const bytes=await readFile(file);
   res.writeHead(200,{'content-type':types[extname(file)]??'application/octet-stream'}).end(bytes);
  }catch{res.writeHead(404).end();}
 });
 let browser;
 try{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const base='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({executablePath:await pack.executablePath(),args:pack.args,headless:true});
  const context=await browser.newContext({reducedMotion:'reduce',serviceWorkers:'block'});
  await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
  const page=await context.newPage(), errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const receipt={reference:'1000000000123',amount_cents:1250,verified_payment:true};
  const cases=[
   ['recorded',{},'Not claimed','Verified received',true],
   ['already_claimed',{},'Already claimed','Verified received',false],
   ['reserved',{},'Claim in progress','Not verified',false],
   ['recorded',{verified_payment:false},'Not claimed','Not verified',true],
   ['recorded',{receipt_amount_mismatch:true},'Not claimed','Review payment evidence',false],
   ['recorded_claim',{verified_payment:false},'Claim recorded','Not verified',false]
  ];
  let passes=0;
  for(const width of [320,1280])for(const theme of ['light','dark'])for(const [status,extra,title,payment,claimable] of cases){
   await page.setViewportSize({width,height:800});
   await page.goto(base+'/fixture');
   await page.evaluate(async({theme,result})=>{
    document.documentElement.dataset.j450Theme=theme;
    const {gcashPage,mountGCash}=await import('/gcash-v103.js');
    document.querySelector('#fixture').innerHTML=gcashPage(false,'staff');
    window.fixtureCalls=[];
    const db={
     from(){return {select(){return this},async single(){return {data:null,error:null}}}},
     async rpc(name,params){
      window.fixtureCalls.push({name,commit:params.p_commit});
      if(name!=='gcash_check_receipt_v168'||params.p_commit!==false)throw Error('Unexpected fixture RPC');
      return {data:result,error:null};
     }
    };
    mountGCash({db,isOwner:false,userId:'synthetic-staff',workspace:'staff'});
   },{theme,result:{...receipt,...(status==='reserved'?{verified_payment:false}:{}),...extra,status}});
   const form=page.locator('#gcVerify');
   await form.locator('[name=ref]').fill(receipt.reference);
   await form.locator('[name=amount]').fill('12.50');
   await form.locator('[name=time]').fill('2026-12-15T13:00');
   await form.evaluate(el=>el.requestSubmit());
   const dialog=page.locator('#gcResultDialog');
   try{await dialog.waitFor({state:'visible',timeout:5000});}catch(error){
    console.error(await page.evaluate(()=>({invalid:[...document.querySelectorAll('#gcVerify input:invalid')].map(el=>el.name),notice:document.querySelector('#gcNotice')?.textContent,calls:window.fixtureCalls})),errors);
    throw error;
   }
   assert.equal(await dialog.locator('#gcResultTitle').textContent(),title);
   assert.equal(await dialog.locator('.gc-payment-state strong').textContent(),payment);
   assert.equal(await dialog.locator('#gcMarkClaimed').count(),Number(claimable));
   assert.equal(await dialog.locator('.receipt-outcome860').count(),0);
   const rect=await dialog.boundingBox();
   assert.ok(rect&&rect.x>=-1&&rect.x+rect.width<=width+1,JSON.stringify(rect));
   assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+2),'Dialog contents overflow horizontally');
   assert.deepEqual(await page.evaluate(()=>window.fixtureCalls),[{name:'gcash_check_receipt_v168',commit:false}]);
   await page.keyboard.press('Escape');
   await dialog.waitFor({state:'hidden'});
   passes++;
  }
  assert.deepEqual(errors,[]);
  console.log('GCash result: '+passes+' Chromium combinations passed; no commit calls.');
 }finally{
  await browser?.close();
  await new Promise(ok=>server.close(ok));
 }
})().catch(error=>{console.error(error);process.exitCode=1});
