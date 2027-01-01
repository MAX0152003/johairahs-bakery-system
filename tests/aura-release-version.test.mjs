import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {currentAppBuild,currentAppVersion,compareAppBuild} from '../ui-motion-v310.mjs';

const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const html=read('index.html');
const worker=read('sw.js');
const app=read('app.js');
const id=html.match(/name="app-build" content="(\d+)"/)?.[1];

test('single synchronized release identity and explicit release channel',()=>{
 assert.ok(id);
 assert.ok(Number(id)>1000);
 assert.ok(html.includes('name="app-release-channel" content="production"')||html.includes('name="app-release-channel" content="preview"'));
 assert.ok(worker.includes("const APP_BUILD='"+id+"';"));
 assert.ok(worker.includes("johairahs-shell-v"+id+"-"));
 const doc={querySelector:()=>({content:id})};
 assert.equal(currentAppBuild(doc),id);
 assert.equal(currentAppVersion(doc),'V'+id);
 assert.ok(app.includes('App version</strong><span>${html(currentAppVersion())}'));
 assert.ok(app.includes('app-release-channel'));
 assert.notEqual(compareAppBuild('1000',id),'current');
});

test('release asset query versions match service worker; product cache namespaces unchanged',()=>{
 const suffix='?v='+id+'00';
 const publicBuild=read('scripts/build-public-v454.cjs');
 for(const file of ['aura-drawer-v1062.css','aura-ux-laws-v1062.css','aura-product-sheet-v1063.css']){
  assert.ok(publicBuild.includes('"'+file+'"'),'public asset allowlist includes '+file);
 }
 const assets=['/retail-bundle-v410.css','/aura-drawer-v1062.css','/aura-ux-laws-v1062.css','/aura-product-sheet-v1063.css','/app.js'].map(path=>path+suffix);
 for(const path of assets){
  assert.ok(html.includes(path),'HTML references '+path);
  assert.ok(worker.includes(path),'service worker caches '+path);
 }
 for(const source of [html,app,worker])assert.equal(source.includes('?v=100000'),false);
 assert.ok(worker.includes("const PRODUCT_CUTOUTS='johairahs-verified-product-cutouts-v575'"));
 assert.ok(worker.includes("const PRODUCT_PHOTOS='johairahs-product-images-v81'"));
 assert.ok(worker.includes("const SCRIPTS='johairahs-scripts-v81'"));
});

test('GCash memory-bounded OCR modules use explicit matching service-worker cache keys',()=>{
 const source=read('gcash-v103.js');
 for(const path of ['receipt-fast-v282.mjs?v=288','receipt-media-v127.mjs?v=288']){
  assert.ok(source.includes("'./"+path+"'"));
  assert.ok(worker.includes("'/"+path+"'"));
 }
});
