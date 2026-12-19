// Read-only synthetic review transport. This module contains no backend URL or token.
const USER_OWNER='317b3df2-5f20-4bea-b016-0b1b746a0011';
const USER_STAFF='317b3df2-5f20-4bea-b016-0b1b746a0012';
const P1='f013c794-6d4a-4f7e-bd59-7ab4ec16a7a1';
const P2='317b3df2-5f20-4bea-b016-0b1b746a0022';
const P3='317b3df2-5f20-4bea-b016-0b1b746a0023';
const SUPPLIER='317b3df2-5f20-4bea-b016-0b1b746a0031';
const DRAFT='317b3df2-5f20-4bea-b016-0b1b746a0032';
const POSTED='317b3df2-5f20-4bea-b016-0b1b746a0033';
const DAY='2026-12-19';
const DATE=DAY+'T07:00:00Z';
const image='/catalog-repaired-assets/'+P1+'-fda4e09bc46f.webp';
const clone=x=>JSON.parse(JSON.stringify(x));
const W='Private design review: writes are disabled. No store data was changed.';
const fail=()=>({data:null,error:{message:W}});
const products=[
 {id:P1,name:'Royal Tru-Orange Mini 180 mL',brand:'Royal',sku:'DEMO-180',barcode:'4006381333931',category:'Drinks',pack_size:'180 mL',unit:'piece',selling_price:25,active:true,image_url:image,image_url_locked:true,created_at:DATE},
 {id:P2,name:'Red Bean Bread',brand:'Johairah’s',sku:'DEMO-BREAD',barcode:'5901234123457',category:'Bread & Bakery',pack_size:'1 pc',unit:'piece',selling_price:18,active:true,created_at:DATE},
 {id:P3,name:'Orange Soda 330 mL',brand:'Sample',sku:'DEMO-SODA',barcode:'1234567890128',category:'Drinks',pack_size:'330 mL',unit:'piece',selling_price:36,active:true,created_at:DATE}];
const team=[{user_id:USER_OWNER,full_name:'Sample Owner',role:'owner',active:true,created_at:DATE},{user_id:USER_STAFF,full_name:'Sample Staff',role:'staff',active:true,created_at:DATE}];
const stock=[{product_id:P1,on_hand:17},{product_id:P2,on_hand:3}];
const purchases=[{id:DRAFT,supplier_id:SUPPLIER,invoice_no:'DEMO-101',purchased_on:DAY,created_at:DATE,status:'draft',total_cost:500,ocr_text:'Red Bean Bread 3 cases line total ₱300.00\nOrange Soda 330 mL line total ₱200.00'},{id:POSTED,supplier_id:SUPPLIER,invoice_no:'DEMO-100',purchased_on:DAY,created_at:DATE,status:'posted',total_cost:864}];
const rows={products,profiles:team,stock_balances:stock,product_costs:[{product_id:P1,avg_unit_cost:18}],suppliers:[{id:SUPPLIER,name:'Sample Wholesale',phone:'',notes:'Fictional supplier'}],purchases,purchase_items:[{id:'sample-item',purchase_id:POSTED,product_id:P1,quantity:48,line_cost:864,created_at:DATE}],packaging_rules:[{product_id:P2,outer_name:'case',per_outer:12,per_inner:1,inner_name:'piece',unit_name:'piece'},{product_id:P3,outer_name:'case',per_outer:24,per_inner:1,inner_name:'piece',unit_name:'piece'}],staff_price_estimates:[]};
export function fixtureState(role='owner'){
 const who=team.find(x=>x.role===role)||team[0];
 return clone({user:{id:who.user_id,email:'review@example.invalid'},profile:who,products,stock,suppliers:role==='owner'?rows.suppliers:[],costs:role==='owner'?rows.product_costs:[],purchases:role==='owner'?purchases:[],purchaseItems:role==='owner'?rows.purchase_items:[],packagingRules:role==='owner'?rows.packaging_rules:[],team:role==='owner'?team:[],selectedPurchase:role==='owner'?DRAFT:null,cacheAsOf:Date.now()});
}
export function fixtureDatabase(getRole=()=> 'owner'){
 const readOnlyStaff=new Set(['products','product_photos','stock_balances','brand_product_reference','sales','sale_items','sale_refunds','sale_refund_items','staff_price_estimates']);
 function from(name){
  const visible=getRole()==='owner'||readOnlyStaff.has(name);
  let result=visible?clone(rows[name]||[]):[],write=false,wantOne=false;
  const chain={select(){return chain},eq(k,v){result=result.filter(x=>x[k]===v);return chain},neq(k,v){result=result.filter(x=>x[k]!==v);return chain},is(k,v){return chain.eq(k,v)},in(k,v){result=result.filter(x=>v.includes(x[k]));return chain},limit(n){result=result.slice(0,n);return chain},order(){return chain},gte(){return chain},lte(){return chain},lt(){return chain},gt(){return chain},or(){return chain},range(a,b){result=result.slice(a,b+1);return chain},maybeSingle(){wantOne=true;return chain},single(){wantOne=true;return chain},update(){write=true;return chain},insert(){write=true;return chain},upsert(){write=true;return chain},delete(){write=true;return chain},then(ok,bad){return Promise.resolve(write?fail():{data:wantOne?result[0]??null:result,error:null}).then(ok,bad)}};
  return chain;
 }
 const channel={on(){return channel},subscribe(){return channel},unsubscribe(){return Promise.resolve()}};
 return {from,rpc(name){if(name==='refund_code_status')return Promise.resolve({data:{configured:false},error:null});return Promise.resolve(fail())},auth:{getSession:async()=>({data:{session:null},error:null}),getUser:async()=>({data:{user:null},error:null}),signOut:async()=>({error:null}),startAutoRefresh(){},stopAutoRefresh(){}},storage:{from(){return {getPublicUrl:()=>({data:{publicUrl:''}}),upload:async()=>fail(),remove:async()=>fail(),createSignedUrl:async()=>fail()}}},functions:{invoke:async()=>fail()},channel:()=>channel,removeChannel:async()=>null};
}
// Only the review page import map resolves the SDK to this no-network adapter.
export function createClient(){return fixtureDatabase(()=> 'staff');}
