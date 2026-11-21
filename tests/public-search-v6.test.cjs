const assert = require('node:assert/strict');
const handler=require('../api/public-search.js');
const {parsePinoyPriceList,merge,score,firstSize}=handler._test;
const sample=`<figure><table><tbody><tr><th>Product</th><th>Pack Qty</th><th>Wholesale Cost</th><th>Suggested SRP</th></tr>
<tr><td>Lucky Me! Pancit Canton Original (60g)</td><td>24</td><td>₱14.50</td><td>₱18.00</td></tr>
<tr><td>Coca-Cola Mismo (295ml)</td><td>24</td><td>₱16.50</td><td>₱22.00</td></tr>
<tr><td>Unrelated</td><td>10</td><td>₱15.00</td><td>₱30.00</td></tr></tbody></table></figure>`;
assert.equal(parsePinoyPriceList(sample,'Pancit Canton').length,1);
assert.equal(parsePinoyPriceList(sample,'Pancit Canton')[0].public_price.price,18);
assert.equal(parsePinoyPriceList(sample,'Pancit Canton')[0].quantity,'60g');
assert.equal(parsePinoyPriceList(sample,'Coca-Cola')[0].public_price.price,22);
assert.equal(parsePinoyPriceList(sample,'Unknown').length,0);
assert.equal(firstSize('Sample 250 ml Bottle'),'250 ml');
assert(score('Lucky Me Canton Original 60g','lucky me canton')>100);
const a={code:'4801234567890',product_name:'Sample Biscuit',quantity:'40g',image_url:'',public_price:null};
const b={code:'4801234567890',product_name:'Sample Biscuit',quantity:'40g',image_url:'https://example.com/img.png',public_price:{kind:'suggested',price:15}};
assert.equal(merge([a,b],'Sample Biscuit').length,1);
assert.equal(merge([a,b],'Sample Biscuit')[0].public_price.price,15);
async function call(q){const res={headers:{},statusCode:200,setHeader(k,v){this.headers[k]=v},end(s){this.body=JSON.parse(s)}};await handler({method:'GET',query:{q},headers:{}},res);return res;}
const originalFetch=global.fetch;
global.fetch=async url=>{
 if(String(url).includes('pinoynegosyo'))return {ok:true,text:async()=>sample};
 if(String(url).includes('prices.openfoodfacts'))return {ok:true,json:async()=>({items:[]})};
 throw Error('OFF blocked');
};
call('Pancit Canton').then(result=>{
 assert.equal(result.statusCode,200);
 assert.equal(result.body.products.length,1);
 assert.equal(result.body.products[0].public_price.kind,'suggested');
 assert.equal(result.body.products[0].public_price.source,'PinoyNegosyo');
 assert(result.body.products[0].source_url.startsWith('https://'));
 console.log('V6 public references: Pinoy fallback, weight and price provenance PASSED');
}).catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{global.fetch=originalFetch});
