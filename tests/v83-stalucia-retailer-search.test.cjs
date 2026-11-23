'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {staLuciaSearch,staLuciaListings,staLuciaProduct,structured}=require('../lib/stalucia-search.js');
const photo='https://media.staluciagrocers.com/products/4800086044372-iTREaURE4v1lygo1oEgignfvQ9d8VX.jpg';
const page='https://staluciagrocers.com/products/selecta-creamdae-hapi-pack-chocolate-flavored-ice-cream-400ml';
const sample={"@context":"https://schema.org","@type":"ItemList",itemListElement:[
 {"@type":"ListItem",position:1,url:page,item:{"@type":"Product",name:"Selecta Creamdae Hapi Pack Chocolate Flavored Ice Cream 400mL",url:page,image:photo,offers:{"@type":"Offer",price:"69.00",priceCurrency:"PHP"}}},
 {"@type":"ListItem",position:2,url:"https://staluciagrocers.com/products/selecta-double-dutch-1l",item:{"@type":"Product",name:"Selecta Double Dutch 1L",url:"https://staluciagrocers.com/products/selecta-double-dutch-1l",image:photo,offers:{"@type":"Offer",price:"160.00",priceCurrency:"PHP"}}}
]};
const product={"@context":"https://schema.org","@type":"Product",name:"Selecta Creamdae Hapi Pack Chocolate Flavored Ice Cream 400mL",image:[photo],sku:"4800086044372",brand:{"@type":"Brand",name:"Selecta"},offers:{"@type":"Offer",url:page,price:"69.00",priceCurrency:"PHP"}};
const ldj=x=>'<script type="application/ld+json">'+JSON.stringify(x)+'</script>';
test('Sta. Lucia search uses actual structured retailer product listings, not unrelated suggestions',()=>{
 const rows=staLuciaListings(ldj(sample),"Selecta Creamdae Hapi Pack Chocolate 400ml");
 assert.equal(rows.length,1);
 assert.equal(rows[0].product_name,product.name);
 assert.equal(rows[0].image_url,photo);
 assert.equal(rows[0].public_price.price,69);
 assert.equal(rows[0].code,''); // A photo filename is NOT proof of a barcode.
});
test('Next.js streamed schema.org ItemList is decoded without executing scripts',()=>{
 const html='<script>self.__next_f.push([1,'+JSON.stringify('60:T3305,'+JSON.stringify(sample))+'])</script>';
 assert.equal(structured(html,'ItemList').length,1);
 assert.equal(staLuciaListings(html,"Selecta Creamdae 400ml").length,1);
});
test('Only the retailer product-page SKU is trusted as barcode, and variants remain separate',()=>{
 const detail=staLuciaProduct(ldj(product),page);
 assert.equal(detail.code,'4800086044372');
 assert.equal(detail.brands,'Selecta');
 assert.equal(detail.verified_product_page,true);
 assert.equal(staLuciaProduct(ldj(product),'https://shopee.ph/evil'),null);
 assert.equal(staLuciaListings(ldj(sample),"Selecta Creamdae 1L").length,0);
});
test('Live retailer search loads product pages, then preserves verified photo and PHP price',async()=>{
 let fetched=[];
 const getHTML=async url=>{
  fetched.push(url);
  return url.includes('/search?')?'<script>self.__next_f.push([1,'+JSON.stringify('60:T3305,'+JSON.stringify(sample))+'])</script>':ldj(product);
 };
 const rows=await staLuciaSearch('Selecta Creamdae 400mL',{getHTML,remember:async(k,load)=>load()});
 assert.equal(rows.length,1);
 assert.equal(rows[0].code,'4800086044372');
 assert.equal(rows[0].public_price.price,69);
 assert.equal(fetched.length,2);
});
test('Server search and automatic photo recovery use non-community retailer source',()=>{
 const source=fs.readFileSync(path.resolve(__dirname,'..','api/public-search.js'),'utf8');
 assert.match(source,/staLuciaSearch\(lookup/);
 assert.match(source,/staLuciaSearch\(keyword/);
 assert.match(source,/Sta\. Lucia Grocers/);
});

test('Multi-pack retailer listings never silently become single retail units',()=>{
 const packed={"@context":"https://schema.org","@type":"Product",
  name:"Nestlé Milo Chocomalt Milk Drink (6 Packs x 180mL)",
  sku:"4800361414791",image:[photo],offers:{"@type":"Offer",url:page,price:"162.25",priceCurrency:"PHP"}};
 const ref=staLuciaProduct(ldj(packed),page);
 assert.equal(ref.quantity,'6 x 180mL');
 const {packKey}=require('../lib/public-product-match.js');
 assert.notEqual(packKey(ref.quantity),packKey('180mL'));
 assert.equal(staLuciaListings(ldj({"@context":"https://schema.org","@type":"ItemList",
  itemListElement:[{"@type":"ListItem",url:page,item:{...packed,url:page,image:photo}}]}),
  'Nestlé Milo Chocomalt Milk Drink 180mL').length,0);
});
