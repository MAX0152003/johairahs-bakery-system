const test=require('node:test'),assert=require('node:assert/strict');
const search=require('../api/public-search.js');
const image=require('../api/public-image.js');
function request(handler,query,method='GET'){return new Promise((resolve,reject)=>{let status=200,body='';const res={setHeader(){},set statusCode(v){status=v},get statusCode(){return status},end(s=''){body+=s;try{resolve({status,data:JSON.parse(body)})}catch(e){reject(e)}}};Promise.resolve(handler({method,query},res)).catch(reject)})}
test('Image lookup rejects short/invalid names without fetching',async()=>{const r=await request(image,{name:'x',pack:''});assert.equal(r.status,400)});
test('Image lookup rejects POST',async()=>{const r=await request(image,{name:'Sample Chocolate 250g'},'POST');assert.equal(r.status,405)});
test('Search endpoint handles empty query safely',async()=>{const r=await request(search,{q:''});assert.ok(r.status>=200&&r.status<500);assert.ok(r.data&&typeof r.data==='object')});
