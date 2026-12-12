import assert from 'node:assert/strict';
import fs from 'node:fs';
import {immersiveSlides750} from '../immersive-v750.mjs';
import {reelIndex850} from '../scenes-v840.mjs';
const groups=Array.from({length:11},(_,i)=>({category:'Category '+i,products:Array.from({length:8},(_,j)=>({id:i+':'+j}))}));
groups[0].products.push({id:'0:0'},{id:'inactive',active:false},{id:'merged',merged_into:'0:0'},{id:'unverified'});
const slides=immersiveSlides750(groups,p=>p.id!=='unverified',{complete:true});
assert.equal(slides.length,33);assert.equal(slides.flatMap(s=>s.products).length,88);
assert.equal(new Set(slides.flatMap(s=>s.products.map(p=>p.id))).size,88);assert.ok(slides.every(s=>s.products.length<=3));
assert.equal(slides[2].part,3);assert.equal(slides[2].parts,3);assert.equal(slides[32].category,'Category 10');
assert.equal(immersiveSlides750(groups).length,8);assert.equal(reelIndex850(400,33),32);
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),a=read('app.js'),c=read('ui-retail-v410.css'),s=read('scenes-v840.mjs'),w=read('sw.js'),h=read('index.html');
for(const token of ['{complete:true}','data-product-reel852','operational-photo852','catalogVerifiedForDisplay(p,chosen.url'])assert.ok(a.includes(token),token);
for(const token of ['data-product-reel852','operational-photo852','chapter-phase852','prefers-reduced-motion:reduce'])assert.ok(c.includes(token),token);
assert.ok(s.includes("productScrub?.addEventListener('input',chooseProduct)"));
const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=852);assert.ok(w.includes("APP_BUILD='"+build+"'"));
for(const token of ['/app.js?v=85200','/retail-bundle-v410.css?v=85200','/immersive-v750.mjs?v=85200','/scenes-v840.mjs?v=85200','/interactive-v780.mjs?v=85200'])assert.ok(w.includes(token),token);
console.log('V852 complete verified reel coverage, 3-photo page bound, scrubber, module photos and offline release wiring passed');

// AURA quiet UI intentionally removes the decorative finale; verify it is not rendered.
assert.ok(!a.includes('<footer class="app-footer premiere-finale852"'));
