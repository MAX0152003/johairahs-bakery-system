import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {lockedPhotoDisplayPath} from '../catalog-locked-photo-v1007.mjs';

const read=(path)=>fs.readFile(new URL('../'+path, import.meta.url),'utf8');
const source=await read('catalog-locked-photo-v1007.mjs');
const manifest=JSON.parse(source.match(/Object\.freeze\((\{[\s\S]*?\})\);/)[1]);
const fixtures=Object.entries(manifest);
assert.equal(fixtures.length,4);

for(const [id,entry] of fixtures) {
 const snapshot={...entry,id,active:true,merged_into:null,image_url_locked:true};
 test('display mask only for exact locked '+entry.name,async()=>{
  assert.equal(lockedPhotoDisplayPath(snapshot,entry.image_url),entry.asset);
  const sw=await read("sw.js");
  const build=await read("scripts/build-public-v454.cjs");
  assert.ok(sw.includes(JSON.stringify(entry.asset)));
  assert.ok(build.includes(JSON.stringify(entry.asset.slice(1))));
  for(const key of ['name','brand','pack_size','barcode','image_url','photo_revision','id']) {
   assert.equal(lockedPhotoDisplayPath({...snapshot,[key]:'changed'},entry.image_url),'',key);
  }
  assert.equal(lockedPhotoDisplayPath({...snapshot,image_url_locked:false},entry.image_url),'');
  assert.equal(lockedPhotoDisplayPath({...snapshot,active:false},entry.image_url),'');
  assert.equal(lockedPhotoDisplayPath({...snapshot,merged_into:'elsewhere'},entry.image_url),'');
  assert.equal(lockedPhotoDisplayPath(snapshot,'https://example.org/alternate-angle.jpg'),'');
 });
 test('mask embeds byte-for-byte original and contains no active content: '+entry.name,async()=>{
  const svg=await read(entry.asset.slice(1));
  assert.doesNotMatch(svg,/<script|onload=|<foreignObject|https:\/\//i);
  const embedded=Buffer.from(svg.match(/href="data:image\/jpeg;base64,([A-Za-z0-9+/=]+)"/)[1],'base64');
  assert.equal(createHash('sha256').update(embedded).digest('hex'),entry.sourceSHA256);
  assert.match(svg,/<clipPath id="package"><path d="M [\d .A-Z]+"\/><\/clipPath>/);
  const embeddedSize=entry.pack_size==="1.8 liters" ? 800 : 447;
  assert.ok(svg.includes(`<image width="${embeddedSize}" height="${embeddedSize}" clip-path="url(#package)"`));
 });
}
test('strict catalog checks dangerous-source hold and preserves original on asset error',async()=>{
 const {runInNewContext}=await import('node:vm');
 const app=await read('app.js');
 const render=app.slice(app.indexOf('function royalMiniReviewedDisplayPath('),app.indexOf('function catalogVerifiedForDisplay('));
 const failedRestoredPhotosV568=new Map();
 const sandbox={failedRestoredPhotosV568,photoKnownWrong981:()=>false,reportedLidLoss952:()=>true,lockedPhotoDisplayPath,basePhotoUrl:x=>x.split('#')[0],URL,location:{origin:'https://store.test'},catalogPreviewKinds:new Map(),ownerPhotoBackupUrl:()=>''};
 const visual=runInNewContext(render+'\nstrictCatalogVisual',sandbox);
 const [id,e]=fixtures.find(([,f])=>f.pack_size==='200g');
 const p={...e,id,active:true,image_url_locked:true};
 const src=e.image_url+'#jhb-photo-rev='+e.photo_revision;
 const derived='https://store.test'+e.asset;
 assert.equal(visual(p,src),derived);
 assert.equal(sandbox.catalogPreviewKinds.get(derived),'transparent');
 assert.equal(visual({...p,photo_revision:'new-revision'},src),e.image_url);
 failedRestoredPhotosV568.set(id+'|'+src,new Set([derived]));
 assert.equal(visual(p,src),e.image_url);
 sandbox.photoKnownWrong981=()=>true;
 assert.equal(visual(p,src),'');
});
