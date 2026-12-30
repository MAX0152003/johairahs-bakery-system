import assert from 'node:assert/strict';
import fs from 'node:fs';
import {spatialPose843,mountPhotoDepth843} from '../scenes-v840.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
assert.deepEqual(spatialPose843(0,0,0,0,true),{x:0,y:0,rx:0,ry:0,scale:.97});
assert.deepEqual(spatialPose843(9,-9,9,-9,true),spatialPose843(1,-1,1,-1,true));
assert.equal(spatialPose843(NaN,0).scale,1);
assert.ok(Math.abs(spatialPose843(1,1,1,1,true).ry)>Math.abs(spatialPose843(1,1,1,1).ry));
for(const x of [-1,0,1])for(const y of [-1,0,1])for(const p of [-1,0,1]){
 const r=spatialPose843(x,y,p,p,true);assert.ok(r.scale<=1&&r.scale>=.9);assert.ok(Math.abs(r.ry)<=21&&Math.abs(r.rx)<=11);
}
assert.equal(typeof mountPhotoDepth843,'function');
const a=read('app.js'),h=read('index.html'),s=read('scenes-v840.mjs'),c=read('ui-retail-v410.css'),sw=read('sw.js');
assert.ok(s.includes('stopDepth843();'));assert.ok(s.includes('index>=18'));assert.ok(s.includes('data-catalog-photo="1"'));
assert.ok(c.includes('photo-cutout-applied[data-depth843]'));assert.ok(c.includes('--depth-pose843:none!important'));
const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);const version=Number(h.match(/\/app\.js\?v=(\d+)/)?.[1]);assert.ok(build>=840&&version>=84003);assert.ok(/\.\/scenes-v840\.mjs\?v=\d+/.test(a));assert.ok(h.includes('/retail-bundle-v410.css?v='+version));
assert.ok(sw.includes('/app.js?v='+version));
assert.ok(sw.includes('/retail-bundle-v410.css?v='+version));
assert.ok(sw.includes('/aura-palette-v1060.css?v=106000'));
console.log('V840.3 depth bounds, image integrity, motion preferences, lifecycle and offline version wiring passed');
