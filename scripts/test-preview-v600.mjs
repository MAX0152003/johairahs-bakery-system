import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';
import {reviewed600,exactReviewed600,markedRepair,markedRevision} from '../owner-photo-review-v585.mjs';
for(const [id,r] of Object.entries(reviewed600)){
 const p={id,image_url:r.source,pack_size:r.pack,barcode:r.barcode,photo_revision:r.revision,image_url_locked:true,active:true};
 assert.equal(exactReviewed600(p,r.source),r);assert.equal(exactReviewed600({...p,photo_revision:'other'},r.source),null);assert.equal(exactReviewed600({...p,barcode:'different'},r.source),null);
 const {data,info}=await sharp(new URL('../'+r.assetDir+'/'+r.asset,import.meta.url).pathname).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info;let visible=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const a=data[(y*w+x)*4+3];if(x===0||y===0||x===w-1||y===h-1)assert.equal(a,0);if(a>230)visible++}
 assert.ok(visible>w*h*.15,id+' substantial foreground');
}
const lampein={id:'d5b3fbc6-5879-4e74-b0ae-16f5667cf3fa',image_url:'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT6i3bYfX3ZDbZmP5wY2sTOP_rYIpAqNbytYTS0AMuKmg&s=10',pack_size:'15pc',barcode:'4806506319556',photo_revision:'e43ea9b0-e97f-46d1-8320-222ae2f2ec74',image_url_locked:true};
assert.ok(markedRepair(lampein,lampein.image_url)?.asset);assert.ok(markedRevision(lampein,lampein.image_url).startsWith('600'));
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');assert.ok(app.includes('const chosen=p?strictCatalogVisual'));assert.ok(app.includes('if(p)visual=strictCatalogVisual(p,url)'));
console.log('V600 preview: five transparent source-bound assets, current Lampein revision and canonical viewer selection passed');
