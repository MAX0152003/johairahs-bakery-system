import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {sourceCutoutQA} from '../catalog-publication-v575.mjs';
import {lockedPhotoDisplayPath} from '../catalog-locked-photo-v1007.mjs';
const app=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
const select=app.slice(app.indexOf('function royalMiniReviewedDisplayPath('),app.indexOf('function catalogVerifiedForDisplay('));
function choose(overrides={},p={},manual=false){
 const context={lockedPhotoDisplayPath,failedRestoredPhotosV568:new Map(),photoKnownWrong981:()=>false,reportedLidLoss952:()=>false,basePhotoUrl:v=>v,ownerPhotoBackupUrl:()=>'',markedRepair:()=>null,photoJournal:new Map(),inspectedCatalogAsset:()=>'',isImmutableCatalogAsset:()=>false,photoReviewVisual981:()=>'',photoReport981:()=>'',qcReadyPreview:()=>'',backgroundPhotoAccount602:'u',state:{user:{id:'u'}},backgroundVisual602:()=> 'cloud',...overrides};
 return vm.runInNewContext(select+';strictCatalogVisual(p,"original","backup",manual)',{...context,p:{id:'p',image_url:'original',...p},manual});
}
test('cloud cannot replace owner lock, manual image, or reported missing lid',()=>{
 assert.equal(choose({}, {image_url_locked:true}),'original');
 assert.equal(choose({}, {},true),'original');
 assert.equal(choose({markedRepair:()=>({locked:true}),inspectedCatalogAsset:()=> 'curated'}),'curated');
 assert.equal(choose({reportedLidLoss952:()=>true}),'original');
 assert.equal(choose({photoKnownWrong981:()=>true}),'');
});
test('known good and manually inspected images outrank unverified cloud; retain original',()=>{
 assert.equal(choose({qcReadyPreview:()=> 'local'}),'local');
 assert.equal(choose({inspectedCatalogAsset:()=> 'curated'}),'curated');
 assert.equal(choose(),'original');
 assert.equal(choose({backgroundVisual602:()=> ''}),'original');
 assert.equal(choose({photoReport981:()=> 'repair'}),'original');
});
test('source alpha proves pale lid outside colored anchors and rejects its removal',()=>{
 const w=100,h=100,p=new Uint8ClampedArray(w*h*4);
 for(let y=30;y<80;y++)for(let x=25;x<75;x++)p.set([30,80,160,255],(y*w+x)*4);
 for(let y=12;y<30;y++)for(let x=30;x<70;x++)p.set([246,246,246,255],(y*w+x)*4);
 const damaged=new Uint8ClampedArray(p);
 for(let y=12;y<30;y++)for(let x=30;x<70;x++)damaged.fill(0,(y*w+x)*4,(y*w+x)*4+4);
 assert.equal(sourceCutoutQA(p,w,h,damaged,w,h,{solid:true}).reason,'existing-alpha-product-detail-removed');
 assert.equal(sourceCutoutQA(p,w,h,p,w,h,{solid:true}).ok,true);
 const extra=p.slice();for(let y=12;y<30;y++)for(let x=5;x<22;x++)extra.set([246,246,246,255],(y*w+x)*4);
 assert.equal(sourceCutoutQA(p,w,h,extra,w,h,{solid:true}).ok,false);
 assert.match(fs.readFileSync(new URL('../photo-pipeline-v579.mjs',import.meta.url),'utf8'),/existing-alpha-retained-needs-review/);
});

test('no unverified direct detail replacement; explicit repair protects locked products and tries detached OCR first',()=>{assert.match(app,/catalogProduct\?\.image_url_locked\|\|marked\?\.locked/);assert.match(app,/strictCatalogVisual\(productBy\(catalogProduct.id\)\|\|catalogProduct,url,detail.dataset.photoBackup,detail.dataset.photoManual==='1'\)===visual/);assert.match(app,/Cloud candidates/);assert.match(app,/toggle.checked=true/);const pipeline=fs.readFileSync(new URL('../photo-pipeline-v579.mjs',import.meta.url),'utf8');assert.match(pipeline,/manual\?\[advanced,white,cpu,local,neural\]/);assert.match(pipeline,/existing-alpha-retained-needs-review/)});
