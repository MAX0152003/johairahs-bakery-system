/** Isolated Edge Function contract tests. No real Gemini key, Supabase account, or paid calls. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
let ts;
try { ts = require('typescript'); }
catch { ts = require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript'); }
const source = fs.readFileSync(path.resolve(__dirname,'../supabase/functions/product-search/index.ts'),'utf8');
let js = ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},reportDiagnostics:true});
assert.equal(js.diagnostics.length,0,'TypeScript syntax');
js=js.outputText.replace(/^import .*?;\s*$/gm,'');
const env=new Map([['SUPABASE_URL','https://example.supabase.co'],['SUPABASE_ANON_KEY','sb_publishable_testing']]);
let handler, quotaError=null, calls=0, geminiInput;
const ctx={
 Deno:{env:{get:name=>env.get(name)},serve(fn){handler=fn}},
 createClient:()=>({auth:{getUser:async()=>({data:{user:{id:'u1'}},error:null})},from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:{active:true,role:'staff'},error:null})}),rpc:async()=>({data:true,error:quotaError})}),
 fetch:async(url,args)=>{calls++;geminiInput=JSON.parse(args.body);return new Response(JSON.stringify({candidates:[{content:{parts:[{text:'PRODUCT: Coke Mismo 290mL\nPHP PRICE: unavailable'}]},groundingMetadata:{groundingChunks:[{web:{uri:'https://example.org/product',title:'Sample retailer'}},{web:{uri:'javascript:alert(1)',title:'Dangerous'}}]}}]}),{status:200,headers:{'Content-Type':'application/json'}})},
 Request,Response,Headers,URL,Date,AbortSignal,console,
};
vm.runInNewContext(js,ctx,{timeout:1000});
assert.equal(typeof handler,'function');
(async()=>{
 const origin='https://johairahs-bakery-system.vercel.app';
 const options=await handler(new Request('https://example.supabase.co/functions/v1/product-search',{method:'OPTIONS',headers:{Origin:origin,'Access-Control-Request-Method':'POST'}}));
 assert.equal(options.status,204);assert.equal(options.headers.get('access-control-allow-origin'),origin);
 const denied=await handler(new Request('https://example.supabase.co/functions/v1/product-search',{method:'OPTIONS',headers:{Origin:'https://evil.example'}}));
 assert.equal(denied.status,403);
 const notSigned=await handler(new Request('https://example.supabase.co/functions/v1/product-search',{method:'POST',headers:{Origin:origin},body:'{}'}));
 assert.equal(notSigned.status,401);
 const noKey=await handler(new Request('https://example.supabase.co/functions/v1/product-search',{method:'POST',headers:{Origin:origin,Authorization:'Bearer validjwt'},body:'{}'}));
 assert.equal(noKey.status,503);
 env.set('GEMINI_API_KEY','fake-testing-not-a-real-secret');
 const authorizedHeaders={Origin:origin,Authorization:'Bearer validjwt','Content-Type':'application/json'};
 const badBody=await handler(new Request('https://example.supabase.co/functions/v1/product-search',{method:'POST',headers:authorizedHeaders,body:JSON.stringify({query:'Coke',imageBase64:'longbutbad',mimeType:'image/gif'})}));
 assert.equal(badBody.status,400);
 const good=await handler(new Request('https://example.supabase.co/functions/v1/product-search',{method:'POST',headers:authorizedHeaders,body:JSON.stringify({query:'Coke Mismo 290ml'})}));
 assert.equal(good.status,200);
 const data=await good.json();
 assert.equal(data.model,'gemini-2.5-flash');
 assert.equal(data.sources.length,1);assert.equal(data.sources[0].url,'https://example.org/product');
 assert.equal(data.groundingChunks.length,1);assert.ok(data.text.includes('Coke Mismo'));
 assert.equal(geminiInput.tools[0].googleSearch!==undefined,true);
 assert.equal(calls,1);
 quotaError={message:'AI search hourly limit reached'};
 const limited=await handler(new Request('https://example.supabase.co/functions/v1/product-search',{method:'POST',headers:authorizedHeaders,body:JSON.stringify({query:'Coke'})}));
 assert.equal(limited.status,429);
 console.log('Gemini Edge mock contract tests passed (CORS, auth, secret, limits, grounded sources).');
})().catch(error=>{console.error(error);process.exit(1)});