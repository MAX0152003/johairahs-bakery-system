import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareProductPhoto} from '../product-tools.js';

const repoFile=(p)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');

async function runPhoto({width=260,height=260,rect,background=[255,255,255],foreground=[208,42,20],corners=null}={}){
 const rgba=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const at=(y*width+x)*4;
  const color=x>=rect.x&&x<rect.x+rect.w&&y>=rect.y&&y<rect.y+rect.h?foreground:background;
  rgba.set([...color,255],at);
 }
 if(corners){
  for(const {x,y,color} of corners){
   rgba.set([...color,255],(y*width+x)*4);
  }
 }
 const prevImage=globalThis.createImageBitmap,prevDocument=globalThis.document;
 globalThis.createImageBitmap=async()=>({width,height,close(){}});
 globalThis.document={createElement(type){
  assert.equal(type,'canvas');
  return {
   width:0,height:0,
   getContext(){return {
    drawImage(){},clearRect(){},putImageData(){},
    getImageData(){return {data:rgba}}
   }},
   toBlob(cb){cb(new Blob(['processed'],{type:'image/png'}))}
  };
 }};
 try{
  return await prepareProductPhoto(new Blob(['source'],{type:'image/png'}),
   {removeBackground:true,maxDimension:680});
 }finally{
  if(prevImage===undefined)delete globalThis.createImageBitmap;
  else globalThis.createImageBitmap=prevImage;
  if(prevDocument===undefined)delete globalThis.document;
  else globalThis.document=prevDocument;
 }
}

test('tiny vertically shaped sachet loses a large white border and fills its tile',async()=>{
 const out=await runPhoto({rect:{x:116,y:66,w:27,h:127}});
 assert.equal(out.transparent,true,out.reason);
 assert.equal(out.reason,'verified-background-removed-and-trimmed');
 assert.ok(out.width>=27&&out.width<90,'narrow sachet must not return original 260px square: '+out.width);
 assert.ok(out.height>=127&&out.height<175,'trim only background');
});

test('wide horizontal toothpaste package is not rejected for short height',async()=>{
 const out=await runPhoto({rect:{x:44,y:110,w:174,h:42}});
 assert.equal(out.transparent,true,out.reason);
 assert.equal(out.reason,'verified-background-removed-and-trimmed');
 assert.ok(out.height>=42&&out.height<90,'wide package should not retain white vertical margin');
 assert.ok(out.width>=174&&out.width<230);
});

test('mixed image corners do not erase complex backgrounds blindly',async()=>{
 const out=await runPhoto({rect:{x:100,y:55,w:60,h:140},
  corners:[{x:1,y:1,color:[0,70,160]}]});
 assert.equal(out.transparent,false);
 assert.equal(out.reason,'mixed-background');
});

test('nearly white packaging is preserved rather than damaged',async()=>{
 const out=await runPhoto({rect:{x:85,y:54,w:90,h:150},foreground:[252,252,252]});
 assert.equal(out.transparent,false);
});

test('prices sit under images and successful cutouts persist between catalog visits',()=>{
 const app=repoFile('app.js'),css=repoFile('catalog-photo-fix-v96.css');
 const html=repoFile('index.html'),sw=repoFile('sw.js');
 assert.match(app,/<span class="store-product-visual j332-depth" aria-hidden="true">/);
 assert.match(app,/<span class="staff-product-copy"><strong>[^<]+<\/strong><small>[^<]+<\/small><b class="store-price-tag">/);
 for(const marker of ['findPersistedCatalogCutout','storePersistedCatalogCutout',
  'PRODUCT_CUTOUT_CACHE','photo-cutout-applied','applyCatalogCutout']){
  assert.ok(app.includes(marker),marker);
 }
 assert.ok(html.includes('/catalog-photo-fix-v96.css?v=101'));
 const build=html.match(/app-build" content="(\d+)"/)?.[1];assert.ok(Number(build)>=102);assert.ok(html.includes('/app.js?v='+build));
 assert.ok(sw.includes('johairahs-shell-v'+build));
 assert.ok(sw.includes('PRODUCT_CUTOUTS'));
 assert.match(sw,/k.startsWith\('johairahs-shell-'\)&&k!==CACHE/);assert.match(sw,/const PRODUCT_CUTOUTS=/);
 assert.ok(css.includes('mix-blend-mode:multiply!important'));
 assert.ok(css.includes('filter:none!important'));
 assert.ok(css.includes('photo-cutout-applied'));
 assert.ok(css.includes('.staff-product-copy .store-price-tag'));
 assert.equal((css.match(/\\{/g)||[]).length,(css.match(/\\}/g)||[]).length);
});
