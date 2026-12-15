import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {barcodePackConflict,knownPackBarcode} from '../catalog-reconcile-v260.mjs';
import {exactLookupCandidates} from '../recognition-v240.mjs';
const code='4807770273247';
const piece={id:'p',name:'Fixture seasoning',pack_size:'4 g',unit:'piece',barcode:code};
const pack={id:'b',name:'Fixture seasoning pack',pack_size:'12 × 8 g',unit:'pack',barcode:code};
test('exact confirmed outer code requires the matching unit and size, not just brand or wrapper',()=>{
 assert.equal(knownPackBarcode(code),'12x8g');
 assert.equal(knownPackBarcode('4807770273261'),'');
 assert.equal(barcodePackConflict(piece),true);
 assert.equal(barcodePackConflict({...pack,pack_size:'12 × 4 g'}),true);
 assert.equal(barcodePackConflict(pack),false);
 assert.deepEqual(exactLookupCandidates(code,[piece]),[]);
 assert.deepEqual(exactLookupCandidates(code,[piece,pack]),[pack]);
});
test('actual Checkout scanner rejects the conflicting piece, but accepts an exact approved pack',()=>{
 const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
 const slice=app.slice(app.indexOf('function lookupCode('),app.indexOf('async function recognizeLabel('));
 const dependencies=['state','exactStoreMatches','cartAdd','linkApprovedBarcode','enrichApprovedProduct','validGtin','knownPackBarcode','barcodePackConflict','clearTimeout','render','warn','savedBarcodeScans','referenceSearchPage','cokeZeroScanHold1049'];
 for(const p of [piece,pack]){
  const state={page:'checkout'},cart=[],warnings=[];
  const make=new Function(...dependencies,'let onlineTimer,onlineController,externalStatus,scanSavedMessage;'+slice+';return lookupCode');
  const fn=make(state,v=>exactLookupCandidates(v,[p]),id=>cart.push(id),()=>{throw Error('Checkout must not link')},()=>{throw Error('Checkout must not enrich')},()=>true,knownPackBarcode,barcodePackConflict,()=>{},()=>{},msg=>warnings.push(msg),{remember(){throw Error('Known pack is not an unknown scan')}},()=>false,()=>false);
  fn(code);
  assert.deepEqual(cart,p===piece?[]:['b']);
  if(p===piece)assert.match(warnings[0],/12 × 8g multipack/);
 }
});
