import test from 'node:test';import assert from 'node:assert/strict';import {claimUiGuard,receiptReviewEvidence,receiptResultDecision} from '../gcash-claim-guard-v254.mjs';import {loadedPhotoReview} from '../aura-evolution-previews.mjs';
const req={p_ref:'1234567890123',p_amount:1250};const result={status:'recorded',reference:req.p_ref,amount_cents:1250,verified_payment:true};
test('claim remains blocked for duplicate, offline, conflicting or incomplete evidence',()=>{for(const r of [{...result,status:'already_claimed'},{...result,reference:'9999999999999'},{...result,receipt_amount_mismatch:true},{...result,receipt_recipient_mismatch:true},{...result,receipt_time_mismatch:true},{...result,receipt_primary_missing:true}])assert.equal(claimUiGuard(r,req,true).allowed,false);assert.equal(claimUiGuard(result,req,false).allowed,false);assert.equal(claimUiGuard(result,req,true).allowed,true)});
test('image warning and unverified receipt never become a fraud verdict or verified funds',()=>{const x=receiptReviewEvidence({...result,visual_warning:true,verified_payment:false},req,true);assert.equal(x.verified,false);assert.equal(x.claim.allowed,false);assert.deepEqual(x.issues.map(v=>v.code),['image','unconfirmed']);assert.equal(receiptReviewEvidence(result,req,true).issues.length,0)});
test('photo diagnostics partition active catalog without altering photo locks',()=>{const p=[{id:'1',image_url_locked:true},{id:'2'},{id:'3',image_url:'a'},{id:'4',image_url:'b'},{id:'5',image_url:'c'},{id:'6',active:false}];const before=JSON.stringify(p);assert.deepEqual(loadedPhotoReview(p,[],x=>({issue:x.id==='3',checked:x.id==='4'})),{active:5,protected:1,missing:1,needsReview:1,checked:1,unverified:1});assert.equal(JSON.stringify(p),before)});

test('the funds flag never paints a contradictory, duplicate or in-flight receipt as a green match',()=>{
 const cases=[[{receipt_recipient_mismatch:true},true,'review','red'],[{receipt_time_mismatch:true},true,'review','red'],[{reference:'wrong'},true,'review','red'],[{status:'already_claimed'},true,'duplicate','red'],[{status:'reserved'},true,'in-progress','yellow'],[{status:'not-recognized'},true,'unknown','yellow'],[{},false,'offline','yellow'],[{verified_payment:false},true,'unconfirmed','yellow'],[{visual_warning:true},true,'matched-review','yellow'],[{},true,'matched','green'],[{status:'recorded_claim',verified_payment:false},true,'recorded-unconfirmed','yellow']];
 for(const [patch,online,code,tone] of cases){const response={...result,...patch},review=receiptResultDecision(response,req,online);assert.equal(review.code,code);assert.equal(review.tone,tone);assert.deepEqual(review.guard,claimUiGuard(response,req,online));}
});
test('receipt decision keeps submitted, reported and missing amounts separate',()=>{
 const differ=receiptResultDecision({...result,amount_cents:2500},req,true);assert.equal(differ.submitted,1250);assert.equal(differ.reported,2500);assert.equal(differ.guard.allowed,false);
 for(const v of [null,undefined,0,-5,'',true])assert.equal(receiptResultDecision({...result,amount_cents:v},req,true).reported,null);
});
test('receipt card separates the claim from payment and flags suspicion without authorizing action',()=>{
 const inspect=(patch,online=true)=>receiptResultDecision({...result,...patch},req,online);
 assert.deepEqual([inspect({}).title,inspect({}).claimStatus,inspect({}).fundsStatus],['Unclaimed','Not claimed','Verified']);
 assert.deepEqual([inspect({status:'recorded_claim',verified_payment:false}).claimStatus,inspect({status:'recorded_claim',verified_payment:false}).fundsStatus],['Claimed','Not verified']);
 assert.equal(inspect({status:'already_claimed'}).statusTag,'Repeat claim blocked');
 assert.equal(inspect({status:'reserved'}).claimStatus,'In progress');
 assert.equal(inspect({status:'suspicious'}).code,'suspicious');
 for(const status of ['already_claimed','reserved','suspicious','recorded_claim','conflict'])assert.equal(inspect({status}).guard.allowed,false);
 assert.equal(inspect({receipt_recipient_mismatch:true}).code,'review');
 assert.notEqual(inspect({visual_warning:true}).code,'suspicious');
});
