import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const css=read('ui-retail-v410.css').split('/* V671 — borderless retail UI')[1];
assert.ok(css);
for(const selector of ['.ops-kpi','.j311-launch-grid>button','.j458-status','.divider','.j458-overview','.jhb-priority-v260','.topbar.j311-topbar','.bottom-nav.j361-glass-dock','dialog.premium-preview670'])assert.ok(css.includes(selector),selector);
assert.ok(css.includes('border:0!important'));assert.ok(css.includes('box-shadow:none!important'));assert.ok(css.includes('background:transparent!important'));assert.ok(css.includes(':focus-visible'));assert.ok(!css.includes('outline:none'));
const h=read('index.html'),sw=read('sw.js');assert.ok(h.includes('content="671"'));assert.ok(sw.includes("APP_BUILD='671'"));assert.ok(h.includes('/retail-bundle-v410.css?v=67100'));assert.ok(sw.includes('/retail-bundle-v410.css?v=67100'));
console.log('V671 borderless UI selectors, focus preservation and cache version checks passed');
