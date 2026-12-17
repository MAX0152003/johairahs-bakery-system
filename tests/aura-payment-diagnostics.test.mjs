import {readFileSync} from 'node:fs';
import test from 'node:test';import assert from 'node:assert/strict';import {claimUiGuard,receiptReviewEvidence} from '../gcash-claim-guard-v254.mjs';import {loadedPhotoReview} from '../aura-evolution-previews.mjs';
const req={p_ref:'1234567890123',p_amount:1250};const result={status:'recorded',reference:req.p_ref,amount_cents:1250,verified_payment:true};
test('claim remains blocked for duplicate, offline, conflicting or incomplete evidence',()=>{for(const r of [{...result,status:'already_claimed'},{...result,reference:'9999999999999'},{...result,receipt_amount_mismatch:true},{...result,receipt_recipient_mismatch:true},{...result,receipt_time_mismatch:true},{...result,receipt_primary_missing:true}])assert.equal(claimUiGuard(r,req,true).allowed,false);assert.equal(claimUiGuard(result,req,false).allowed,false);assert.equal(claimUiGuard(result,req,true).allowed,true)});
test('image warning and unverified receipt never become a fraud verdict or verified funds',()=>{const x=receiptReviewEvidence({...result,visual_warning:true,verified_payment:false},req,true);assert.equal(x.verified,false);assert.equal(x.claim.allowed,false);assert.deepEqual(x.issues.map(v=>v.code),['image','unconfirmed']);assert.equal(receiptReviewEvidence(result,req,true).issues.length,0)});
test('photo diagnostics partition active catalog without altering photo locks',()=>{const p=[{id:'1',image_url_locked:true},{id:'2'},{id:'3',image_url:'a'},{id:'4',image_url:'b'},{id:'5',image_url:'c'},{id:'6',active:false}];const before=JSON.stringify(p);assert.deepEqual(loadedPhotoReview(p,[],x=>({issue:x.id==='3',checked:x.id==='4'})),{active:5,protected:1,missing:1,needsReview:1,checked:1,unverified:1});assert.equal(JSON.stringify(p),before)});

test('GCash result contrast is scoped to the result title, hint and evidence details',()=>{
 const css=readFileSync(new URL('../ui-aura-v988.css',import.meta.url),'utf8');
 assert.ok(css.includes(':root[data-j450-theme=dark] #gcResultDialog.j331-result #gcResultTitle{color:var(--j454-ink,#edf4ee)!important}'));
 assert.ok(css.includes(':root[data-j450-theme=dark] #gcResultDialog.j331-result #gcDialogContent>.gc-popup-note{color:#ccd8cf!important}'));
 assert.ok(css.includes('#gcResultDialog.j331-result .j331-receipt-sheet .aura-evidence-row small{color:#ccd8cf!important}'));
});

test('GCash editor preserves a complete payment frame through glare and partial OCR',async()=>{
 const {receiptFrameBounds,receiptEditorCrop}=await import('../receipt-crop-v285.mjs');
 const w=180,h=240,pixels=new Uint8ClampedArray(w*h*4);
 const paint=(l,t,r,b,v)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++)pixels.set([...v,255],(y*w+x)*4)};
 paint(0,0,w,h,[63,52,45]);paint(35,51,138,210,[11,40,103]);paint(44,66,129,188,[207,207,199]);
 // Glare and a brighter middle section must not eliminate the muted header.
 paint(43,66,130,114,[120,116,103]);paint(44,115,129,166,[250,239,211]);
 const frame=receiptFrameBounds(pixels,w,h);assert.ok(frame);
 const box=receiptEditorCrop(frame,{fields:{ref:'1234567890123',amount:'12.50'},lines:[]});
 assert.ok(box[0]<.20&&box[1]<.22&&box[2]>.76&&box[3]>.87);
 // A single strip does not justify a crop. Missing or unlocated identity also keeps the original.
 paint(0,0,w,h,[63,52,45]);paint(35,100,138,108,[11,40,103]);
 assert.equal(receiptFrameBounds(pixels,w,h),null);
 const line=(text,y)=>({text,bbox:{x0:32,x1:145,y0:y,y1:y+8}}),lines=[line('Test Recipient',52),line('Total amount 12.50',101),line('Ref No. 1234567890123',122),line('Dec 10 2026 8:30 AM',130)];
 assert.deepEqual(receiptEditorCrop(null,{lines,width:w,height:h,fields:{ref:'1234567890123',amount:'12.50',time:'2026-12-10T08:30'}}),[0,0,1,1]);
 const fallback=receiptEditorCrop(null,{lines,width:w,height:h,fields:{ref:'1234567890123',amount:'12.50',time:'2026-12-10T08:30',recipientName:'Test Recipient'}});
 assert.ok(fallback[1]<52/h&&fallback[1]>0&&fallback[3]>138/h&&fallback[3]<1);
});
