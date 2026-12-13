import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {auraMotionDuration} from '../ui-motion-v310.mjs';
test('critical workflows use bounded cosmetic motion',()=>{for(const screen of ['checkout','lookup','gcash','receipts','inventory'])assert.equal(auraMotionDuration(440,{closest:()=>({dataset:{screen}})}),100);assert.equal(auraMotionDuration(440,{closest:()=>({dataset:{screen:'catalog'}})}),260);assert.equal(auraMotionDuration(-1),0);assert.equal(auraMotionDuration(NaN),0);assert.equal(auraMotionDuration(55),55)});
test('responsive rules remain scoped and preserve local scroll and offline asset keys',()=>{const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');const css=read('ui-aura-v988.css'),worker=read('sw.js');assert.match(css,/viewport utilization/);assert.match(css,/\.aura988\.j361-shell \.content\{max-width:none!important/);assert.match(css,/padding-bottom:calc\(92px \+ env\(safe-area-inset-bottom,0px\)\)/);assert.match(css,/\.j361-workspace\.signature-work951\{padding-bottom:12px!important/);assert.match(css,/overflow-x:auto!important;overscroll-behavior-x:contain/);assert.match(worker,/motion-v1001\.js/);assert.match(worker,/johairahs-shell-v1008-gcash-verdict-and-locked-photos/);assert.match(worker,/johairahs-product-images-v81/)});

test('offline readiness audits current gallery/cache revision rather than stale catalog image',async()=>{
 const {cacheAudit}=await import('../roadmap-operations-v195.mjs');
 const p={id:'a',image_url:'https://example.com/stale.png'},gallery='https://example.com/gallery.png',claim={sourceUrl:()=>gallery+'#jhb-photo-rev=current'};
 assert.deepEqual(cacheAudit([p],{...claim,originals:[p.image_url]}),{total:1,cached:0,missing:0,backed:0,unknown:1});
 assert.equal(cacheAudit([p],{...claim,originals:[gallery]}).cached,1);
 assert.equal(cacheAudit([p],{...claim,processed:[gallery+'#old']}).cached,0);
 assert.equal(cacheAudit([p],{...claim,processed:[gallery+'#jhb-photo-rev=current']}).cached,1);
 assert.equal(cacheAudit([p],{sourceUrl:()=>'',originals:[p.image_url]}).missing,1);
 const source=fs.readFileSync(new URL('../app.js',import.meta.url),'utf8');
 assert.match(source,/selectedApprovedPhoto\(p,null\)/);
 assert.match(source,/qcVerifiedRecord\(photoJournal\.get\(value\)\)/);
});
