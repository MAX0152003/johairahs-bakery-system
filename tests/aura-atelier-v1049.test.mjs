import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const read=path=>readFile(new URL('../'+path,import.meta.url),'utf8');
test('AURA 2027 palette is centralized and removes competing brown scanner treatment',async()=>{
 const css=await read('aura-atelier-v1049.css');
 for(const token of ['--aura-canvas:#f5f3ee','--aura-ink:#202824','--aura-forest:#245b47','--aura-brass:#b58a61'])assert.ok(css.includes(token),token);
 assert.match(css,/\.scanner-station860[\s\S]*?background:var\(--aura-surface-soft\)!important/);
 assert.match(css,/\.station-device870[\s\S]*?background:var\(--aura-forest\)!important/);
 assert.match(css,/\.lookup-controls[\s\S]*?grid-template-columns/);
 assert.match(css,/prefers-reduced-motion/);
});
test('AURA 2027 stylesheet is loaded by the retail bundle manifest',async()=>{
 const manifest=JSON.parse(await read('retail-style-sources-v410.json'));
 assert.ok(manifest.includes('/aura-atelier-v1049.css?v=1049'));
 const index=await read('index.html');
 assert.match(index,/app-build" content="1058"/);
 assert.match(index,/retail-bundle-v410\.css\?v=105800/);
 const worker=await read('sw.js');
 assert.match(worker,/APP_BUILD='1058'/);
 assert.match(worker,/johairahs-shell-v1058-aura-system-polish/);
});
