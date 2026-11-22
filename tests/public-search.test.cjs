const assert=require('node:assert/strict');
const handler=require('../api/public-search.js');
async function call(q,method='GET'){
 const r={headers:{},statusCode:200,setHeader(k,v){this.headers[k]=v},end(s){this.body=JSON.parse(s)}};
 await handler({method,query:{q}},r);return r;
}
(async()=>{
 let res=await call('x');assert.equal(res.statusCode,400);
 res=await call('valid query','POST');assert.equal(res.statusCode,405);
 global.fetch=async url=>({ok:true,json:async()=>url.includes('prices.openfoodfacts.org')?{items:[{product:{code:'12345678'},currency:'PHP',price:28.5,price_per:'UNIT',date:'2025-09-03',location:{osm_name:'Test market'}}]}:{products:[{code:'12345678',product_name:'Sample Crackers',brands:'Sample',quantity:'30 g',image_url:'https://images.openfoodfacts.org/images/products/example.jpg'},{code:'00000000',product_name:'Sample Crackers Variety',brands:'Sample',quantity:'50 g',image_url:'javascript:evil()'}]}});
 res=await call('Sample Crackers');assert.equal(res.statusCode,200);assert.equal(res.body.products[0].public_price.price,28.5);assert.equal(res.body.products[1].image_url,'');
 assert.equal(res.body.products[0].public_price.currency,'PHP');console.log('public search API tests passed')
})().catch(e=>{console.error(e);process.exit(1)});
