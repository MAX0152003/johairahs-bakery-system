import assert from 'node:assert/strict';
import sharp from 'sharp';
import {inspectWhiteHalo597,cleanWhiteHalo597,sourceCutoutQA,whiteStudioCutout} from '../catalog-publication-v575.mjs';
const w=140,h=140;
const source=new Uint8ClampedArray(w*h*4).fill(255);
const rect=(p,w,l,t,r,b,rgba)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++)p.set(rgba,(y*w+x)*4);};
rect(source,w,40,40,100,110,[55,130,90,255]);rect(source,w,40,24,100,40,[249,249,249,255]);rect(source,w,50,66,90,84,[255,255,255,255]);
const clean=new Uint8ClampedArray(w*h*4);rect(clean,w,40,24,100,110,[1,1,1,255]);for(let i=0;i<clean.length;i+=4)if(clean[i+3])clean.set(source.subarray(i,i+4),i);
const dirty=clean.slice();for(let y=20;y<114;y++)for(let x=36;x<104;x++){const k=(y*w+x)*4;if(!dirty[k+3])dirty.set([255,255,255,255],k);}
assert.equal(inspectWhiteHalo597(source,w,h,clean,w,h).detected,false,'genuine white lid is not halo');
assert.equal(sourceCutoutQA(source,w,h,dirty,w,h,{}).reason,'white-background-halo','opaque white halo rejected');
const corrected=cleanWhiteHalo597(source,w,h,dirty,w,h);assert.ok(corrected?.removed>0,'white fringe removed');
assert.equal(inspectWhiteHalo597(source,w,h,corrected.pixels,w,h).detected,false,'corrected fringe below detection');
for(const [x,y] of [[55,28],[60,72],[55,45]]){const k=(y*w+x)*4;assert.deepEqual([...corrected.pixels.slice(k,k+4)],[...source.slice(k,k+4)],'original product retained');}
const original=await sharp(new URL('./fixtures/lampein-medium-source-v597.png',import.meta.url).pathname).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const reviewed=await sharp(new URL('../catalog-reviewed-v597/d5b3fbc6-5879-4e74-b0ae-16f5667cf3fa.png',import.meta.url).pathname).ensureAlpha().raw().toBuffer({resolveWithObject:true});
const sw=original.info.width,sh=original.info.height,dw=reviewed.info.width,dh=reviewed.info.height;
const proof=inspectWhiteHalo597(original.data,sw,sh,reviewed.data,dw,dh);
assert.ok(proof&&!proof.detected,'reviewed Lampein has no detected halo');
const injected=new Uint8ClampedArray(reviewed.data);let added=0;
for(let y=5;y<dh-5;y++)for(let x=5;x<dw-5;x++){const i=(y*dw+x)*4;if(reviewed.data[i+3]>16)continue;let near=false;for(let dy=-4;dy<=4&&!near;dy++)for(let dx=-4;dx<=4;dx++)if(reviewed.data[((y+dy)*dw+x+dx)*4+3]>230){near=true;break;}if(near){injected.set([255,255,255,255],i);added++;}}
assert.ok(added>50);
const detected=inspectWhiteHalo597(original.data,sw,sh,injected,dw,dh);assert.ok(detected?.detected,'Lampein-style white halo caught on actual source');
console.log('V597 edge regression: white lid/print preserved; injected halo rejected; Lampein source halo test passed; '+proof.count+' confirmed fringe pixels on reviewed asset vs '+detected.count+' on injected halo');
