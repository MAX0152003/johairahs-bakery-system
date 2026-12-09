import {mountWorkspace884} from './workspace-v884.mjs?v=88400';
import {mountEditorial881} from './editorial-v881.mjs?v=88100';
import {mountReference841} from './reference-v841.mjs?v=88400';
// V840: page-specific editorial scenes, using the existing live DOM and actions.
export const scenePlans840=Object.freeze({
 admin:{kind:'operations',sections:'.flow-hero700,.j458-overview,.j458-actions,.j458-worklist,.j458-manage'},
 dashboard:{kind:'finance',sections:'.flow-welcome700,.j311-finance-hero,.owner-financial-cards,.j450-brief,.j311-owner-secondary,.j360-chart,.j330-activity,.flow-owner700>section.panel'},
 smart:{kind:'chapters',sections:'.j458-ai-title,.j553-smart-group'},
 lookup:{kind:'capture',sections:'.lookup-workspace,.price-panel,.results-heading,.j571-quick-find'},
 products:{kind:'gallery',sections:'.immersive-stage750,.catalog-owner-group'},
 catalog:{kind:'gallery',sections:'.immersive-stage750,.staff-category-group'},
 inventory:{kind:'inventory',sections:'.op382-metrics,.op382-stock-ledger,.op382-inventory .grid2>.panel,#stockCountPanel'},
 checkout:{kind:'basket',sections:'.flow-cashier700>section.panel'},
 gcash:{kind:'payment',sections:'.j311-gc-capture,.j311-gc-form,[data-gc-panel]:not([data-gc-panel=verify])'},
 pricing:{kind:'pricing',sections:'.op382-metrics,.owner-pricing-page,.op382-pricing>section.panel'},
 discoveries:{kind:'review',sections:'[data-staff-estimate-mount],.j330-review-workspace>section,.j330-review-workspace>.panel'},
 receipts:{kind:'receipt',sections:'.op382-metrics,.op382-capture,.op382-receipt-review,.op382-receipt-history'},
 suppliers:{kind:'directory',sections:'.op382-metrics,.op382-directory,.op382-add-supplier,.op382-supplier>section.panel'},
 compare:{kind:'comparison',sections:'.op382-metrics,.op382-workspace>section.panel'},
 sales:{kind:'ledger',sections:'.op382-metrics,.op382-revenue,.op382-sales-ledger'},
 transactions:{kind:'ledger',sections:'.op382-metrics,.op382-workspace>section.panel'},
 team:{kind:'people',sections:'.op382-metrics,.op382-team-roster,.op382-team-invite,.op382-team-security'},
 profile:{kind:'settings',sections:'.profile-hero,.profile-security'}
});
export function scenePlan840(page){return Object.hasOwn(scenePlans840,page)?scenePlans840[page]:{kind:'standard',sections:'.panel'}}
export function scenePhase840(top,height,viewport){
 if(![top,height,viewport].every(Number.isFinite)||height<=0||viewport<=0)return 0;
 return Math.max(0,Math.min(1,(viewport-top)/(viewport+height)));
}
let clean=null;
export function disposeScenes840(){clean?.();clean=null}
export function mountScenes840(shell,{page,canAnimate=()=>false,entry=false,commerce=null}={}){
 disposeScenes840();if(!shell)return;
 const work=shell.querySelector('.j361-workspace'),main=shell.querySelector('#mainContent');if(!work||!main)return;
 const doc=shell.ownerDocument,win=doc.defaultView,plan=scenePlan840(page);
 work.dataset.sceneKind840=plan.kind;
 const known=new Set(),visible=new Set();let frame=0;
 const motion=()=>canAnimate()&&!doc.hidden&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reveal=el=>{
  if(el.dataset.sceneSeen840)return;el.dataset.sceneSeen840='1';
  const heading=el.querySelector('.sectiontop h2,.j553-group-title,.catalog-rail-heading h3,.j458-section-heading h2,.j311-command-title h2,h2,h3');
  if(motion()&&heading?.animate)heading.animate([{opacity:.65,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:370,easing:'cubic-bezier(.16,1,.3,1)',fill:'none'});
 };
 const observer=typeof win.IntersectionObserver==='function'?new win.IntersectionObserver(entries=>{for(const e of entries){if(e.isIntersecting){visible.add(e.target);reveal(e.target)}else visible.delete(e.target)}schedule()},{threshold:[0,.2]}):null;
 function refresh(){
  for(const el of [...known])if(!el.isConnected){observer?.unobserve(el);known.delete(el);visible.delete(el)}
  const found=[...work.querySelectorAll(plan.sections)];
  // Sections stay in their original DOM position; forms, focus and event handlers stay intact.
  for(const el of found){if(known.has(el))continue;known.add(el);el.classList.add('editorial-scene840');observer?.observe(el);if(!observer)reveal(el)}
 }
 function update(){
  frame=0;if(!shell.isConnected)return;
  for(const el of visible){if(!el.isConnected)continue;const b=el.getBoundingClientRect();const phase=motion()?scenePhase840(b.top,b.height,win.innerHeight):.5;el.style.setProperty('--scene-phase840',String(phase))}
 }
 function schedule(){if(!frame)frame=win.requestAnimationFrame(update)}
 refresh();schedule();
 const disposeReference841=['products','catalog'].includes(page)?mountReference841(shell,{canAnimate,commerce}):()=>{};
 const disposeEditorial881=mountEditorial881(shell,{page,sections:plan.sections,canAnimate});
 const disposeWorkspace884=mountWorkspace884(shell,{page,canAnimate});
 let refreshFrame=0;const mutations=typeof win.MutationObserver==='function'?new win.MutationObserver(records=>{const relevant=records.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&(n.matches?.(plan.sections)||n.querySelector?.(plan.sections))));if(relevant&&!refreshFrame)refreshFrame=win.requestAnimationFrame(()=>{refreshFrame=0;refresh();schedule()})}):null;
 mutations?.observe(work,{childList:true,subtree:true});
 win.addEventListener('scroll',schedule,{passive:true});main.addEventListener('scroll',schedule,{passive:true});win.addEventListener('resize',schedule,{passive:true});
 // Only animate the actual title, never a container with sticky elements or form fields.
 if(entry&&motion())shell.querySelector('.top-title h1')?.animate?.([{opacity:.6,transform:'translateX(8px)'},{opacity:1,transform:'none'}],{duration:270,easing:'cubic-bezier(.16,1,.3,1)'});
 clean=()=>{disposeWorkspace884();if(refreshFrame)win.cancelAnimationFrame(refreshFrame);disposeEditorial881();disposeReference841();mutations?.disconnect();observer?.disconnect();win.removeEventListener('scroll',schedule);main.removeEventListener('scroll',schedule);win.removeEventListener('resize',schedule);if(frame)win.cancelAnimationFrame(frame)};
}
export function bindShelves840(root){
 if(!root||root.dataset.shelfBound840)return;root.dataset.shelfBound840='1';
 root.addEventListener('keydown',e=>{const rail=e.target.closest?.('[data-scene-shelf840],.basket-shelf840');if(!rail||e.target!==rail||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const dir=e.key==='ArrowLeft'?-1:1;const x=e.key==='Home'?0:e.key==='End'?Math.max(0,rail.scrollWidth-rail.clientWidth):rail.scrollLeft+dir*rail.clientWidth*.8;rail.scrollTo({left:x,behavior:'instant'})});
}
