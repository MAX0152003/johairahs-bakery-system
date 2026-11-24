'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=pathFromRoot=>fs.readFileSync(path.resolve(__dirname,'..',pathFromRoot),'utf8');
test('Render app keeps the existing public URL and uses Vercel search during 503 cold starts',()=>{
 const code=read('product-assist.js');
 assert.match(code,/const publicSearchBackend='https:\/\/johairahs-bakery-ai-preview\.onrender\.com'/);
 assert.match(code,/const publicSearchBackup='https:\/\/johairahs-bakery-system\.vercel\.app'/);
 assert.match(code,/renderApiCoolingUntil=Date\.now\(\)\+90000/);
 assert.match(code,/staticRender\?\(cooling\?\[backup,render,render\]:\[render,backup,render,render\]\)/);
 assert.match(code,/\['source_timeout','source_unavailable','rate_limited'\]/);
 assert.match(code,/Search API returned HTML, not JSON/);
 assert.match(code,/signal\?\.aborted/);
});
test('Cross-origin failover has CORS headers on each existing Vercel product API',()=>{
 for(const file of ['api/public-search.js','api/public-image.js','api/resolve-image.js']){
  const code=read(file);
  assert.match(code,/Access-Control-Allow-Origin','\*'/,file+' must permit read-only, credentialless CORS');
 }
});
test('Missing public images retry a second safe provider after a cold-start 503',()=>{
 const code=read('automatic-public-images.js');
 assert.match(code,/johairahs-bakery-ai-preview\.onrender\.com/);
 assert.match(code,/johairahs-bakery-system\.vercel\.app/);
 assert.match(code,/backup,render/);
 assert.match(code,/setTimeout\(resolve,1800\)/);
 assert.match(code,/image_match_basis/);
});
test('PWA installs new search/auto-photo scripts on all screen sizes',()=>{
 const html=read('index.html'),sw=read('sw.js');
 const build=html.match(/app-build" content="(\d+)"/)?.[1];assert.ok(Number(build)>=81);
 assert.ok(html.includes("/app.js?v="+build));
 assert.match(html,/automatic-public-images\.js\?v=81/);
 assert.ok(sw.includes("johairahs-shell-v"+build));
 assert.match(sw,/automatic-public-images\.js\?v=81/);
});
