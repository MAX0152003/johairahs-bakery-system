// Local UI only. No network, model, transaction or receipt data.
// Light-only interface; discard legacy theme preference. Motion remains independently configurable.
export function normalizeTheme(){return 'light'}
export function effectiveTheme(){return 'light'}
export function normalizeMotion(value){return value==='off'?'off':'system'}
function read(key,fallback){try{return localStorage.getItem(key)||fallback}catch{return fallback}}
function write(key,value){try{localStorage.setItem(key,value)}catch{}}
export function applyAppearance(root=globalThis.document?.documentElement){if(!root)return;delete root.dataset.j27Theme;root.dataset.j27Motion=normalizeMotion(read('j27-motion','system'));globalThis.document?.querySelector('meta[name="theme-color"]')?.setAttribute('content','#f5f3ee');return 'light'}
export function appearanceMarkup(){return '<section class="profile-security j27-appearance"><div><strong>Animations</strong></div><div class="jhb-layout-switch" role="group" aria-label="Animation preference"><button type="button" data-j27-motion="system">On</button><button type="button" data-j27-motion="off">Off</button></div></section>'}
export function bindAppearance(root=globalThis.document){if(!root)return;const motions=[...root.querySelectorAll('button[data-j27-motion]')];function update(){applyAppearance();motions.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.j27Motion===normalizeMotion(read('j27-motion','system')))))}motions.forEach(b=>b.onclick=()=>{write('j27-motion',normalizeMotion(b.dataset.j27Motion));update()});update()}
export function motionAllowed(){return read('j27-motion','system')!=='off'&&!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches}
export function enterPage(node,changed){if(!node||!changed||!motionAllowed())return;node.classList.add('j27-page-enter');node.addEventListener('animationend',()=>node.classList.remove('j27-page-enter'),{once:true})}
export function animateProductDetail(opener,dialog){if(!motionAllowed()||typeof dialog?.animate!=='function'||!opener?.isConnected)return;const from=opener.querySelector('img'),to=dialog.querySelector('.product-display-stage img');if(!from||!to)return;const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();if(!a.width||!a.height||!b.width||!b.height)return;const scale=Math.max(.6,Math.min(1,a.width/b.width,a.height/b.height));if(typeof to.animate!=='function')return;to.animate([{transform:'scale('+scale+')',opacity:.65},{transform:'scale(1)',opacity:1}],{duration:200,easing:'cubic-bezier(.2,.75,.25,1)'})}
export function createScrollMemory(limit=30){const entries=new Map();return{remember(key,top){if(!key||!Number.isFinite(top))return;entries.delete(key);entries.set(key,Math.max(0,top));while(entries.size>limit)entries.delete(entries.keys().next().value)},get:key=>entries.get(key)||0,clear:()=>entries.clear()}}
export function initAppearance(){try{localStorage.removeItem('j27-theme')}catch{}applyAppearance()}

// Native transition for intentional navigation only. All updates still run without browser support.
let navigationSerial=0,activeTransition=null;
export function navigateWithMotion(update,doc=globalThis.document){const serial=++navigationSerial;activeTransition?.skipTransition?.();if(!motionAllowed()||!doc?.startViewTransition||doc.hidden||doc.querySelector('dialog[open],.modalcover')){update();return false}try{const t=doc.startViewTransition(()=>{if(serial===navigationSerial)update()});activeTransition=t;t.finished.catch(()=>{}).finally(()=>{if(activeTransition===t)activeTransition=null});t.updateCallbackDone.catch(()=>{});t.ready.catch(()=>{});return true}catch{update();return false}}
