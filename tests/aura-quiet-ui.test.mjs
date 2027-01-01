import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),app=read('app.js'),gc=read('gcash-v103.js'),css=read('ui-aura-v988.css');const part=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)+start.length));
test('shared shell and Profile stay clear of redundant extras',()=>{const shell=part('function shell(body)','const empty=');assert.doesNotMatch(shell,/aura-context988|<footer|id="luxeMap980"/);assert.match(shell,/aura-dock-profile-duplicate/);assert.doesNotMatch(part('function profilePage()','function pageBody()'),/Advanced tools|id="luxeMap980"/);assert.match(shell,/offline-pill/);assert.match(shell,/Skip to main content/);assert.match(shell,/id="j450Command"/)});
test('primary retail controls and preview disclaimers survive',()=>{const lookup=part('function lookupPage()','function syncRush872()');assert.doesNotMatch(lookup,/j410-staff-actions|flowWelcome700/);assert.match(lookup,/aura-secondary-disclosure/);for(const id of ['cameraScan','lookupSubmit','scanInput'])assert.ok(lookup.includes(id));const rack=part('function rackMarkup864','let rackPhotoFrame864');for(const key of ['data-rack-zone864','data-rack-index864'])assert.ok(rack.includes(key));assert.doesNotMatch(rack,/FIND YOUR FAVORITES|FEATURED \/ |data-rack-open864|data-rack-range864/);assert.equal(part('function catalogExtras865','function categoryShelves866').trim(),"function catalogExtras865(){return '';}");assert.doesNotMatch(rack,/data-panel865=\"bundle\"|data-view865=\"bundle\"|Build a bundle/)});
test('safety, authorization and operator controls remain',()=>{assert.match(gc,/A receipt alone is not proof of payment/);assert.match(gc,/id="gcVerify"/);assert.match(gc,/id="gcMarkClaimed"/);assert.match(app,/Stock updates only after review and posting/);assert.match(app,/Owner code required for refunds/);assert.match(app,/id="generateStaffCode"/);assert.match(app,/id="encryptedCatalog"/);assert.doesNotMatch(app,/id="rushMode872"|id="livingFeedbackTest892"/);assert.match(app,/function recordRush872\(/);assert.match(app,/id="livingSound892"/);assert.match(css,/aura-secondary-disclosure>summary:focus-visible/)});

test('catalog right-edge overlay layer is removed',()=>{const catalogCss=read('ui-catalog-v865.css');assert.match(catalogCss,/V1051: remove the unwanted right-edge/);assert.match(catalogCss,/rack-main865::after/);assert.match(catalogCss,/overflow-x:clip!important/)});

test('approved product detail removes the clutter and targets the real enlarged viewer',()=>{
 const sheet=read('aura-product-sheet-v1063.css');
 assert.match(app,/className='j360-photo-viewer inspection-view878'/);
 assert.doesNotMatch(app,/className='j410-product-nav'/);
 assert.doesNotMatch(app,/className='minimal-detail-actions925'/);
 assert.doesNotMatch(app,/className='j361-showcase-zoom'/);
 assert.doesNotMatch(app,/tools\.className='inspection-tools878'/);
 for(const control of ['.j410-product-nav','.j361-showcase-zoom','.j363-orbit-open','.product-angles','.minimal-detail-actions925'])assert.ok(sheet.includes(control),'missing removal selector '+control);
 assert.ok(sheet.includes('dialog.j360-photo-viewer.inspection-view878 .inspection-tools878'));
 assert.ok(sheet.includes('background:transparent!important'));
 assert.ok(sheet.includes('product-display-stage:has(img[data-qc-gate="1"]:not(.photo-cutout-applied))'));
});
