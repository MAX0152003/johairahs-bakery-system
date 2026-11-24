import test from 'node:test';
import assert from 'node:assert/strict';
import {approvedScanMatch} from '../catalog-identity-v65.mjs';
const scan={"barcode":"4800344001949","candidates":[{"code":"4800344001949","product_name":"ss soy sauce 200ml","quantity":"unknown"}]},p={"id":"a","active":true,"name":"ss Soy Sauce","pack_size":"200ml","barcode":null},other={"id":"b","active":true,"name":"ss Soy Sauce","pack_size":"100ml","barcode":null};
test('known package size fallback resolves only exact approved variant',()=>{assert.equal(approvedScanMatch(scan,[p,other])?.id,'a');assert.equal(approvedScanMatch(scan,[other]),null);assert.equal(approvedScanMatch({...scan,candidates:[{...scan.candidates[0],code:'4800344001963'}]},[p]),null);});
test('existing explicit catalog link resolves approved record',()=>{assert.equal(approvedScanMatch({product_id:'a'},[p])?.id,'a');assert.equal(approvedScanMatch({product_id:'a'},[{...p,active:false}]),null);});
