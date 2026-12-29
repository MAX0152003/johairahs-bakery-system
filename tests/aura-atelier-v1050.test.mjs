import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('aura-atelier-v1050.css');
const html=read('index.html'),worker=read('sw.js'),manifest=JSON.parse(read('retail-style-sources-v410.json'));
test('V1050 Price Lookup overrides the stale brown scanner and restores accessible button contrast',()=>{
 assert.ok(manifest.includes('/aura-atelier-v1050.css?v=1050'));
 assert.match(css,/\.scanner-station860\{[\s\S]*?background:var\(--aura-surface-soft\)!important/);
 assert.match(css,/\.station-device870\{[\s\S]*?background:var\(--aura-forest\)!important/);
 assert.match(css,/#lookupSubmit\{[\s\S]*?color:var\(--aura-ink\)!important/);
 assert.match(css,/#lookupSubmit svg\{[\s\S]*?stroke:currentColor!important/);
 assert.match(css,/@media\(max-width:520px\)/);
 assert.match(css,/@media\(prefers-reduced-motion:reduce\)/);
});
test('V1051 release identity, asset URLs and service-worker cache are synchronized',()=>{
 assert.match(html,/app-build" content="1058"/);
 assert.match(html,/retail-bundle-v410\.css\?v=105800/);
 assert.match(worker,/const APP_BUILD='1058'/);
 assert.match(worker,/johairahs-shell-v1058-aura-system-polish/);
 for(const path of [...html.matchAll(/(?:href|src)="(\/[^"]+\?v=105300)"/g)].map(x=>x[1]))assert.ok(worker.includes("'"+path+"'"),path);
});
