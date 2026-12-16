import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chapter850,chapters850,reelIndex850,scenePlans840} from '../scenes-v840.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),a=read('app.js'),h=read('index.html'),c=read('ui-retail-v410.css'),sw=read('sw.js');
assert.deepEqual(Object.keys(chapters850).sort(),Object.keys(scenePlans840).sort());
assert.equal(new Set(Object.values(chapters850).map(x=>x[0])).size,18);
for(const [page,row] of Object.entries(chapters850)){assert.equal(chapter850(page),row);assert.equal(row.length,6);assert.ok(row.slice(4).every(x=>Object.hasOwn(chapters850,x)))}
assert.equal(reelIndex850(-1,3),0);assert.equal(reelIndex850(9,3),2);assert.equal(reelIndex850(1.4,3),1);assert.equal(reelIndex850(NaN,3),0);
for(const t of ['store-stage860','mobile-brand850','data-reel850','cartLines623','playOpening850(appRoot,motionAllowed)','premiere850'])assert.ok(a.includes(t),t);
for(const t of ['.opening850','.chapter-hero850','.reel-control850','.basket-composition850','.premiere-auth850','prefers-reduced-motion:reduce'])assert.ok(c.includes(t),t);
assert.doesNotMatch(a,/function basketVisual850/);assert.ok(a.includes("db.rpc('checkout_sale_v62'"));assert.ok(a.includes('id="loginform"'));assert.ok(a.includes('id="checkoutForm"'));
const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=850);assert.ok(sw.includes("APP_BUILD='"+build+"'"));
for(const t of ['/app.js?v=85000','/retail-bundle-v410.css?v=85000','/scenes-v840.mjs?v=85000'])assert.ok(sw.includes(t),t);
console.log('V850 all 18 workspace identities, reel bounds, entry, cart composition and release wiring passed');
