/** Unified Price Lookup contract test: no live secrets, remote API calls or billing. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const app=read('app.js');
const lens=read('gemini-lookup.js');
const html=read('index.html');
const sw=read('sw.js');
assert.match(app,/id="combinedResults"/,'one combined results area');
assert.match(app,/id="unifiedAISlot"/,'AI match occupies combined area');
assert.match(app,/window\.JohairahUnifiedLookup/,'camera and barcode identification API');
assert.match(app,/window\.JohairahUnifiedAI\?\.analyzePhoto/,'camera scan uses Gemini');
assert.match(app,/save_discovered_products/,'sourced matches preserved for Owner review');
assert.match(app,/OWNER-APPROVED PRICE/,'catalog prices remain separate');
assert.match(app,/Staff estimate · not approved/,'estimated prices cannot be approved');
assert.match(app,/input.capture='environment'/,'photo camera input');
assert.match(lens,/compressImage\(imageFile\)/,'photos compressed');
assert.match(lens,/window\.JohairahUnifiedAI=\{analyzePhoto,runSearch\}/,'shared scanner');
assert.doesNotMatch(lens,/geminiResultPanel/,'old separate Gemini panel removed');
assert.doesNotMatch(lens,/No verifiable Google Search links returned/,'repeated warnings removed');
assert.match(html,/app\.js\?v=15/,'fresh app asset');
assert.match(html,/gemini-lookup\.js\?v=15/,'fresh Lens asset');
assert.match(sw,/johairahs-shell-v15/,'service worker shell cache updated');
assert.match(read('gemini-lookup.css'),/combined-results/,'responsive unified results styling');
console.log('Unified Price Lookup contract tests passed.');

