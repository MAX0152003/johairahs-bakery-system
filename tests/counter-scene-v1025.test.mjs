import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('counter display takes only approved local cutouts and preserves fallback for search',()=>{
 const app=read('app.js');const section=app.slice(app.indexOf('function mountBakeryCounter1025'),app.indexOf('function bindCurrentRack864'));
 assert.match(section,/staffCatalogSearch\.trim\(\)/);
 assert.match(section,/selectedApprovedPhoto\(p\)/);
 assert.match(section,/strictCatalogVisual\(p,chosen\.url/);
 assert.match(section,/catalogPreviewKinds\.get\(image\)!=='transparent'/);
 assert.match(section,/nativeAllowed610\('checkout'\)/);
 assert.match(section,/validateCheckoutItems\(next,state\.products\)/);
 assert.doesNotMatch(section,/checkoutForm|submitSale|\.rpc\(/);
});
test('counter CSS and module are versioned and work with reduced motion',()=>{
 const css=read('ui-counter-v1025.css'),worker=read('sw.js'),html=read('index.html');
 assert.match(css,/prefers-reduced-motion:no-preference/);
 assert.match(html,/ui-counter-v1025\.css\?v=102500/);
 assert.match(worker,/counter-scene-v1025\.mjs\?v=102500/);
 assert.match(worker,/counter-board-v1025\.svg/);
});
