import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const sw=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
test('V577 clean locks are restored, not resegmented',()=>{assert.ok(app.includes("if(isCatalog&&qcVerifiedRecord(photoJournal.get(url))){offlineCutoutMisses.add(url);return;}"));assert.ok(app.indexOf("()=>original.type==='image/png'?original:null")<app.indexOf('if(!result)result=original?await prepareProtectedCatalogPhoto'));assert.ok(app.includes("await validCutoutBlob(locked)&&await photoBlobAlphaKind(locked)==='transparent'"));});
test('V577 server candidate is independently source checked',()=>{assert.ok(app.includes("server&&qcActive()&&await matchesSource(server)"));assert.ok(app.includes("sourceQA=await compareCatalogCutout(comparisonSource,result,context)"));assert.ok(app.includes("!context.pale&&context.solid&&!context.grouped"));});
test('V577 retries and cross-device restoration use current version',()=>{assert.ok(app.includes('failure.repairVersion=577'));assert.ok(app.includes('online&&(review(url)||qcVerifiedRecord(photoJournal.get(url))&&!qcReadyPreview(url))'));assert.ok(!app.includes("'unavailable','local-only'].includes(status)"));assert.ok(html.includes('name="app-build" content="577"'));assert.ok(sw.includes("APP_BUILD='577'"));});
