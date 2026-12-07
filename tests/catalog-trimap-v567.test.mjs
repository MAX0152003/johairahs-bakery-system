import assert from 'node:assert/strict';
import {catalogTrimap,catalogAlphaFromTrimap} from '../catalog-trimap-v567.mjs';
const w=64,h=64,n=w*h,original=new Uint8ClampedArray(n*4),alpha=new Uint8Array(n);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,k=i*4,product=x>=12&&x<52&&y>=14&&y<50;original.set(product?[20,60,180,255]:[255,255,255,255],k);alpha[i]=product?255:0;if(x>=27&&x<37&&y>=25&&y<35){original.set([255,255,255,255],k);alpha[i]=0;}}
const t=catalogTrimap(original,alpha,w,h,{solid:true});assert.ok(t);assert.equal(t.hole[30*w+30],1);
const out=catalogAlphaFromTrimap(original,t,t.labels,w,h);assert.ok(out);assert.equal(out[(30*w+30)*4+3],255);assert.equal(out[3],0);for(let i=0;i<n;i++){assert.deepEqual([...out.slice(i*4,i*4+3)],[...original.slice(i*4,i*4+3)]);assert.ok(out[i*4+3]<=original[i*4+3]);}
const clear=catalogTrimap(original,alpha,w,h,{solid:false});assert.equal(clear.hole[30*w+30],0);
const open=alpha.slice();for(let y=0;y<=30;y++)open[y*w+30]=0;assert.equal(catalogTrimap(original,open,w,h,{solid:true}).hole[30*w+30],0);
assert.equal(catalogTrimap(original,new Uint8Array(n),w,h,{solid:true}),null);
