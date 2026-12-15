import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {currentAppBuild,currentAppVersion,compareAppBuild} from '../ui-motion-v310.mjs';const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');const doc=value=>({querySelector:()=>({content:value})});
test('profile uses the shell build with the explicit preview label',()=>{const a=read('app.js'),h=read('index.html'),build=h.match(/app-build" content="(\d+)"/)[1];assert.equal(currentAppBuild(doc(build)),build);assert.equal(currentAppVersion(doc(build)),'V'+build);assert.equal(currentAppVersion(doc('500')),'V500');assert.equal(currentAppVersion(doc('bad')),'Version unavailable');assert.match(a,/App version<\/strong><span>\$\{html\(currentAppVersion\(\)\)\}/);assert.ok(a.includes('app-release-channel'));assert.doesNotMatch(a,/V363\.0|V363 device diagnostics/)});
test('update comparison distinguishes current, newer, older and missing builds',()=>{assert.equal(compareAppBuild('382','383'),'update');assert.equal(compareAppBuild('383','383'),'current');assert.equal(compareAppBuild('383','382'),'older');assert.equal(compareAppBuild(null,'383'),'unknown');assert.equal(compareAppBuild('383','invalid'),'unknown');assert.doesNotMatch(read('ui-motion-v310.mjs'),/release-check=363/)});

test('server rollback is offered as an explicit action without deleting user storage',()=>{const m=read('ui-motion-v310.mjs'),r=read('release-recovery.html'),s=read('sw.js');assert.ok(m.includes('Server rollback available'));assert.ok(m.includes('/release-recovery.html?build='));assert.doesNotMatch(m,/Server is serving an older build/);assert.ok(r.includes('registration.update()'));assert.ok(r.includes('await waitForRelease(target,registration)'));assert.ok(s.includes('JHB_RELEASE_INFO'));assert.doesNotMatch(r,/localStorage\.clear|deleteDatabase|caches\.delete|\.unregister\(/)});

test('recovery is in the offline shell and requires the target worker to control the page',()=>{
 const a=read('app.js'),r=read('release-recovery.html'),s=read('sw.js');
 assert.match(s,/const critical=new Set\(\['\/index.html','\/','\/release-recovery.html'/);
 assert.match(s,/cache.match\('\/release-recovery.html'\)/);
 assert.match(r,/const current=await identify\(sw.controller\);if\(current===target\)return/);
 assert.doesNotMatch(r,/identify\(active\)===target/);
 assert.doesNotMatch(a,/if\(updatedController\)return/);
 assert.match(r,/close other bakery tabs/);
});
