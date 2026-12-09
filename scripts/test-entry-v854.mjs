import assert from 'node:assert/strict';import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),a=read('app.js'),h=read('index.html'),w=read('sw.js');
for(const token of ['entryDeadline854(db.auth.getUser()','entryDeadline854(db.auth.getSession()','global:{fetch:authFetch854}','function bindLogin854','state.busy=true','loginStatus854','Role verification','Optional visual effects unavailable'])assert.ok(a.includes(token),token);
for(const token of ['entryRecovery854','retryEntry854','freshEntry854','alternateEntry854','setTimeout(()=>recover','entry=854&reload='])assert.ok(h.includes(token),token);
assert.ok(!h.includes('localStorage.clear()'));assert.ok(!h.includes('indexedDB.deleteDatabase'));assert.ok(!h.includes('caches.delete('));const build=Number(h.match(/name="app-build" content="(\d+)"/)?.[1]);assert.ok(build>=854);assert.ok(w.includes("APP_BUILD='"+build+"'"));
assert.ok(w.includes('/app.js?v=85400'));assert.ok(w.includes('/retail-bundle-v410.css?v=85400'));
console.log('V854 startup recovery, login binding, bounded auth reads and retained offline data checks passed');
