import test from 'node:test';
import assert from 'node:assert/strict';
import {isolateCatalogPixels} from '../product-tools.js';
import sharp from 'sharp';
import proxy from '../api/image-proxy.js';
function sample(w,h,rect,gray=248){
 const pixels=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,fg=x>=rect.x&&x<rect.x+rect.w&&y>=rect.y&&y<rect.y+rect.h;
  pixels.set(fg?[155,32,15,255]:[gray,gray,gray,255],i);
 }
 return pixels;
}
test('small narrow package receives actual alpha and a tight crop',()=>{
 const r=isolateCatalogPixels(sample(400,400,{x:180,y:135,w:37,h:130}),400,400);
 assert.equal(r.ok,true);assert.ok(r.width<65);assert.ok(r.height<150);
 assert.equal(r.pixels[3],0);assert.ok(r.pixels.some((v,i)=>i%4===3&&v===255));
});
test('wide package on uneven pale backdrop is cropped without losing the label',()=>{
 const data=sample(400,400,{x:65,y:170,w:270,h:49});
 for(let y=0;y<80;y++)for(let x=0;x<80;x++)data.set([233,236,234,255],(y*400+x)*4);
 const r=isolateCatalogPixels(data,400,400);assert.equal(r.ok,true);
 assert.ok(r.height<80);assert.ok(r.width>=270);
});
test('blank white image is not falsely accepted',()=>{
 assert.equal(isolateCatalogPixels(new Uint8ClampedArray(100*100*4).fill(255),100,100).ok,false);
});
test('server produces genuine transparent PNG from JPEG',async()=>{
 const jpg=await sharp(Buffer.from(sample(320,320,{x:130,y:80,w:60,h:160})),{raw:{width:320,height:320,channels:4}}).jpeg().toBuffer();
 const out=await proxy.cutoutProductImage(jpg);assert.ok(out);assert.equal(out.type,'image/png');
 const {data,info}=await sharp(out.bytes).raw().toBuffer({resolveWithObject:true});
 assert.equal(info.channels,4);assert.ok(info.width<100);assert.ok(info.height<190);
 assert.ok(data.some((v,i)=>i%4===3&&v===0));
});
test('server produces genuine transparent PNG from AVIF',async()=>{
 const avif=await sharp(Buffer.from(sample(320,320,{x:85,y:95,w:140,h:130})),{raw:{width:320,height:320,channels:4}}).avif().toBuffer();
 const out=await proxy.cutoutProductImage(avif);assert.ok(out);
 const {data,info}=await sharp(out.bytes).raw().toBuffer({resolveWithObject:true});
 assert.equal(info.channels,4);assert.ok(info.width<180);
 assert.ok(data.some((v,i)=>i%4===3&&v===0));
});
