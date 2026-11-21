/** Contract tests for protected Gemini proxy. No API key, network, or billing calls. */
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
let ts;
try {ts=require('typescript')} catch {ts=require('/opt/nvm/versions/node/v22.16.0/lib/node_modules/typescript')}
const source=fs.readFileSync(path.resolve(__dirname,'../supabase/functions/product-search/index.ts'),'utf8');
const transpiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext},reportDiagnostics:true});
assert.equal(transpiled.diagnostics.length,0);
const js=transpiled.outputText.replace(/^import .*?;\s*$/gm,'');
const env=new Map([['SUPABASE_URL','https://example.supabase.co'],['SUPABASE_ANON_KEY','sb_publishable_testing']]);
let handler,quotaError=null,mode='ok',calls=[];
const fakeFetch=async(url,args)=>{
 const payload=JSON.parse(args.body);
 calls.push({url,payload});
 if(mode==='grounding429' && payload.tools?.length)
   return new Response(JSON.stringify({error:{status:'RESOURCE_EXHAUSTED',message:'Google Search grounding not available on free tier'}}),{status:429,headers:{'Content-Type':'application/json'}});
 if(mode==='model404' && url.includes('gemini-3.5-flash-lite'))
   return new Response(JSON.stringify({error:{status:'NOT_FOUND',message:'Model unavailable'}}),{status:404,headers:{'Content-Type':'application/json'}});
 const groundingChunks=payload.tools?.length ? [{web:{uri:'https://example.org/verified',title:'Sample'}},{web:{uri:'javascript:alert(1)',title:'Invalid'}}] : [];
 return new Response(JSON.stringify({candidates:[{content:{parts:[{text:'PRODUCT: Coke Mismo 290mL\\nPHP PRICE: unavailable'}]},groundingMetadata:{groundingChunks}}]}),{status:200,headers:{'Content-Type':'application/json'}});
};
const ctx={
 Deno:{env:{get:n=>env.get(n)},serve(fn){handler=fn}},
 createClient:()=>({
  auth:{getUser:async()=>({data:{user:{id:'u1'}},error:null})},
  from:()=>({select(){return this},eq(){return this},maybeSingle:async()=>({data:{active:true,role:'staff'},error:null})}),
  rpc:async()=>({data:true,error:quotaError})
 }),
 fetch:fakeFetch,Request,Response,Headers,URL,Date,AbortSignal,console
};
vm.runInNewContext(js,ctx,{timeout:1500});
assert.equal(typeof handler,'function');
const origin='https://johairahs-bakery-system.vercel.app';
const endpoint='https://example.supabase.co/functions/v1/product-search';
const headers={Origin:origin,Authorization:'Bearer validjwt','Content-Type':'application/json'};
const search=(query)=>handler(new Request(endpoint,{method:'POST',headers,body:JSON.stringify({query})}));
(async()=>{
 const options=await handler(new Request(endpoint,{method:'OPTIONS',headers:{Origin:origin}}));
 assert.equal(options.status,204);
 assert.equal(options.headers.get('Access-Control-Allow-Origin'),origin);
 const denied=await handler(new Request(endpoint,{method:'OPTIONS',headers:{Origin:'https://evil.example'}}));
 assert.equal(denied.status,403);
 const missing=await search('Coke');
 assert.equal(missing.status,503);
 env.set('GEMINI_API_KEY','mock-key-not-a-real-secret');

 // Without a paid Grounding opt-in, a normal search uses Gemini without Google Search.
 calls=[]; mode='ok';
 const basic=await search('Coke Mismo');
 assert.equal(basic.status,200);
 const basicData=await basic.json();
 assert.equal(basicData.model,'gemini-3.5-flash-lite');
 assert.equal(basicData.sources.length,0);
 assert.equal(basicData.grounded,false);
 assert.match(basicData.warning,/Live Google Search is off/);
 assert.equal(calls.length,1);
 assert.equal(calls[0].payload.tools,undefined);

 // When Grounding is explicitly enabled, HTTP 429 for free-tier search must
 // transparently fall back to identification without search or invented prices.
 env.set('GEMINI_GROUNDING_ENABLED','true');
 calls=[]; mode='grounding429';
 const recovered=await search('Pancit Canton');
 assert.equal(recovered.status,200);
 const recoveredData=await recovered.json();
 assert.equal(calls.length,2);
 assert.ok(calls[0].payload.tools?.[0]?.googleSearch);
 assert.equal(calls[1].payload.tools,undefined);
 assert.equal(recoveredData.grounded,false);
 assert.match(recoveredData.warning,/Live Google Search is off/);

 // Verified grounding when project is eligible.
 calls=[]; mode='ok';
 const grounded=await search('Coke');
 assert.equal(grounded.status,200);
 const groundedData=await grounded.json();
 assert.equal(groundedData.grounded,true);
 assert.equal(groundedData.sources.length,1);
 assert.equal(groundedData.sources[0].url,'https://example.org/verified');

 // Model-not-found fallback works independently of Grounding billing.
 env.delete('GEMINI_GROUNDING_ENABLED');
 calls=[]; mode='model404';
 const model=await search('Coke');
 assert.equal(model.status,200);
 assert.equal((await model.json()).model,'gemini-3.1-flash-lite');
 assert.equal(calls.length,2);

 quotaError={message:'AI search hourly limit reached'};
 const limited=await search('Coke');
 assert.equal(limited.status,429);
 console.log('Gemini Edge tests passed: auth, CORS, no-key, free-tier default, 429 fallback, grounded sources, model fallback, quota.');
})().catch(e=>{console.error(e);process.exit(1)});
