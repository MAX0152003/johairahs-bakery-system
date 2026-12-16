// V780: visual workspace navigation. No network, data mutation, or touch interception.
const identities=Object.freeze({
 admin:'forest',dashboard:'forest',smart:'gold',lookup:'forest',catalog:'forest',products:'forest',inventory:'gold',checkout:'forest',gcash:'ocean',pricing:'gold',discoveries:'berry',receipts:'gold',suppliers:'gold',compare:'gold',sales:'ocean',transactions:'ocean',team:'berry',profile:'forest'
});
export const workspaceTone780=page=>identities[page]||'forest';
const sectionRules=Object.freeze({
 admin:'.j458-overview,.j458-actions,.j458-worklist,.j458-manage',
 dashboard:'.j311-finance-hero,.j311-owner-secondary,.j360-chart,.j330-activity,.flow-owner700>section.panel',
 smart:'.j553-smart-group',
 receipts:'.op382-capture,.op382-receipt-review,.op382-receipt-history',
 inventory:'.op382-stock-ledger,.op382-inventory>section.panel,#stockCountPanel',
 pricing:'.op382-pricing>section.panel',
 sales:'.op382-revenue,.op382-sales-ledger',
 suppliers:'.op382-directory,.op382-add-supplier',
 team:'.op382-team-roster,.op382-team-invite,.op382-team-security',
 profile:'.profile-hero,.profile-security',
 lookup:'.lookup-workspace,.price-panel',
 products:'.immersive-stage750,.catalog-owner-group',
 catalog:'.immersive-stage750,.staff-category-group',
 gcash:'.j311-gc-capture,.j311-gc-form,[data-gc-panel]:not([data-gc-panel=verify])',
 discoveries:'[data-staff-estimate-mount],.j330-review-workspace>section,.j330-review-workspace>.panel',
 compare:'.op382-comparison',
 transactions:'.j361-workspace>section.panel',
 checkout:'.flow-cashier700>section.panel'
});
const fallbackLabels=Object.freeze({'j311-finance-hero':'Net sales','j311-owner-secondary':'Store status','j458-worklist':'Needs attention','profile-hero':'Account'});
export function sectionLabel780(el){
 const heading=el.querySelector('.sectiontop h2,.sectiontop h3,.j553-group-title,.j458-section-heading h2,.j311-command-title h2,h2,h3,.profile-security strong');
 return (heading?.textContent||Object.entries(fallbackLabels).find(([key])=>el.classList.contains(key))?.[1]||el.querySelector('strong')?.textContent||'').trim().replace(/\s+/g,' ').slice(0,64);
}
export function sectionTargets780(workspace,page){
 const rule=sectionRules[page];if(!workspace||!rule)return [];
 const targets=[],seen=new Set();
 for(const el of workspace.querySelectorAll(rule)){
  if(el.hidden||el.closest('[hidden]')||targets.some(x=>x.el.contains(el)))continue;
  const label=sectionLabel780(el);if(!label||seen.has(label))continue;
  seen.add(label);targets.push({el,label});if(targets.length===12)break;
 }
 return targets;
}
let active=null;
export function disposeWorkspace780(){active?.();active=null}
export function mountWorkspace780(shell,{page,canAnimate=()=>false}={}){
 disposeWorkspace780();if(!shell)return;
 const doc=shell.ownerDocument,win=doc.defaultView,workspace=shell.querySelector('.j361-workspace');if(!workspace)return;
 // V901: a direct reading order, no extra section nav or selector. Only mark existing content.
 let frame=0;const marked=new Set();
 const decorate=()=>{frame=0;const targets=sectionTargets780(workspace,page),current=new Set(targets.map(t=>t.el));for(const el of marked)if(!current.has(el)){delete el.dataset.workspaceSection901;delete el.dataset.workspaceOrder901;marked.delete(el)}for(const [i,{el}] of targets.entries()){el.dataset.workspaceSection901=page;el.dataset.workspaceOrder901=String(i+1);marked.add(el)}};
 const schedule=()=>{if(!frame)frame=win.requestAnimationFrame(decorate)};
 const observer=typeof win.MutationObserver==='function'?new win.MutationObserver(schedule):null;
 observer?.observe(workspace,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});decorate();
 active=()=>{observer?.disconnect();if(frame)win.cancelAnimationFrame(frame);for(const el of marked){delete el.dataset.workspaceSection901;delete el.dataset.workspaceOrder901}marked.clear()};
}
// Move one destination cue, not the form, fixed cart, or workspace.
const fastWorkspaces780=new Set(['checkout','lookup','gcash','receipts','inventory']);
const headings780='.flow-welcome-copy700>strong,.sectiontop h2,.j458-section-heading h2,.profile-hero .j571-profile-identity>strong,[data-rack864] h2';
export function enterWorkspace780(root,canAnimate=()=>false,page){
 if(!root||!canAnimate()||root.ownerDocument.hidden)return null;
 const workspace=root.querySelector('#mainContent');
 const target=workspace&&[...workspace.querySelectorAll(headings780)].find(el=>!el.closest('[hidden],[inert],dialog,.cart-panel860')&&el.getClientRects().length);
 if(!target?.animate)return null;
 const fast=fastWorkspaces780.has(page);
 const animation=target.animate([{translate:fast?'0 0':'0 4px',opacity:fast ? .94 : .88},{translate:'0 0',opacity:1}],{duration:fast?90:155,easing:'cubic-bezier(.2,.75,.25,1)',fill:'none'});
 return animation;
}
export function animateAuth780(root,canAnimate=()=>false){
 if(!root||!canAnimate()||root.ownerDocument.hidden)return;
 const logo=[...root.querySelectorAll('.auth-mobile-brand .brandmark,.story-brand .brandmark')].find(el=>el.getBoundingClientRect().width>0);
 if(logo?.animate)logo.animate([{scale:'.97',opacity:.9},{scale:'1',opacity:1}],{duration:170,easing:'cubic-bezier(.2,.75,.25,1)',fill:'none'});
}
