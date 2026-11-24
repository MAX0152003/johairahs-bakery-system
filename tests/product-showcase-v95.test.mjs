import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareProductPhoto} from '../product-tools.js';

const load=filename=>readFileSync(new URL('../'+filename,import.meta.url),'utf8');
test('v95 layout removes image boards and keeps uniform image dimensions',()=>{
 const css=load('catalog-showcase-v95.css');
 const html=load('index.html');
 const sw=load('sw.js');
 assert.ok(html.includes('/catalog-showcase-v95.css?v=95'));
 assert.ok(html.includes('/catalog-photo-fix-v96.css?v=101'));
 const build=html.match(/app-build" content="(\d+)"/)?.[1];assert.ok(Number(build)>=102);assert.ok(html.includes('/app.js?v='+build));
 assert.ok(sw.includes('johairahs-shell-v'+build));
 assert.ok(sw.includes('/catalog-showcase-v95.css?v=95'));
 assert.equal((css.match(/\{/g)||[]).length,(css.match(/\}/g)||[]).length);
 for(const fragment of [
  'background:transparent!important',
  'border:0!important',
  'object-fit:contain!important',
  'filter:drop-shadow(',
  '--product-stage-height:',
  '.owner-product-photo',
  '.store-product-visual',
  'img.item-photo.small'
 ])assert.ok(css.includes(fragment),fragment);
 assert.ok(css.includes('@media(max-width:480px)'));
 assert.ok(css.includes('@media(max-width:350px)'));
 assert.ok(css.includes('@media(prefers-reduced-motion:reduce)'));
 assert.ok(css.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));
});
test('v95 maintains approved product name, price and existing management actions',()=>{
 const source=load('app.js');
 for(const fragment of ['owner-product-price', 'peso(p.selling_price)',
  'data-editproduct', 'data-archiveproduct', 'staff-product-tile',
  'store-price-tag', 'queueCatalogCutout', 'tryRemoteProductCutout',
  'staffCategoryPicker']) assert.ok(source.includes(fragment),fragment);
});
test('transparent product silhouettes with large empty padding are safely trimmed',async()=>{
 const oldDocument=globalThis.document,oldBitmap=globalThis.createImageBitmap;
 const w=220,h=220;
 const pixels=new Uint8ClampedArray(w*h*4);
 for(let y=45;y<182;y++)for(let x=80;x<139;x++){
  const at=(y*w+x)*4;
  pixels[at]=210;pixels[at+1]=80;pixels[at+2]=27;pixels[at+3]=255;
 }
 globalThis.createImageBitmap=async()=>({width:w,height:h,close(){}});
 globalThis.document={createElement(kind){
  assert.equal(kind,'canvas');
  return {
   width:0,height:0,
   getContext(){return {
    drawImage(){},clearRect(){},
    getImageData(){return {data:pixels}}
   }},
   toBlob(callback){callback(new Blob(['PNG'],{type:'image/png'}))}
  };
 }};
 try{
  const photo=new Blob(['PNG'],{type:'image/png'});
  const result=await prepareProductPhoto(photo,{removeBackground:true,maxDimension:680});
  assert.equal(result.transparent,true);
  assert.equal(result.reason,'already-transparent-trimmed');
  assert.ok(result.width>=59&&result.width<130);
  assert.ok(result.height>=137&&result.height<200);
  assert.equal(result.blob.type,'image/png');
 }finally{
  if(oldBitmap===undefined)delete globalThis.createImageBitmap;
  else globalThis.createImageBitmap=oldBitmap;
  if(oldDocument===undefined)delete globalThis.document;
  else globalThis.document=oldDocument;
 }
});
