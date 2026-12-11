import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';
import proxy from '../api/image-proxy.js';
const w=180,h=180,p=Buffer.alloc(w*h*3,255);
for(let y=30;y<150;y++)for(let x=45;x<135;x++){const i=(y*w+x)*3;p[i]=20;p[i+1]=90;p[i+2]=160;}
const source=await sharp(p,{raw:{width:w,height:h,channels:3}}).png().toBuffer();
const output=await proxy.verifiedProductImage(source,'',{name:'Blue soap',pack_size:'100g'});
assert.ok(output?.verified);
const meta=await sharp(output.bytes).metadata();assert.equal(meta.hasAlpha,true);
assert.equal(proxy.trustedProductPhoto(new URL('https://127.0.0.1/secret.png')),false);
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
assert.ok(app.includes('r.source!==p.image_url'));assert.ok(app.includes('Number(r.pipeline_version||602)<983&&(p.image_url_locked'));assert.ok(app.includes('JSON.stringify(r.identity)'));assert.ok(app.includes('refreshBackgroundPhotos602'));
console.log('V602 background candidate source QA, alpha output, URL safety and revision checks passed');

const output983=await proxy.verifiedProductImage(source,'',{name:'Blue soap',pack_size:'100g'},{pipeline:983});assert.ok(output983?.verified&&output983.pipeline===983&&output983.bytes.length<=100000);console.log('V983 bounded server candidate passed independent alpha and source gate');
