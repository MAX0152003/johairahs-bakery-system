import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('ui-retail-v410.css').split('/* V671 — borderless retail UI')[1];
assert.ok(css);
for(const selector of ['.ops-kpi','.j311-launch-grid>button','.j458-status','.divider','.j458-overview','.jhb-priority-v260','.topbar.j311-topbar','.bottom-nav.j361-glass-dock','dialog.premium-preview670'])assert.ok(css.includes(selector),selector);
assert.ok(css.includes('border:0!important'));assert.ok(css.includes('box-shadow:none!important'));assert.ok(css.includes('background:transparent!important'));assert.ok(css.includes(':focus-visible'));assert.ok(!css.includes('outline:none'));
const h=read('index.html'),sw=read('sw.js');const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=671);assert.ok(sw.includes("APP_BUILD='"+build+"'"));const style=h.match(/\/retail-bundle-v410\.css\?v=\d+/)?.[0];assert.ok(style&&sw.includes(style));assert.ok(sw.includes('/retail-bundle-v410.css?v=67100'));
console.log('V671 borderless UI selectors, focus preservation and cache version checks passed');
