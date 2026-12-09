// V624–V630: installed-app launch, opt-in alerts, accessible layout diagnostics.
export function shortcutIntent630(url){try{const q=new URL(url).searchParams.get('open');return ['lookup','scanner','gcash'].includes(q)?q:'';}catch{return '';}}
export function resolveShortcut630(intent,{role,workspace,allowed,offlineAllowed}){
 const page=intent==='scanner'?'lookup':intent;if(!['lookup','gcash'].includes(page)||!['owner','staff'].includes(role))return null;
 const mode=role==='owner'&&page==='lookup'?'admin':workspace;
 if(!allowed(role,mode).includes(page)||!offlineAllowed(page))return null;
 return {page,workspace:mode,scan:intent==='scanner'};
}
export function installed630(win=globalThis.window,nav=globalThis.navigator){return Boolean(nav?.standalone||win?.matchMedia?.('(display-mode: standalone)').matches||win?.matchMedia?.('(display-mode: window-controls-overlay)').matches);}
let installPrompt630=null,installBound630=false;
export function installDeviceEvents630(win=globalThis.window){if(!win||installBound630)return;installBound630=true;win.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt630=e;updateInstall630()});win.addEventListener('appinstalled',()=>{installPrompt630=null;updateInstall630()});}
function updateInstall630(){const b=globalThis.document?.getElementById('nativeInstall630'),status=globalThis.document?.getElementById('nativeInstallStatus630');if(!b||!status)return;const installed=installed630();b.hidden=installed;status.textContent=installed?'Installed app':installPrompt630?'Install on this device':'Use your browser’s Install app or Add to Home Screen option.';}
export function deviceSettings630(){return '<section class="profile-security native-device630"><div><strong>Installed app</strong><span id="nativeInstallStatus630"></span></div><button type="button" class="btn outline" id="nativeInstall630">Install app</button></section><section class="profile-security native-device630"><div><strong>Notifications</strong><span id="nativePushStatus630" role="status">Checking availability…</span></div><button type="button" class="btn outline" id="nativePush630" disabled>Enable notifications</button></section>';}
export function bindInstall630(){const b=document.getElementById('nativeInstall630');if(!b)return;updateInstall630();b.onclick=async()=>{if(!installPrompt630){const status=document.getElementById('nativeInstallStatus630');if(status)status.textContent=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'Safari: Share → Add to Home Screen.':'Open the browser menu and choose Install app or Add to Home Screen.';return;}const prompt=installPrompt630;installPrompt630=null;try{await prompt.prompt();await prompt.userChoice;}catch{}updateInstall630();};}
export function publicPushKey630(value){if(typeof value!=='string'||!/^[A-Za-z0-9_-]{87}$/.test(value))throw Error('Invalid notification key');const raw=atob(value.replace(/-/g,'+').replace(/_/g,'/')+'=');const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));if(bytes.length!==65||bytes[0]!==4)throw Error('Invalid notification key');return bytes;}
export function pushAvailable630(win=globalThis.window,nav=globalThis.navigator){return Boolean(win?.isSecureContext&&win?.Notification&&win?.PushManager&&nav?.serviceWorker);}
const deadline630=(promise,ms=6000)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(Error('Notification service unavailable')),ms))]);
export async function setNativeBadge630(value,nav=globalThis.navigator){try{const n=Math.min(99,Math.max(0,Math.trunc(Number(value)||0)));if(n&&typeof nav?.setAppBadge==='function')await nav.setAppBadge(n);else if(!n&&typeof nav?.clearAppBadge==='function')await nav.clearAppBadge();}catch{}}
export async function unsubscribeNative630(db,{localOnly=false}={}){try{const reg=await navigator.serviceWorker?.getRegistration(),sub=await reg?.pushManager?.getSubscription();if(!sub)return;if(!localOnly&&db&&navigator.onLine)try{await deadline630(db.functions.invoke('native-notifications',{body:{action:'unsubscribe',endpoint:sub.endpoint}}),3500);}catch{}await sub.unsubscribe();}catch{}finally{void setNativeBadge630(0);}}
export function bindPush630({db,current,online,owner,count}){
 const button=document.getElementById('nativePush630'),status=document.getElementById('nativePushStatus630');if(!button||!status)return;
 const say=value=>{if(button.isConnected&&current())status.textContent=value;};
 if(!pushAvailable630()){say('Unavailable here. On iPhone, install the Home Screen app first.');return;}
 if(!online()){say('Reconnect to manage notifications.');return;}
 let registration,subscription,key,busy=false,serverRegistered=false;
 const invoke=async body=>{const result=await deadline630(db.functions.invoke('native-notifications',{body}));if(result.error||result.data?.error)throw Error('Notification service unavailable');return result.data;};
 const update=()=>{if(!current()||!button.isConnected)return;button.disabled=busy||!registration||!key;button.textContent=subscription&&serverRegistered?'Disable notifications':subscription?'Reconnect notifications':'Enable notifications';};
 void (async()=>{try{registration=await deadline630(navigator.serviceWorker.ready);if(!current()||!button.isConnected)return;subscription=await registration.pushManager.getSubscription();const config=await invoke({action:'config',endpoint:subscription?.endpoint||''});key=publicPushKey630(config.publicKey);serverRegistered=Boolean(config.registered&&subscription);if(!current())return;say(subscription&&serverRegistered?'Enabled on this device':subscription?'Device subscription needs reconnection':Notification.permission==='denied'?'Blocked in browser settings':'Optional store activity alerts');update();}catch{say('Notification service unavailable.');}})();
 button.onclick=async()=>{if(busy||!current()||!registration||!key)return;busy=true;update();try{
  if(subscription&&serverRegistered){await invoke({action:'unsubscribe',endpoint:subscription.endpoint});await subscription.unsubscribe();subscription=null;serverRegistered=false;await setNativeBadge630(0);say('Notifications disabled');}
  else{if(!subscription)subscription=await registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});if(!current()){await subscription.unsubscribe().catch(()=>{});return;}await invoke({action:'subscribe',subscription:subscription.toJSON()});if(!current()){await subscription.unsubscribe().catch(()=>{});return;}serverRegistered=true;void setNativeBadge630(owner()?count():0);say('Notifications enabled. Store activity alerts are private to this device.');}
 }catch{say(Notification.permission==='denied'?'Allow notifications in device settings.':'Could not change notifications. Try again while online.');}finally{busy=false;update();}};
}
const timings630=new Map();
export function recordTiming630(kind,elapsed){if(!['render','cart','catalog'].includes(kind)||!Number.isFinite(elapsed)||elapsed<0)return;const list=timings630.get(kind)||[];list.push(elapsed);if(list.length>30)list.shift();timings630.set(kind,list);}
export function timingStats630(values){const a=(values||[]).filter(n=>Number.isFinite(n)&&n>=0).sort((x,y)=>x-y);return a.length?{samples:a.length,p90:Math.round(a[Math.ceil(a.length*.9)-1])}:null;}
export function timingText630(){return ['render','cart','catalog'].map(k=>{const r=timingStats630(timings630.get(k));return r?k+' '+r.p90+' ms ('+r.samples+')':null;}).filter(Boolean).join(' · ')||'No local timing samples yet.';}
export function clearTiming630(){timings630.clear();}
