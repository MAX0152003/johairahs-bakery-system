import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedCatalogMatch,approvedScanMatch} from '../catalog-identity-v65.mjs';

const royalCode='4801981118571';
const royal={id:'royal-mismo',active:true,name:'Royal Mismo',brand:'Royal',pack_size:'290ml',
 barcode:null,aliases:[],selling_price:25};
const swakto={id:'royal-swakto',active:true,name:'Royal Swakto',brand:'Royal',pack_size:'190ml',
 barcode:'4801981127207',aliases:['Royal nano'],selling_price:20};
const scanned={code:royalCode,product_name:'Royal Tru-Orange Carbonated Orange Drink (Fortified with B-Vitamins)',
 brands:'Royal',quantity:'290 ml',image_url:'https://images.openfoodfacts.org/images/products/480/198/111/8571/front_en.3.400.jpg'};
test('scanned Royal 290mL maps to approved Royal Mismo, never Royal Swakto',()=>{
 const found=approvedCatalogMatch(scanned,[royal,swakto]);
 assert.equal(found?.id,royal.id);
 assert.equal(found?.name,'Royal Mismo');
 assert.equal(found?.selling_price,25);
 assert.equal(approvedScanMatch({barcode:royalCode,candidates:[scanned]},[royal,swakto])?.id,royal.id);
});
test('do not merge wrong package, brand, variant or conflicting barcode',()=>{
 const variants=[
  {...scanned,quantity:'190 ml'},
  {...scanned,product_name:'Royal Tru-Orange Zero Sugar 290 ml'},
  {...scanned,brands:'Other'},
 ];
 for(const v of variants)assert.equal(approvedCatalogMatch(v,[royal,swakto]),null);
 const existing={...royal,barcode:royalCode};
 assert.equal(approvedCatalogMatch({...scanned,code:'4801981127207',quantity:'290 ml'},[existing,swakto]),null);
});
test('approved short name stays and exact verified barcode wins on later scans',()=>{
 const existing={...royal,barcode:royalCode,aliases:[scanned.product_name]};
 assert.equal(approvedCatalogMatch(scanned,[existing,swakto])?.name,'Royal Mismo');
 assert.equal(approvedCatalogMatch({code:royalCode},[existing,swakto])?.id,royal.id);
});
