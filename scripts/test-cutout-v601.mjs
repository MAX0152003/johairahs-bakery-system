import assert from 'node:assert/strict';
import fs from 'node:fs';
import {inspectWhiteHalo597,cleanWhiteHalo597} from '../catalog-publication-v575.mjs';
const w=160,h=160,src=new Uint8ClampedArray(w*h*4).fill(255),clean=new Uint8ClampedArray(w*h*4);
for(let y=35;y<125;y++)for(let x=35;x<125;x++){const i=(y*w+x)*4,v=y<50?[249,249,249,255]:[20,100,180,255];src.set(v,i);clean.set(v,i);}
const dirty=clean.slice();for(let y=55;y<115;y++)dirty.set([255,255,255,255],(y*w+34)*4);
const opts={fine:true};
assert.equal(inspectWhiteHalo597(src,w,h,clean,w,h,opts)?.detected,false);
assert.equal(inspectWhiteHalo597(src,w,h,dirty,w,h,opts)?.detected,true);
const fixed=cleanWhiteHalo597(src,w,h,dirty,w,h,opts);
assert.ok(fixed);assert.deepEqual(fixed.pixels,clean);
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
assert.ok(app.includes('record?.edgeAuditVersion===601'));
assert.ok(!app.includes('record.repairVersion===597||!current()'));
assert.ok(app.includes('if(protectedSource)return'));
console.log('V601 fine fringe, white lid preservation and prior-cache audit regression passed');
