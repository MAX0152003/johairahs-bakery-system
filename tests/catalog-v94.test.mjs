import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {categoryOf,groupCatalog,suggestCategory,CATEGORY_ORDER} from '../catalog-tools.js';
import proxy from '../api/image-proxy.js';
const product=(name,category='',pack='')=>({id:name,sku:name,active:true,name,brand:'',category,pack_size:pack,
 category_manual:false,selling_price:25,unit:'piece'});
test('catalog preserves meaningful categories and places malt and breakfast drinks together',()=>{
 assert.ok(CATEGORY_ORDER.includes('Malt & Breakfast Drinks'));
 assert.equal(categoryOf(product('Nestlé MILO Powder Sachet 24g','', '24g')),'Malt & Breakfast Drinks');
 assert.equal(categoryOf(product('Energen Vanilla 40g','', '40g')),'Malt & Breakfast Drinks');
 assert.equal(categoryOf(product('Coffee Mate Creamer 5g','', '5g')),'Milk & Creamers');
 assert.equal(categoryOf(product('Del Monte Pineapple Slices 227g','', '227g')),'Canned Goods');
 assert.equal(categoryOf(product('RAM Green Peas 225g','', '225g')),'Canned Goods');
 assert.equal(categoryOf(product('Star Margarine Sweet Blend 250g','', '250g')),'Dairy & Chilled');
});
test('owner manual classification is honored and older category merges cleanly',()=>{
 const legacy={...product('Milo 150g','Chocolate & Malt Drinks','150g'),category_manual:true};
 assert.equal(categoryOf(legacy),'Malt & Breakfast Drinks');
 const owner={...product('special labeled product','Snacks'),category_manual:true};
 assert.equal(suggestCategory(owner).category,'Snacks');
});
test('grouped catalog maintains different pack sizes as distinct products',()=>{
 const two=[product('Royal Mismo','Drinks','290ml'),product('Royal Swakto','Drinks','190ml')];
 for(const p of two){p.category_manual=true;p.barcode='';}
 const groups=groupCatalog(two);
 assert.equal(groups.length,1);
 assert.equal(groups[0].products.length,2);
});
test('image proxy accepts strict public product image paths, not arbitrary hosts',()=>{
 const yes=[
  'https://cdn.store-assets.com/s/377840/i/49282344.jpeg',
  'https://store.iloilosupermart.com/wp-content/uploads/2020/05/12-2.png',
  'https://images.openfoodfacts.org/images/products/480/001/664/1008/front_en.12.400.jpg',
  'https://media.staluciagrocers.com/products/4808647210099-LHIcA2JcTLhF2Zo3Con9gOUZ37an8z.jpg'
 ];
 for(const url of yes)assert.equal(proxy.trustedProductPhoto(new URL(url)),true,url);
 for(const url of [
  'http://cdn.store-assets.com/s/377840/i/1234.jpeg',
  'https://localhost/private.png',
  'https://cdn.store-assets.com/admin/secrets',
  'https://store.iloilosupermart.com/private/logo.png',
  'https://evil.com/wp-content/uploads/2020/05/product.jpg'
 ])assert.equal(proxy.trustedProductPhoto(new URL(url)),false,url);
});
test('complete product listings are wired with category filter and photograph processing',()=>{
 const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
 const index=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const css=readFileSync(new URL('../catalog-compact-v94.css',import.meta.url),'utf8');
 for(const marker of ['data-catalog-rail','data-catalog-full','staffCategoryPicker',
  'j311-product-copy','store-price-tag','pumpCatalogCutouts','applyCatalogCutout']){
  assert.ok(app.includes(marker),marker);
 }
 assert.match(app,/virtualChunks\(g.shown/);assert.match(app,/virtualChunks\(g.visible/);assert.doesNotMatch(app,/catalogRailControls|data-rail-expand/);
 assert.ok(index.includes('catalog-compact-v94.css?v=94'));
 assert.ok(index.includes('catalog-showcase-v95.css?v=95'));
 const build=index.match(/app-build" content="(\d+)"/)?.[1];assert.ok(Number(build)>=102);assert.ok(index.includes('app.js?v='+build));
 assert.ok(css.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
 assert.ok(css.includes('overflow:visible!important'));
 assert.equal((css.match(/\{/g)||[]).length,(css.match(/\}/g)||[]).length);
});

const categoryRegressionsV100=[["Royal Cheesy Celebration","Pasta & Spaghetti"],["Royal Mismo","Drinks"],["Bear Brand Fortifird","Milk & Creamers"],["Coffee Mate Creamer 5g","Milk & Creamers"],["Nescafe Classic","Coffee"],["Milo powdered milk","Malt & Breakfast Drinks"],["Marty's Crackling Spicy Vinegar","Snacks"],["Mega Sardines in Tomato Sauce","Canned Goods"],["Young Master","Rice & Grains"],["Perla Bar White","Cleaning Supplies"],["Today's Mix Fruit 3kg","Canned Goods"],["Yakult","Dairy & Chilled"],["Vitamilk Double Choco Shake Soy Milk Drink","Drinks"],["Prawn Crackers","Snacks"],["Aice Vanilla Nut Chunky Cup","Ice Cream"],["San Marino Original","Cigarettes & Tobacco","20s"],["San Marino Corned Tuna","Canned Goods","150g"],["Silver Swan Sukang Puti","Condiments & Sauces"],["Doowee Donut","Bread & Bakery"],["Honey Graham","Biscuits & Cookies"],["Crispy Fry Breading Mix Garlic","Ingredients"]];
for(const [name,expected,pack] of categoryRegressionsV100)test('v100 category: '+name,()=>assert.equal(categoryOf(product(name,'',pack||'')),expected));
