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
 const doc=shell.ownerDocument,win=doc.defaultView,workspace=shell.querySelector('.j361-workspace'),header=shell.querySelector('.topbar'),main=shell.querySelector('#mainContent');
 if(!workspace||!header||!main)return;
 const targets=sectionTargets780(workspace,page);if(targets.length<2)return;
 const nav=doc.createElement('nav');nav.className='scene-index780';nav.setAttribute('aria-label','Page sections');
 const select=doc.createElement('select');select.className='scene-section-picker780';select.setAttribute('aria-label','Jump to section');
 const rail=doc.createElement('div');rail.className='scene-index-rail780';
 const buttons=targets.map(({el,label},i)=>{
  const id='scene-section780-'+i; if(!el.id)el.id=id;
  const option=doc.createElement('option');option.value=String(i);option.textContent=label;select.append(option);
  const b=doc.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-controls',el.id);b.dataset.sceneIndex=String(i);rail.append(b);return b;
 });
 nav.append(rail,select);workspace.before(nav);
 let frame=0,current=-1;
 const choose=i=>{if(i===current)return;current=i;buttons.forEach((b,j)=>b.setAttribute('aria-current',j===i?'location':'false'));select.value=String(i);};
 const update=()=>{
  frame=0;if(!shell.isConnected)return;
  const line=Math.max(0,header.getBoundingClientRect().bottom,nav.getBoundingClientRect().bottom)+28;
  let i=-1;for(let j=0;j<targets.length;j++){const el=targets[j].el;if(!el.isConnected||el.hidden||el.closest('[hidden]'))continue;if(i<0||el.getBoundingClientRect().top<=line)i=j;}
  if(i>=0)choose(i);
 };
 const position=()=>nav.style.setProperty('--scene-index-top780',Math.ceil(header.getBoundingClientRect().height)+'px');position();
 const schedule=()=>{if(!frame)frame=win.requestAnimationFrame(()=>{position();update()})};
 const jump=i=>{
  const item=targets[i];if(!item||!item.el.isConnected||item.el.hidden||item.el.closest('[hidden]'))return;
  // Native scrolling only, with explicit sticky-header clearance.
  item.el.style.scrollMarginTop=Math.ceil(header.getBoundingClientRect().height+nav.getBoundingClientRect().height+24)+'px';
  item.el.scrollIntoView({block:'start',behavior:canAnimate()?'smooth':'instant'});
  choose(i);
  if(canAnimate()&&item.el.animate){const heading=item.el.querySelector('h2,h3,.sectiontop');heading?.animate([{opacity:.65},{opacity:1}],{duration:240,fill:'none'});}
 };
 rail.addEventListener('click',e=>{const b=e.target.closest('button[data-scene-index]');if(b)jump(Number(b.dataset.sceneIndex))});
 select.addEventListener('change',()=>jump(Number(select.value)));
 win.addEventListener('scroll',schedule,{passive:true});main.addEventListener('scroll',schedule,{passive:true});win.addEventListener('resize',schedule,{passive:true});
 const observer=typeof win.MutationObserver==='function'?new win.MutationObserver(()=>{targets.forEach(({el},i)=>{const hidden=el.hidden||Boolean(el.closest('[hidden]'));buttons[i].hidden=hidden;select.options[i].disabled=hidden});schedule()}):null;
 observer?.observe(workspace,{subtree:true,attributes:true,attributeFilter:['hidden']});
 update();active=()=>{observer?.disconnect();win.removeEventListener('scroll',schedule);main.removeEventListener('scroll',schedule);win.removeEventListener('resize',schedule);if(frame)win.cancelAnimationFrame(frame);nav.remove()};
}
// Motion only on deliberate page entry; never hide or transform the application shell.
export function enterWorkspace780(root,canAnimate=()=>false){
 if(!root||!canAnimate()||root.ownerDocument.hidden)return;
 const nodes=[root.querySelector('.top-title'),root.querySelector('.chapter-hero850 .chapter-copy850'),root.querySelector('.chapter-hero850 .chapter-art850'),root.querySelector('.flow-welcome700,.immersive-stage750,.op382-metrics,.j311-gc-capture,.j311-search-command,.profile-hero')].filter(Boolean);
 nodes.forEach((node,i)=>{if(node.animate)node.animate([{opacity:.72,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220+i*45,easing:'cubic-bezier(.2,.8,.2,1)',fill:'none'})});
}
export function animateAuth780(root,canAnimate=()=>false){
 if(!root||!canAnimate()||root.ownerDocument.hidden)return;
 const logo=[...root.querySelectorAll('.auth-mobile-brand .brandmark,.story-brand .brandmark')].find(el=>el.getBoundingClientRect().width>0);
 if(logo?.animate)logo.animate([{transform:'scale(.88) rotate(-5deg)'},{transform:'none'}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)',fill:'none'});
}
