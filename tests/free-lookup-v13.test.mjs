import assert from 'node:assert/strict';
import {CATEGORY_ORDER,suggestCategory,groupCatalog,completeDiscovery,selectReviewCandidates} from '../catalog-tools.js';
const catalog=[
 {id:'a',sku:'LMP-60',name:'Lucky Me Pancit Canton Original 60g',pack_size:'60g',category:'Grocery',selling_price:18.5,active:true,aliases:['Pancit canton']},
 {id:'b',sku:'COKE-290',name:'Coca Cola Mismo 290ml',pack_size:'290ml',category:'Drinks',selling_price:16,active:true},
 {id:'c',sku:'SALT-250',name:'Iodized Salt 250g',category:'Grocery',selling_price:10,active:true},
];
assert.equal(suggestCategory(catalog[0]).category,'Noodles');
assert.equal(suggestCategory({name:'555 Sardines in Tomato Sauce 155g'}).category,'Canned Goods');
assert.equal(suggestCategory({name:'Sinigang Seasoning 44g'}).category,'Seasonings');
assert.equal(suggestCategory({name:'All-purpose flour 1kg'}).category,'Ingredients');
assert.equal(suggestCategory({name:'Mystery object'}).category,'Other');
assert.ok(CATEGORY_ORDER.indexOf('Drinks') < CATEGORY_ORDER.indexOf('Noodles'));
assert.equal(groupCatalog(catalog).length,3);
assert.equal(groupCatalog(catalog,'cola').flatMap(g=>g.products).length,1);
assert.equal(groupCatalog(catalog,'290ml','Drinks')[0].products[0].id,'b');
assert.equal(groupCatalog(catalog,'pancit','Drinks').length,0);
const item={code:'4801111111111',product_name:'Lucky Me Pancit Canton Original 60g',brands:'Lucky Me!',quantity:'60g',image_url:'https://images.example.test/noodles.jpg',source:'Open Food Facts',source_url:'https://world.openfoodfacts.org/product/4801111111111',public_price:{price:18.5,currency:'PHP',date:'2026-11-20'}};
assert.equal(completeDiscovery(item,'Lucky Me 60g',[]),true);
assert.equal(completeDiscovery(item,'Coca Cola 290ml',[]),false);
assert.equal(completeDiscovery({...item,quantity:'',code:''},'Lucky Me 60g',[]),true); // Size is still clear in name.
assert.equal(completeDiscovery({...item,quantity:'',code:'',product_name:'Lucky Me Canton'},'Lucky Me Canton',[]),false);
assert.equal(completeDiscovery({...item,source_url:'https://other.example/phishing'},'Lucky Me 60g',[]),false);
assert.equal(completeDiscovery(item,'Lucky Me 60g',catalog),false); // Already Owner-approved.
assert.equal(selectReviewCandidates([item,{...item,product_name:'Pepsi Zero 330ml'}],'Lucky Me 60g',[]).length,1);
console.log('V13 catalog grouping, category suggestions, and review relevance tests passed.');