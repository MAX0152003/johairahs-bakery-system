import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {lockedPhotoDisplayPath} from '../catalog-locked-photo-v1007.mjs';

const read=(name)=>fs.readFile(new URL('../'+name,import.meta.url),'utf8');
const manifest=JSON.parse((await read('catalog-locked-photo-v1007.mjs')).match(/Object\.freeze\((\{[\s\S]*?\})\);/)[1]);
const fixtures=[
  ['b5376cc1-4d9a-4f0f-9eea-f85a831dd7bd',800,[[207,320],[587,324],[380,650],[380,130]]],
  ['d229bdc8-cb61-43c9-8827-f297c5b2ac96',447,[[130,240],[313,246],[211,357],[206,76]]]
];
for(const [id,size,keep] of fixtures){
 const entry=manifest[id];
 test('Tru-Mayo '+entry.pack_size+' removes only the external white field',async()=>{
   const svg=await read(entry.asset.slice(1));
   assert.doesNotMatch(svg,/<script|onload=|<foreignObject|https:\/\//i);
   const jpeg=Buffer.from(svg.match(/href="data:image\/jpeg;base64,([A-Za-z0-9+/=]+)"/)[1],'base64');
   assert.equal(createHash('sha256').update(jpeg).digest('hex'),entry.sourceSHA256);
   const {data,info}=await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({resolveWithObject:true});
   const original=await sharp(jpeg).ensureAlpha().raw().toBuffer();
   assert.deepEqual([info.width,info.height,info.channels],[size,size,4]);
   const pixel=(d,x,y)=>d.subarray((y*size+x)*4,(y*size+x)*4+4);
   for(const [x,y] of [[0,0],[1,size-2],[size-2,1],[size-4,size-4],[size>>1,8],[6,size>>1]]) {
     assert.equal(pixel(data,x,y)[3],0);
   }
   for(const [x,y] of keep){
     const after=pixel(data,x,y), before=pixel(original,x,y);
     assert.equal(after[3],255);
     for(let c=0;c<3;c++) assert.ok(Math.abs(after[c]-before[c])<=3);
   }
   let clear=0,opaque=0;
   for(let i=3;i<data.length;i+=4){
    if(data[i]===0) clear++;
    if(data[i]===255) opaque++;
   }
   assert.ok(clear/(size*size)>0.46);
   assert.ok(opaque/(size*size)>0.32);
 });
 test('Only the matching Tru-Mayo '+entry.pack_size+' photo revision gets the mask',()=>{
   const product={...entry,id,active:true,merged_into:null,image_url_locked:true};
   const other=manifest[fixtures.find(([otherId])=>otherId!==id)[0]];
   assert.equal(lockedPhotoDisplayPath(product,entry.image_url),entry.asset);
   assert.equal(lockedPhotoDisplayPath({...product,photo_revision:other.photo_revision},entry.image_url),'');
   for(const key of ['name','brand','pack_size','barcode','image_url']){
    assert.equal(lockedPhotoDisplayPath({...product,[key]:other[key]},entry.image_url),'',key);
   }
   assert.equal(lockedPhotoDisplayPath({...product,image_url_locked:false},entry.image_url),'');
   assert.equal(lockedPhotoDisplayPath(product,other.image_url),'');
 });
}
