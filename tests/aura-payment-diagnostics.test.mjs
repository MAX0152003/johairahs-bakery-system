import {readFileSync} from 'node:fs';
import test from 'node:test';import assert from 'node:assert/strict';import {claimUiGuard,receiptReviewEvidence} from '../gcash-claim-guard-v254.mjs';import {loadedPhotoReview,readinessTask} from '../aura-evolution-previews.mjs';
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

test('GCash shows claim and payment as separate results',async()=>{
 const {receiptResultLabels}=await import('../gcash-v103.js');
 assert.deepEqual(receiptResultLabels({...result}),{claim:'Not claimed',payment:'Verified received'});
 assert.deepEqual(receiptResultLabels({...result,status:'already_claimed'}),{claim:'Already claimed',payment:'Verified received'});
 assert.deepEqual(receiptResultLabels({...result,status:'recorded_claim',verified_payment:false}),{claim:'Claim recorded',payment:'Not verified'});
 assert.deepEqual(receiptResultLabels({...result,status:'conflict'}),{claim:'Review required',payment:'Review payment evidence'});
 assert.equal(receiptResultLabels({...result,visual_warning:true}).payment,'Review payment evidence');
 assert.equal(receiptResultLabels({status:'reserved'}).claim,'Claim in progress');
 assert.equal(receiptResultLabels({...result},[{code:'reference'}]).payment,'Review payment evidence');
 assert.deepEqual(receiptResultLabels({}),{claim:'Status unavailable',payment:'Not verified'});
});

test('readiness awaits only its own deadline and discards cancelled results',async()=>{
 const slow=new AbortController();
 assert.deepEqual(await readinessTask(()=>new Promise(()=>{}),slow.signal,5),{kind:'timeout',value:undefined});
 const results=await Promise.all([readinessTask(()=>42,slow.signal,100),readinessTask(()=>{throw Error('offline')},slow.signal,100)]);
 assert.deepEqual(results,[{kind:'done',value:42},{kind:'failed',value:undefined}]);
 const cancelled=new AbortController();let invoked=false;
 const result=readinessTask(()=>{invoked=true},cancelled.signal);cancelled.abort();
 assert.equal((await result).kind,'cancelled');assert.equal(invoked,false);
});
