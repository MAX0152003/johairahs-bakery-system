import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const a=read('app.js'),c=read('ui-retail-v410.css'),h=read('index.html'),sw=read('sw.js');
for(const marker of ['premium-ui670','premium-dashboard670','premium-owner-metrics670','premium-owner-grid670','premium-profile670','premium-scanner670','premium-catalog670','premium-preview670','data-metric670']){assert.ok(a.includes(marker),marker);assert.ok(c.includes(marker)||marker==='premium-owner-grid670',marker);}
assert.ok(a.includes("['admin','lookup','products','gcash','profile']"));
assert.ok(a.includes("['lookup','catalog','checkout','gcash','profile']"));
assert.ok(a.includes('src="/icon-192.png"'));
assert.ok(!a.includes('bindProductContext'));assert.ok(!a.includes('nativeHistory610'));assert.ok(!a.includes('j360SwipeStart'));
assert.ok(c.includes('object-fit:contain!important'));assert.ok(c.includes('background:transparent!important'));assert.ok(c.includes('prefers-reduced-motion:reduce'));assert.ok(c.includes('min-width:1050px'));
assert.ok(h.includes('name="app-build" content="670"'));assert.ok(sw.includes("APP_BUILD='670'"));for(const asset of ['/app.js?v=67000','/retail-bundle-v410.css?v=67000']){assert.ok(h.includes(asset));assert.ok(sw.includes(asset));}
console.log('V651–V670 premium visual scope, actual branding, preserved navigation and release asset checks passed');
