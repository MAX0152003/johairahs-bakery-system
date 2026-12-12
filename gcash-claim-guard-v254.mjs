// Advisory UI guard; authoritative database still atomically checks claims.
export function claimUiGuard(result,request,online){if(!online)return {allowed:false,reason:'Reconnect and verify again before recording a claim.'};if(result?.status!=='recorded')return {allowed:false,reason:'This reference is not available to claim.'};const amount=Number(result.amount_cents),expected=Number(request?.p_amount);if(result.visual_warning===true&&result.verified_payment!==true)return {allowed:false,reason:'Similar receipt under another reference. Verify the actual incoming payment before proceeding.'};if(!Number.isSafeInteger(amount)||!Number.isSafeInteger(expected)||amount<1||amount!==expected)return {allowed:false,reason:'Verified amount is missing or differs. Recheck the original receipt.'};if(result.receipt_amount_mismatch===true||result.receipt_time_mismatch===true||result.receipt_recipient_mismatch===true||result.receipt_primary_missing===true||result.receipt_recipient_unreadable===true)return {allowed:false,reason:'Receipt evidence conflicts or is incomplete. Recheck before recording a claim.'};const ref=v=>typeof v==='string'?v.trim().replace(/[\s-]/g,'').toUpperCase():'';if(ref(result.reference)&&ref(request?.p_ref)&&ref(result.reference)!==ref(request.p_ref))return {allowed:false,reason:'Reference differs from the submitted receipt. Verify again.'};return {allowed:true,verified:result.verified_payment===true,reason:''}}

// A claim record and actual verified receipt of funds are separate evidence.
export function claimPresentation(result){const status=result?.status,verified=result?.verified_payment===true,blocked=status==='already_claimed'||status==='suspicious'||status==='conflict';return {tone:blocked?'red':verified&&(status==='recorded'||status==='recorded_claim')?'green':'yellow',icon:blocked?'xCircle':verified&&(status==='recorded'||status==='recorded_claim')?'checkCircle':'warning'}}

// Explain server evidence without assigning a fraud verdict or authorizing payment.
export function receiptReviewEvidence(result,request,online){
 const r=result||{},issues=[],add=(code,label,detail)=>issues.push({code,label,detail});
 const amount=Number(r.amount_cents),expected=Number(request?.p_amount);
 const normalized=v=>typeof v==='string'?v.trim().replace(/[\s-]/g,'').toUpperCase():'';
 if(!online)add('offline','Connection unavailable','Verify online before recording a claim.');
 if(r.status==='already_claimed')add('duplicate','Previously claimed reference','Do not release funds again.');
 if(r.status==='reserved'||r.status==='claim_in_progress')add('reserved','Claim in progress','Wait for the existing claim to resolve.');
 if(r.status==='conflict'||r.status==='suspicious')add('conflict','Conflicting receipt evidence','Compare the original receipt and incoming record.');
 if(r.visual_warning===true)add('image','Similar receipt image','Image similarity is a review signal, not proof of fraud.');
 if(r.receipt_amount_mismatch===true||!Number.isSafeInteger(amount)||!Number.isSafeInteger(expected)||amount<1||amount!==expected)add('amount','Amount requires review','Recorded amount is unavailable or differs from the submitted amount.');
 const got=normalized(r.reference),sent=normalized(request?.p_ref);
 if(got&&sent&&got!==sent)add('reference','Reference differs','The response reference differs from the submitted reference.');
 if(r.receipt_time_mismatch===true)add('time','Date or time differs','Compare the time against incoming transaction history.');
 if(r.receipt_recipient_mismatch===true)add('destination','Destination differs','Compare the receiving account details.');
 if(r.receipt_primary_missing===true||r.receipt_recipient_unreadable===true)add('missing','Incomplete receipt evidence','Review missing or unreadable details.');
 if(r.verified_payment!==true)add('unconfirmed','Incoming funds not verified','A receipt or saved claim does not establish receipt of money.');
 if(!['recorded','recorded_claim','already_claimed','reserved','claim_in_progress','conflict','suspicious'].includes(r.status))add('unknown','Unrecognized verification state','Recheck the transaction before proceeding.');
 return {issues,verified:r.verified_payment===true,claim:claimUiGuard(r,request,online)};
}
