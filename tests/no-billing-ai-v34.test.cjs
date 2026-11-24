'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const source=f=>fs.readFileSync(path.join(root,f),'utf8');
const invoke=async fn=>{
 return new Promise((resolve,reject)=>{
  const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(body=''){let json;try{json=JSON.parse(String(body))}catch{json={raw:String(body)}}resolve({status:this.statusCode,body:json})}};
  Promise.resolve(fn({method:'POST',headers:{},body:{}},res)).catch(reject);
 });
};
test('free AI mode is pinned in both server and browser',()=>{
 const settings=require('../api/free-ai-policy.js');
 assert.equal(settings.FREE_AI_ONLY,true);
 assert.equal(settings.hostedGenerativeAI,false);
 assert.match(source('free-ai-mode.js'),/JOHAIRAH_FREE_AI_ONLY=true/);
});
test('OpenAI and Gemini vision requests never run regardless of keys',async()=>{
 const old={openai:process.env.OPENAI_API_KEY,gemini:process.env.GEMINI_API_KEY,fetch:global.fetch};
 process.env.OPENAI_API_KEY='FAKE_TEST_KEY';
 process.env.GEMINI_API_KEY='FAKE_TEST_KEY';
 global.fetch=()=>{throw Error('paid network request should never occur')};
 try{
  const vision=await invoke(require('../api/vision-search.js'));
  assert.equal(vision.status,503);
  assert.equal(vision.body.free_ai_only,true);
  const team=await invoke(require('../api/ai-workforce.js'));
  assert.equal(team.status,503);
  assert.equal(team.body.free_ai_only,true);
 }finally{
  global.fetch=old.fetch;
  if(old.openai===undefined)delete process.env.OPENAI_API_KEY;else process.env.OPENAI_API_KEY=old.openai;
  if(old.gemini===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=old.gemini;
 }
});
test('public reference search cannot enable paid providers',()=>{
 assert.match(source('api/public-search.js'),/if\(!FREE_AI_ONLY\s*&&\s*process\.env\.ENABLE_PAID_SEARCH/);
});
test('browser uses local scan and does not load Gemini edge AI helper',()=>{
 const html=source('index.html');
 assert.ok(html.includes('/free-ai-mode.js'));
 assert.ok(!html.includes('<script type="module" src="/gemini-lookup.js'));
 assert.match(source('app.js'),/if\(window\.JOHAIRAH_FREE_AI_ONLY\)return false/);
 assert.ok(source('app.js').includes('recognizeLabel(image)'));
});
