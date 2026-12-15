import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const code=app.slice(app.indexOf('function stockAdjustmentValues('),app.indexOf('function stockCountPanel('));
const names=['state','productBy','owner','html','luxeDialog980','task','db','errorMsg','warn','load'];
function fixture({offline=false,fail=false,staff=false,delay=false}={}){
 const state={user:{id:'owner'},offline,stock:[{product_id:'p1',on_hand:12}]};
 const form={elements:{adjustment:{value:'-2'},reason:{value:' Damaged pack '}}},alert={hidden:true};
 const submit={},cancel={},close={},calls=[],notices=[],handlers={};let waiting,body;
 form.querySelector=x=>x==='[type=submit]'?submit:x==='[role=alert]'?alert:cancel;
 const dialog={querySelector:x=>x==='form'?form:close,addEventListener:(n,fn)=>{handlers[n]=fn;},close:()=>{dialog.closed=true}};
 let taskEnded;
 const make=new Function(...names,code+';return {stockAdjustmentValues,openStockAdjustment};');
 const ctrl=make(state,id=>id==='p1'?{id,name:'Sample product'}:null,()=>!staff,x=>String(x),
  (label,markup,bind)=>{body=markup;bind(dialog,()=>{},()=>true)},
  fn=>{taskEnded=fn();return taskEnded;},
  {rpc:(name,params)=>{calls.push({name,params});if(delay)return new Promise(resolve=>{waiting=resolve;});return Promise.resolve({error:fail?'Request could not be confirmed.':null});}},
  String,x=>notices.push(x),async()=>{});
 return {ctrl,form,alert,submit,cancel,close,calls,notices,handlers,dialog,get body(){return body},finish:()=>waiting({error:null}),done:()=>taskEnded};
}
test('stock adjustment validates signed decimal whole units and trims the reason',()=>{
 const {stockAdjustmentValues}=fixture().ctrl;
 assert.deepEqual(stockAdjustmentValues('+5',' Display stock '),{delta:5,reason:'Display stock'});
 assert.deepEqual(stockAdjustmentValues(' -2 ','Damaged'),{delta:-2,reason:'Damaged'});
 for(const n of ['','0','-0','2e1','0x10','1.2','2147483648','--2','Infinity'])assert.throws(()=>stockAdjustmentValues(n,'valid'));
 assert.throws(()=>stockAdjustmentValues('2','   '));
});
test('adjustment stays bound to the chosen product and cannot submit twice while pending',async()=>{
 const f=fixture({delay:true});f.ctrl.openStockAdjustment('p1');
 assert.match(f.body,/Last loaded stock: 12/);
 const event={preventDefault(){}};
 f.form.onsubmit(event);f.form.onsubmit(event);
 assert.equal(f.submit.disabled,true);
 assert.deepEqual(f.calls,[{name:'adjust_stock',params:{p_product_id:'p1',p_delta:-2,p_reason:'Damaged pack'}}]);
 let prevented=false;f.handlers.cancel({preventDefault(){prevented=true;}});assert.equal(prevented,true);
 f.finish();await f.done();
 assert.equal(f.dialog.closed,true);
});
test('failed save stays visible and does not repeat; offline and Staff cannot open',async()=>{
 const f=fixture({fail:true});f.ctrl.openStockAdjustment('p1');f.form.onsubmit({preventDefault(){}});await f.done();
 f.form.onsubmit({preventDefault(){}});
 assert.equal(f.calls.length,1);assert.equal(f.dialog.closed,undefined);assert.equal(f.alert.hidden,false);
 assert.match(f.alert.textContent,/Refresh inventory and check the result/);
 for(const state of [{offline:true},{staff:true}]){
  const g=fixture(state);g.ctrl.openStockAdjustment('p1');assert.equal(g.body,undefined);
 }
});
