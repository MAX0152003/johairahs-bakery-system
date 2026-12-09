import assert from 'node:assert/strict';import fs from 'node:fs';const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const a=read('app.js'),c=read('ui-retail-v410.css').split('/* V701–V710:')[1],h=read('index.html'),sw=read('sw.js'),browser=read('scripts/retail-layout-v410.cjs');
assert.ok(c);for(const s of ['.flow-hero700>.flow-welcome700','.flow-hero700>.j458-status','.flow-metric-label710','.bakery-kpis','.smart-expiry-form','.bakery-form-grid','min-inline-size:0!important','grid-template-columns:minmax(0,1fr)!important','data-net-tone710=positive','.sale-net>small','.flow-dock700.bottom-nav.j361-glass-dock','safe-area-inset-bottom'])assert.ok(c.includes(s),s);
for(const s of ['flow-repair710','<div class="flow-hero700">','flow-metric-label710','data-net-tone710'])assert.ok(a.includes(s),s);
for(const s of ['welcome not full width','form field overflow','metric icon alignment','Removed popup reappeared'])assert.ok(browser.includes(s),s);
assert.ok(!browser.includes('bindProductContext'));const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=710);assert.ok(sw.includes("APP_BUILD='"+build+"'"));for(const asset of ['/app.js?v=71000','/retail-bundle-v410.css?v=71000'])assert.ok(sw.includes(asset));
console.log('V701–V710 UI geometry, contrast, browser fixtures and release asset assertions passed');
