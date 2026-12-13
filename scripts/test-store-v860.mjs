import assert from 'node:assert/strict';import fs from 'node:fs';import {storeWindow860} from '../scenes-v840.mjs';
for(let n=1;n<=230;n++)for(let i=0;i<n;i++){const w=storeWindow860(n,i);assert.equal(w.length,Math.min(n,5));assert.equal(new Set(w.map(x=>x.index)).size,w.length);assert.ok(w.every(x=>x.index>=0&&x.index<n));assert.ok(w.some(x=>x.index===i&&x.offset===0))}
assert.deepEqual(storeWindow860(0,0),[]);
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),a=read('app.js'),c=read('ui-retail-v410.css'),g=read('gcash-v103.js'),e=read('staff-estimate-approval.js'),h=read('index.html'),w=read('sw.js');
const shell=a.slice(a.indexOf('function shell(body)'),a.indexOf('const empty='));
assert.ok(!shell.includes('chapter-hero850'));const catalog=a.slice(a.indexOf('function immersiveCatalog750('),a.indexOf('function legacyCatalog853('));assert.ok(!catalog.includes('type="range"'));assert.ok(!catalog.includes('Spotlight'));assert.ok(catalog.includes('data-store-rows860'));
for(const x of ['cart-dock860','cart-panel860','cashier-shelf860','scanner-station860','stockroom860','company-front860','person-station860','receiving-desk860','tag-desk860','register-desk860','bindCart860','await finishCart860();state.cart=[]'])assert.ok(a.includes(x),x);
assert.ok(!a.slice(a.indexOf('function discoveriesPage()'),a.indexOf('function discoveriesPage()')+200).includes('reviewHistoryMarkup()'));
assert.ok(g.includes("decision.tone==='red'?'hold':decision.tone==='green'?'verified':'pending'"));assert.ok(e.includes('package-review860'));assert.ok(c.includes('max-width:1000px'));assert.ok(c.includes('prefers-reduced-motion:reduce'));const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=860);assert.ok(w.includes("APP_BUILD='"+build+"'"));
console.log('V860 bounded all-product stage, direct workspaces, authoritative workflow outcomes and release wiring passed');
