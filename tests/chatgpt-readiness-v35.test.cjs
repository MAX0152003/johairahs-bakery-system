'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const readiness=require('../api/chatgpt-readiness.js');
function request(method='GET'){
 return new Promise((resolve,reject)=>{
  const res={statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v},end(body=''){resolve({status:this.statusCode,body:JSON.parse(String(body))})}};
  Promise.resolve(readiness({method,headers:{}},res)).catch(reject);
 });
}
test('ChatGPT is correctly marked unconnected without approval',async()=>{
 const old=process.env.OPENAI_SIWC_CLIENT_ID;
 delete process.env.OPENAI_SIWC_CLIENT_ID;
 try{
  const r=await request();
  assert.equal(r.status,200);
  assert.equal(r.body.connection_available,false);
  assert.equal(r.body.plan_usage_active,false);
  assert.equal(r.body.no_api_billing,true);
  assert.equal(r.body.status,'awaiting_openai_approval');
 }finally{if(old!==undefined)process.env.OPENAI_SIWC_CLIENT_ID=old}
});
test('Even an approved client ID does not falsely claim plan access',async()=>{
 const old=process.env.OPENAI_SIWC_CLIENT_ID;
 process.env.OPENAI_SIWC_CLIENT_ID='oaiapp_test_not_real';
 try{
  const r=await request();
  assert.equal(r.body.connection_available,false);
  assert.equal(r.body.plan_usage_active,false);
  assert.equal(r.body.status,'client_id_received_integration_not_yet_active');
  assert.ok(!JSON.stringify(r.body).includes('oaiapp_test_not_real'));
 }finally{if(old===undefined)delete process.env.OPENAI_SIWC_CLIENT_ID;else process.env.OPENAI_SIWC_CLIENT_ID=old}
});
test('Status endpoint is read-only',async()=>{
 const r=await request('POST');
 assert.equal(r.status,405);
});
