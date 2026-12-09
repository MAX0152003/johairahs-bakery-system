import assert from 'node:assert/strict';
import fs from 'node:fs';
import {sectionLayouts851,sectionLayout851,decorateSections851,chapters850} from '../scenes-v840.mjs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
assert.deepEqual(Object.keys(sectionLayouts851).sort(),Object.keys(chapters850).sort());
const css=read('ui-retail-v410.css');
for(const [page,rules] of Object.entries(sectionLayouts851)){assert.equal(sectionLayout851(page),rules);assert.ok(rules.length>0,page);for(const [selector,kind] of rules){assert.ok(selector);assert.ok(['reel','shelf','results','basket','summary','chart'].includes(kind)||css.includes('data-layout851='+kind),kind)}}
assert.equal(typeof decorateSections851,'function');
assert.equal(decorateSections851({querySelectorAll:()=>[]},'lookup'),0);
const heading={dataset:{}},el={dataset:{},querySelector:()=>heading};
assert.equal(decorateSections851({querySelectorAll:s=>s==='.lookup-workspace'?[el]:[]},'lookup'),1);
assert.equal(el.dataset.layout851,'capture');assert.equal(heading.dataset.section851,'01');
const h=read('index.html'),sw=read('sw.js'),a=read('app.js');const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=851);assert.ok(sw.includes("APP_BUILD='"+build+"'"));assert.ok(a.includes('scenes-v840.mjs?v='+build+'00'));assert.ok(a.includes('interactive-v780.mjs?v='+build+'00'));assert.ok(sw.includes('/interactive-v780.mjs?v=85100'));assert.ok(read('scenes-v840.mjs').includes('decorateSections851(work,page)'));
console.log('V851 module compositions, existing-node decoration, responsive styles and release assets passed');
