// V870: bounded station interactions. No network requests, account or transaction writes.
export const stationPlans870=Object.freeze({
 admin:{tone:'green',steps:[['Overview','.j458-overview'],['Quick actions','.j458-actions'],['Attention','.j458-worklist'],['Management','.j458-manage']]},
 dashboard:{tone:'green',steps:[['Finances','.j311-owner-grid'],['Attention','.j311-owner-secondary'],['Activity','.j330-activity']]},
 smart:{tone:'violet',steps:[['Tools','.j553-smart-group']]},
 products:{tone:'green',steps:[]},catalog:{tone:'green',steps:[]},
 lookup:{tone:'green',steps:[]},checkout:{tone:'green',steps:[]},gcash:{tone:'blue',steps:[]},
 receipts:{tone:'amber',steps:[['Capture','.op382-capture'],['Review','.op382-receipt-review'],['History','.op382-receipt-history']]},
 inventory:{tone:'green',steps:[['Stock','.op382-stock-ledger'],['Stock count','#stockCountPanel']]},
 pricing:{tone:'amber',steps:[['Prices','.owner-pricing-page'],['History','.op382-price-history']]},
 discoveries:{tone:'violet',steps:[]},
 suppliers:{tone:'amber',steps:[['Directory','.op382-directory'],['New supplier','.op382-add-supplier']]},
 compare:{tone:'amber',steps:[]},
 sales:{tone:'green',steps:[['Breakdown','.op382-revenue'],['Ledger','.op382-sales-ledger']]},
 transactions:{tone:'green',steps:[]},
 team:{tone:'violet',steps:[['Accounts','.op382-team-roster'],['Invite','.op382-team-invite'],['Permissions','.op382-team-security']]},
 profile:{tone:'green',steps:[['Account','.profile-hero'],['Appearance','.j450-appearance'],['Device','.j410-profile-tools'],['Updates','.j331-update']]}
});
export function horizontalIntent870(dx,dy){return Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.35}
export function stationInput870(value,kind){const text=String(value||'').trim();return !text?'Ready':kind==='payment'?'Receipt details entered':/^\d{6,}$/.test(text)?'Barcode entered':'Search entered'}
let cleanup870=null;
export function disposeStations870(){cleanup870?.();cleanup870=null}
export function mountStations870(shell,{page,canAnimate=()=>false,entry=false}={}){
 disposeStations870();if(!shell)return;
 const doc=shell.ownerDocument,win=doc.defaultView,work=shell.querySelector('.j361-workspace');if(!work)return;
 const plan=stationPlans870[page]||{tone:'green',steps:[]};
 work.dataset.station870=page;work.dataset.stationTone870=plan.tone;
 const reduced=win.matchMedia('(prefers-reduced-motion: reduce)'),allow=()=>!doc.hidden&&!reduced.matches&&canAnimate();
 const abort=new win.AbortController(),signal=abort.signal,active=new Set(),seen=new WeakSet();
 const animate=(el,frames,options)=>{if(!el?.animate||!allow())return;const anim=el.animate(frames,{fill:'none',...options});active.add(anim);anim.finished.then(()=>active.delete(anim),()=>active.delete(anim));return anim};
 // The sections themselves provide hierarchy; no duplicate navigation strip on any page.
 const steps=plan.steps.map(([label,selector])=>({label,target:work.querySelector(selector)})).filter(s=>s.target&&!s.target.hidden);
 for(const [i,{target}] of steps.entries()){target.dataset.stationSurface901='true';target.dataset.stationOrder901=String(i+1)}
 const primary={lookup:'.scanner-station860',products:'.catalog-owner-page',catalog:'.staff-catalog-page',checkout:'.cashier-floor860',gcash:'.validation-counter860',discoveries:'.j330-review-workspace',compare:'.op382-comparison',transactions:'.j361-workspace>section.panel',smart:'.j553-smart-group'}[page];
 if(primary)work.querySelector(primary)?.setAttribute('data-station-surface901','true');
 const kinds={admin:'control',dashboard:'control',smart:'workbench',inventory:'stockroom',discoveries:'inspection',receipts:'receiving',suppliers:'directory',compare:'comparison',team:'identity',profile:'settings',sales:'ledger',transactions:'ledger',pricing:'price-tags',lookup:'scanner',checkout:'register',gcash:'terminal',products:'catalog',catalog:'catalog'};
 work.dataset.material902=kinds[page]||'workbench';work.dataset.room910=page;work.dataset.signatureRoom912=kinds[page]||'workbench';
 const roomSections={admin:['.j458-overview','.j458-actions','.j458-manage'],dashboard:['.j311-finance-hero','.j311-owner-secondary'],smart:['.j553-smart-group'],inventory:['.op382-stock-ledger','#stockCountPanel'],discoveries:['.staff-estimate-row'],receipts:['.op382-capture','.op382-receipt-review','.op382-receipt-history'],suppliers:['.op382-directory','.op382-add-supplier'],compare:['.op382-cost-card'],team:['.op382-team-roster','.op382-team-invite','.op382-team-security'],profile:['.profile-hero','.profile-security'],sales:['.op382-revenue','.op382-sales-ledger'],transactions:['.sale-card'],pricing:['.owner-pricing-page','.op382-price-history'],lookup:['.scanner-station860'],gcash:['.validation-counter860'],checkout:['.cashier-floor860','.cart-panel860'],products:['.rack-main865','.lane903'],catalog:['.rack-main865','.lane903']};
 const markRooms911=()=>{const selectors=roomSections[page];if(!selectors)return;let n=0;for(const el of work.querySelectorAll(selectors.join(',')))el.dataset.roomPart911=String(++n).padStart(2,'0')};markRooms911();
 const motionTargets='.lane903,.compare-column904,[data-station-surface901],[data-workspace-section901],.category-shelf866,.bundle-result865,.lineup867,.j311-gc-capture,.j311-gc-form,.op382-capture,.op382-receipt-review,.op382-receipt-history,.op382-cost-card,.company-front860,.person-station860,.op382-metric,.j458-overview,.j458-actions,.j311-finance-hero,.op382-revenue,.sale-card,.profile-hero,.scanner-station860,.basket-composition850';
 const reveal=el=>{if(seen.has(el))return;seen.add(el);if(el.closest('[hidden]'))return;
  // Never transform containing blocks with forms or fixed descendants.
  const visual=el.querySelector('.shelf-photo866,.bundle-photo864,.team-avatar,.j363-supplier-icon,.operational-photo852,.station-display870,.op382-metric strong')||el.querySelector('h2,h3,strong');
  animate(visual,[{opacity:.82,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:240,easing:'cubic-bezier(.22,.72,.25,1)'});
 };
 const observed=new Set();const observer=win.IntersectionObserver?new win.IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){reveal(e.target);observer.unobserve(e.target);observed.delete(e.target)}},{threshold:.12}):null;
 function discover(){markRooms911();for(const el of observed)if(!el.isConnected){observer?.unobserve(el);observed.delete(el)}for(const el of work.querySelectorAll(motionTargets)){if(seen.has(el)||observed.has(el)||el.closest('[hidden]'))continue;if(observer){observed.add(el);observer.observe(el)}else reveal(el)}}
 let frame=0;function schedule(){if(!frame)frame=win.requestAnimationFrame(()=>{frame=0;discover()})}
 const mutation=win.MutationObserver?new win.MutationObserver(schedule):null;mutation?.observe(work,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-workspace-section901']});discover();
 // Device display mirrors input status, not payment or product verification.
 const input=work.querySelector('#scanInput'),display=work.querySelector('[data-station-input870]');
 function sync(){if(display)display.textContent=stationInput870(input?.value,'lookup')}
 input?.addEventListener('input',sync,{signal});sync();
 work.addEventListener('pointerup',e=>{const b=e.target.closest?.('button:not([disabled]),summary');if(!b||b.closest('[data-rack-zone864],.shelf-track866,[data-lineup-track867]')||b.matches('[data-cartplus],[data-cartminus],[data-add-choice865],[data-bundle-slot864]'))return;animate(b,[{scale:.985},{scale:1}],{duration:150,easing:'cubic-bezier(.22,.7,.25,1)'})},{passive:true,signal});
 work.addEventListener('click',e=>{
  const b=e.target.closest?.('button');if(!b||b.disabled)return;
  if(b.matches('#cameraScan,#lookupSubmit,[data-pick="gcCamera"],[data-pick="gcUpload"]')){
   const station=b.closest('.scanner-station860,.validation-counter860')||b.closest('.cashier-floor860');
   const beam=station?.querySelector('.station-sweep870');animate(beam,[{opacity:0,translate:'0 -12px'},{opacity:1,translate:'0 4px'},{opacity:0,translate:'0 24px'}],{duration:480,easing:'ease-out'});
  }
  if(b.matches('[data-cartplus],[data-cartminus],[data-bundle-add865],[data-add-choice865],[data-bundle-slot864]'))animate(b,[{scale:.96},{scale:1.015,offset:.58},{scale:.997,offset:.82},{scale:1}],{duration:250,easing:'cubic-bezier(.2,.72,.3,1)'});
 },{capture:true,signal});
 work.addEventListener('change',e=>{if(e.target.matches?.('#gcCamera,#gcUpload,input[name=receipt]')&&e.target.files?.length){
   const art=e.target.closest('.validation-counter860,.op382-capture')?.querySelector('.station-receipt870,.jhb-receipt-capture');
   animate(art,[{translate:'0 -13px',opacity:.75},{translate:'0 2px',opacity:1,offset:.76},{translate:'0 0',opacity:1}],{duration:360,easing:'cubic-bezier(.2,.7,.25,1)'});
 }},{capture:true,signal});
 // Mouse drag for native product shelves, excluding touch (native scrolling).
 let drag=null,blocked=0;work.addEventListener('pointerdown',e=>{const rail=e.target.closest?.('.shelf-track866');if(!rail||e.pointerType!=='mouse'||e.button!==0)return;drag={rail,id:e.pointerId,x:e.clientX,y:e.clientY,left:rail.scrollLeft,active:false}},{signal});
 work.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.active&&horizontalIntent870(dx,dy)){drag.active=true;drag.rail.dataset.drag870='true';try{drag.rail.setPointerCapture(e.pointerId)}catch{}}if(drag.active){drag.rail.scrollLeft=drag.left-dx;if(e.cancelable)e.preventDefault()}},{signal});
 function end(e){if(!drag||drag.id!==e.pointerId)return;if(drag.active)blocked=win.performance.now()+300;delete drag.rail.dataset.drag870;drag=null}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])work.addEventListener(event,end,{signal});
 work.addEventListener('click',e=>{if(e.detail!==0&&win.performance.now()<blocked&&e.target.closest?.('.shelf-track866')){e.preventDefault();e.stopPropagation()}},{capture:true,signal});
 work.addEventListener('keydown',e=>{const rail=e.target.closest?.('.shelf-track866');if(!rail||e.target!==rail||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();rail.scrollTo({left:e.key==='Home'?0:e.key==='End'?rail.scrollWidth:rail.scrollLeft+(e.key==='ArrowLeft'?-1:1)*rail.clientWidth*.8,behavior:allow()?'smooth':'auto'})},{signal});
 const stop=()=>{if(!allow())for(const anim of active)anim.cancel()};reduced.addEventListener?.('change',stop,{signal});doc.addEventListener('visibilitychange',stop,{signal});
 const toggles=e=>{const detail=e.target;if(detail?.tagName!=='DETAILS'||!detail.open)return;const body=[...detail.children].find(el=>el.tagName!=='SUMMARY'&&!el.matches('form,input,select,textarea'));if(body&&!body.querySelector('input,select,textarea,dialog'))animate(body,[{opacity:.72,translate:'0 -4px'},{opacity:1,translate:'0 0'}],{duration:210,easing:'cubic-bezier(.2,.75,.25,1)'})};work.addEventListener('toggle',toggles,{capture:true,signal});
 if(entry)animate(shell.querySelector('.top-title h1'),[{opacity:.75,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:220,easing:'cubic-bezier(.22,.72,.25,1)'});
 cleanup870=()=>{abort.abort();mutation?.disconnect();observer?.disconnect();if(frame)win.cancelAnimationFrame(frame);for(const anim of active)anim.cancel();active.clear()};
}
