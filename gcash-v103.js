import {setTerminal876} from './living-terminal-v876.mjs?v=105300';
import {receiptEvidenceAlerts,receiptLightingCanvas} from './retail-evidence-v450.mjs';
import {bindReceiptLogFilters,markRequiredFields} from './retail-interactions-v410.mjs';
import {applyReceiptSuggestions,prioritizeReceiptRecovery} from './receipt-progress-v284.mjs';
import {labelRegions,labelCrop,labeledReferenceCandidates,reconcileLabeledReference} from './receipt-label-v286.mjs';
import {cropReceiptCard,receiptRecoveryPlan,receiptFrameBounds,receiptEditorCrop} from './receipt-crop-v285.mjs?v=105300';
import {claimUiGuard,claimPresentation,receiptReviewEvidence} from './gcash-claim-guard-v254.mjs';
import {prepareReceiptOCRCanvas,boundedReceiptReader} from './receipt-fast-v282.mjs?v=288';
import {automaticReceiptOCR} from './advanced-ai-ui-v205.mjs?v=211';
import {saveReceiptSnapshot,readReceiptSnapshot} from './offline-resilience-v184.mjs';
import {uiIcon} from './ui-icons-v182.mjs';
import {receiptVisualSignature} from './business-intelligence-v168.mjs';
import {captureReceipt, checkReceiptSize, receiptImage, receiptReader} from './receipt-media-v127.mjs?v=288';
import {saveGCashDraft,listGCashDrafts,removeGCashDraft,minimalGCashDraft} from './offline-gcash-v134.mjs';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const peso=c=>'₱'+(Number(c)/100).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});

const months=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const pad=n=>String(n).padStart(2,'0');
function dateParts(y,m,d){
 y=+y;m=+m;d=+d;if(y<2000||y>2099||m<1||m>12||d<1||d>31)return '';
 const x=new Date(Date.UTC(y,m-1,d));return x.getUTCFullYear()===y&&x.getUTCMonth()===m-1&&x.getUTCDate()===d?y+'-'+pad(m)+'-'+pad(d):'';
}

// A timestamp must come from the receipt, not the camera clock or today's date.
export function receiptTimestamp(text,{seconds=false}={}){
 const s=String(text||'').normalize('NFKC').replace(/\r/g,'').replace(/[–—]/g,'-').replace(/[●∙·•|]/g,' ').replace(/\b([AP])\s*[.\s]*M\.?\b/gi,'$1M');
 const month='(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
 const dp='(?:'+month+'\\.?\\s*\\d{1,2}\\s*,?\\s*20\\d{2}|\\d{1,2}\\s*'+month+'\\.?\\s*,?\\s*20\\d{2}|20\\d{2}\\s*[-/]\\s*\\d{1,2}\\s*[-/]\\s*\\d{1,2}|\\d{1,2}\\s*[-/]\\s*\\d{1,2}\\s*[-/]\\s*20\\d{2})';
 const tp='(\\d{1,2})\\s*[:：]\\s*([0-5]\\d)(?:\\s*[:：]\\s*([0-5]\\d))?\\s*(AM|PM)?';
 const bridge='[\\s,;:.\\-]*?(?:(?:at|time|transaction time|date and time|date/time)\\b[\\s:,.\\-]*)?';
 const parseDate=x=>{
  let m=x.match(/^([a-z]+)\.?\s*(\d{1,2})\s*,?\s*(20\d{2})$/i);if(m)return dateParts(m[3],months.indexOf(m[1].toLowerCase().slice(0,3))+1,m[2]);
  m=x.match(/^(\d{1,2})\s*([a-z]+)\.?\s*,?\s*(20\d{2})$/i);if(m)return dateParts(m[3],months.indexOf(m[2].toLowerCase().slice(0,3))+1,m[1]);
  x=x.replace(/\s/g,'');m=x.match(/^(20\d{2})[-/](\d{1,2})[-/](\d{1,2})$/);if(m)return dateParts(m[1],m[2],m[3]);
  m=x.match(/^(\d{1,2})[-/](\d{1,2})[-/](20\d{2})$/);if(m){const a=+m[1],b=+m[2];if(a>12)return dateParts(m[3],b,a);if(b>12||a===b)return dateParts(m[3],a,b);}
  return '';
 };
 const found=[];
 const add=(d,h,m,sec,ap,index)=>{
  const date=parseDate(d);h=+h;if(!date||h>23||ap&&(h<1||h>12))return;
  if(ap)h=h%12+(/^p/i.test(ap)?12:0);
  const near=s.slice(Math.max(0,index-55),index);
  const score=/(?:transaction\s+date(?:\s*(?:and|&|\/)\s*time)?|date\s*(?:and|&|\/)\s*time|date)\s*[:.]?\s*$/i.test(near)?2:1;
  found.push({value:date+'T'+pad(h)+':'+m+(seconds&&sec?':'+sec:''),score});
 };
 for(const m of s.matchAll(new RegExp('(?<![A-Za-z0-9])('+dp+')'+bridge+tp+'(?![\\d:])','gi')))add(m[1],m[2],m[3],m[4],m[5],m.index);
 // Reversed ordering is allowed only when explicitly labeled, avoiding phone status-bar clocks.
 for(const m of s.matchAll(new RegExp('(?:transaction\\s+time|time)\\s*[:.]?\\s*'+tp+'[\\s,;.-]*(?:transaction\\s+date|date)\\s*[:.]?\\s*('+dp+')','gi')))add(m[5],m[1],m[2],m[3],m[4],m.index);
 if(!found.length)return '';
 const best=Math.max(...found.map(x=>x.score)),values=[...new Set(found.filter(x=>x.score===best).map(x=>x.value))];
 return values.length===1?values[0]:'';
}
export function mergeReceiptTimestamp(values){
 const valid=[...new Set(values.filter(v=>/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?$/.test(v||'')))];
 if(!valid.length||new Set(valid.map(v=>v.slice(0,16))).size!==1)return '';
 const detailed=valid.filter(v=>v.length===19);
 return detailed.length>1?'':detailed[0]||valid[0];
}

// Focused GCash-only recovery. Accept an explicit reference label and 13 actual
// digits; do not guess missing digits or mistake a phone number for a reference.
export function focusedGCashReferences(raw){
 const s=String(raw||'').normalize('NFKC').replace(/\r/g,'').replace(/[–—]/g,'-');
 const found=new Set();
 for(const m of s.matchAll(/\b(?:re\s*f(?:erence)?|ret|rel)\s*[.]*\s*(?:n[0o]\.?|number|#)\s*[:.#-]*\s*((?:\d[ \t-]*){12}\d)(?![ \t-]*\d)/gi)){
  const ref=m[1].replace(/\D/g,'');if(ref.length===13)found.add(ref);
 }
 return [...found];
}
// Tight, overlapping single-line regions complement the wide document crops.
// Field-specific recovery uses the detected card's dimensions. Fixed image bands
// are only fallbacks for photos where the card boundary cannot be detected.
export function expressFieldRegions(photo,field){
 const relative=(l,t,r,b)=>{const W=photo.right-photo.left,H=photo.bottom-photo.top;return [Math.max(0,photo.left+W*l),Math.max(0,photo.top+H*t),Math.min(1,photo.left+W*r),Math.min(1,photo.top+H*b)]};
 if(field==='ref'){
  const fallback=[[.18,.59,.83,.67],[.13,.63,.86,.72],[.13,.60,.90,.76],[.37,.64,.69,.672],[.20,.49,.76,.55],[.22,.55,.80,.61],[.22,.68,.82,.74]];
  return photo?[relative(.02,.36,.98,.64),relative(.15,.585,.79,.635),relative(.06,.70,.94,.79),relative(.05,.80,.95,.89),...fallback]:fallback;
 }
 const fallback=[[.13,.47,.90,.56],[.15,.45,.91,.59],[.30,.544,.77,.60],[.20,.43,.83,.49],[.15,.48,.87,.56]];
 return photo?[relative(.01,.435,.98,.525),relative(.01,.28,.98,.37),relative(.01,.54,.98,.64),...fallback]:fallback;
}
export function focusedExpressAmounts(raw){
 const s=String(raw||'').normalize('NFKC').replace(/\r/g,'');
 const out=new Set();
 // A label must be on this line or the immediately following line. Do not
 // accept a bare number, balances, advertising prices, fees or bank totals.
 for(const m of s.matchAll(/(?:^|\n)[ \t]*(?:total[ \t]+amount[ \t]+sent|amount(?:[ \t]+sent)?)[ \t:]*\n?[ \t]*(?:PHP|₱|P|\?)?[ \t]*\+?[ \t]*([0-9][0-9,]*\.[0-9]{2})(?![\d.,])/gi)){
  const amount=Number(m[1].replace(/,/g,''));if(Number.isFinite(amount)&&amount>0&&amount<=1000000)out.add(amount.toFixed(2));
 }
 return [...out];
}
export function reconcileFocusedReference(focused,earlier){
 const normalize=v=>String(v??'').trim().replace(/[ \t-]/g,'');
 const exact=[...new Set((Array.isArray(focused)?focused:[]).map(normalize).filter(v=>/^\d{13}$/.test(v)))];
 if(exact.length!==1)return '';
 const value=exact[0];
 // Incomplete OCR fragments may corroborate but never override a full
 // reading. Keep any conflicting full or unrelated shorter value unresolved.
 return (Array.isArray(earlier)?earlier:[]).filter(Boolean).map(normalize).every(v=>/^\d+$/.test(v)&&(v===value||v.length<13&&(value.startsWith(v)||value.endsWith(v))))?value:'';
}
export function sharpenReceiptPixels(data,w,h){
 const src=new Uint8ClampedArray(w*h),tmp=new Float32Array(w*h);
 for(let i=0;i<src.length;i++)src[i]=data[i*4];
 // Separable five-pixel blur for bounded-memory unsharp masking.
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0;for(let k=-2;k<=2;k++)n+=src[y*w+Math.max(0,Math.min(w-1,x+k))];tmp[y*w+x]=n/5}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let n=0;for(let k=-2;k<=2;k++)n+=tmp[Math.max(0,Math.min(h-1,y+k))*w+x];const p=y*w+x,v=src[p],d=v-n/5;const sharp=Math.abs(d)>1?Math.max(0,Math.min(255,Math.round(v+2.3*d))):v;data[p*4]=data[p*4+1]=data[p*4+2]=sharp}
 return data;
}
export function precisionReferenceRegions(provider){
 return provider==='gotyme'?[[.09,.85,.77,.90],[.10,.855,.74,.89],[.07,.77,.93,.85],[.07,.90,.93,.97]]:[[.22,.50,.55,.55],[.18,.49,.62,.56],[.12,.55,.76,.62],[.18,.60,.80,.67]];
}
// A provider hint is independently established by receipt OCR. Never change
// any suffix digit. A confused prefix is only a candidate for human review,
// supported by two labeled reads. Conflicting complete IDs remain unresolved.
export function recoverGoTymeReference(raws,provider){
 if(provider!=='gotyme')return '';
 const counts=new Map(),exact=new Set();
 for(const raw of raws){
  const values=new Set();
  for(const m of String(raw||'').matchAll(/\bref(?:erence)?\s*[.,]?\s*n[0o]\s*[.,:#-]*\s*([I1l|{]T[O0])(\d{15})(?![A-Z0-9])/gi)){
   const code='ITO'+m[2];values.add(code);if(m[1].toUpperCase()==='ITO')exact.add(code);
  }
  for(const value of values)counts.set(value,(counts.get(value)||0)+1);
 }
 if(counts.size!==1)return '';
 const [code,n]=[...counts][0];return exact.has(code)||n>=2?code:'';
}
export function referenceRecoveryRegions(photo,bounds){
 if(photo){const {left,right,top,bottom}=photo,W=right-left,H=bottom-top;
  return [[Math.max(0,left-W*.05),Math.max(0,top+H*.48),Math.min(1,right+W*.02),Math.min(1,bottom+H*.07)],[.16,.39,.84,.70],[.19,.51,.81,.76]];
 }
 if(bounds){const {left,right,top,bottom}=bounds,H=bottom-top;return [[left,Math.max(0,top+H*.36),right,Math.min(1,top+H*.86)],[.12,.38,.88,.72]];}
 // A photographed screen may defeat blue/white card detection. A broad middle
 // band preserves the reference and nearby date even if the device is tilted.
 return [[.15,.40,.85,.68],[.22,.50,.78,.73],[.05,.70,.95,.97],[.07,.23,.93,.55]];
}
export function receiptFields(text){
 const s=String(text||'').normalize('NFKC').replace(/\r/g,'').replace(/[–—]/g,'-').replace(/\bRef\s*\.?\s*N[0o]\.?/gi,'Ref No.');
 const refs=new Set([...focusedGCashReferences(s),...labeledReferenceCandidates(s)]);
 for(const m of s.matchAll(/(?:\bref(?:erence)?\.?\s*(?:no\.?|number|#)?|\btransaction\s*(?:id|reference))[\s.:#-]*([0-9]+(?:[ \t-]+[0-9]+){0,7})/gi)){
  const value=m[1].replace(/\D/g,'');if(/^\d{8,24}$/.test(value))refs.add(value);
 }
 const amounts=new Set(),amountOf=x=>{const a=x.replace(/,/g,'');return /^\d{1,7}(?:\.\d{1,2})?$/.test(a)&&Number(a)>0&&Number(a)<=1000000?Number(a).toFixed(2):''};
 for(const m of s.matchAll(/(?:^|\n)[ \t]*(?:amount(?: sent| received| transferred)?|you (?:have )?(?:received|sent)|cash in amount)[ \t:]*\n?[ \t]*(?:PHP[ \t]*|₱[ \t]*|P[ \t]*)?\+?[ \t]*([0-9][0-9,]*(?:\.[0-9]{1,2})?)(?![\d.,])/gi)){const v=amountOf(m[1]);if(v)amounts.add(v)}
 for(const m of s.matchAll(/\byou\s+(?:have\s+)?(?:sent|received)\s+(?:PHP|₱)\s*([0-9][0-9,]*\.[0-9]{2})(?![\d.,])/gi)){const v=amountOf(m[1]);if(v)amounts.add(v)}
 if(!amounts.size)for(const m of s.matchAll(/(?:^|\n)[ \t]*total amount(?: sent| received)?[ \t:]*\n?[ \t]*(?:PHP[ \t]*|₱[ \t]*|P[ \t]*)?\+?[ \t]*([0-9][0-9,]*(?:\.[0-9]{1,2})?)(?![\d.,])/gi)){const v=amountOf(m[1]);if(v)amounts.add(v)}
 if(!amounts.size)for(const m of s.matchAll(/(?:^|\n)[ \t]*(?:PHP|₱|P)[ \t]*([0-9][0-9,]*(?:\.[0-9]{1,2})?)(?![\d.,])[ \t]*(?=\n|$)/gi)){const v=amountOf(m[1]);if(v)amounts.add(v)}
 return {ref:refs.size===1?[...refs][0]:'',amount:amounts.size===1?[...amounts][0]:'',time:receiptTimestamp(s)};
}

// The mobile number and masked name are receipt-side metadata, not proof of payment.

// Repair only the masked-name OCR pattern, not ordinary lowercase letters in names.

export function cleanMaskedRecipient(value,dotGroups=[]){
 const name=String(value||'').trim().replace(/[●∙·]/g,'•');
 if((!/[A-Z][eocs•]{2,}[A-Z]/.test(name)&&!name.includes('•'))||/[a-z]/.test(name.replace(/[eocs]/g,'')))return name;
 const pattern=/(?<=[A-Z])[eocs•]+(?=[A-Z]|\s|$)/g,groups=[...name.matchAll(pattern)];
 if(dotGroups.length===groups.length&&dotGroups.every(n=>Number.isInteger(n)&&n>=1&&n<=12)){
  let i=0;return name.replace(pattern,()=> '•'.repeat(dotGroups[i++]));
 }
 // If OCR splits a dot into mixed letters, do not invent the hidden length.
 return name.replace(pattern,m=>/^•+$/.test(m)?m:/^(.)\1*$/.test(m)?'•'.repeat(m.length):'…');
}

// Normalize a recognized mask against the owner's saved mask only when the visible
// letters and independently scanned number agree. Never infer hidden letters.
export function normalizeRegisteredMask(name,number,account){
 const raw=String(name||'').trim(),mask=String(account?.recipient_masked_label||'').trim();
 if(!raw||!/[•…]/.test(mask)||!normalizeGCashNumber(number)||normalizeGCashNumber(number)!==normalizeGCashNumber(account?.receiving_number))return raw;
 if(!/[•…]/.test(raw)&&!/[A-Z][eocs]{2,}[A-Z]/.test(raw))return raw;
 if(/[a-z]/.test(raw.replace(/[eocs]/g,'')))return raw;
 const visible=v=>v.replace(/[^A-Z]/g,'');
 if(visible(raw)!==visible(mask))return raw;
 return mask;
}
// Find the photographed receipt's blue surround and the light central card.
// A broad blue horizontal run above the receipt excludes the phone bezel.
export function photographedReceiptBounds(pixels,w,h){
 const rgb=(x,y)=>{const i=(y*w+x)*4;return [pixels[i],pixels[i+1],pixels[i+2]]};
 const blue=([r,g,b])=>b>85&&b>r+25&&b>g+20;
 // Phone photographs may have a warm/pink tint. Require pale pixels inside the blue surround, not neutral white.
 const light=a=>Math.min(...a)>110&&Math.max(...a)-Math.min(...a)<100;
 let best={length:0};
 for(let y=Math.floor(h*.07);y<Math.floor(h*.55);y++){
  let start=-1;
  for(let x=0;x<=w;x++){
   if(x<w&&blue(rgb(x,y))){if(start<0)start=x}
   else if(start>=0){if(x-start>best.length)best={length:x-start,left:start,right:x-1,y};start=-1}
  }
 }
 if(best.length<w*.36||best.length>w*.94)return null;
 const a=Math.round(best.left+best.length*.12),b=Math.round(best.right-best.length*.12);
 const central=y=>{let n=0;for(let x=a;x<=b;x++)if(light(rgb(x,y)))n++;return n/(b-a+1)};
 let top=-1,bottom=-1,run=0,gap=0;
 for(let y=best.y+1;y<h*.96;y++){
  if(central(y)>.70){run++;gap=0;if(top<0&&run>=3)top=y-2;if(top>=0)bottom=y}
  else {run=0;if(top>=0&&++gap>=4)break}
 }
 if(top<0||bottom-top<h*.18)return null;
 return {left:Math.max(0,(best.left+best.length*.035)/w),right:Math.min(1,(best.right-best.length*.025)/w),top:top/h,bottom:(bottom+1)/h};
}

export function gcashCardBounds(pixels,w,h){
 const at=(x,y)=>{const i=(y*w+x)*4;return [pixels[i],pixels[i+1],pixels[i+2]]};
 const blue=a=>a[2]>130&&a[2]>a[0]+55&&a[2]>a[1]+30;
 const light=a=>Math.min(...a)>185&&Math.max(...a)-Math.min(...a)<65;
 const rows=[];
 for(let y=0;y<h;y++)if(blue(at(Math.floor(w*.02),y))&&blue(at(Math.floor(w*.97),y))&&[.09,.16,.84,.91].every(x=>light(at(Math.floor(w*x),y))))rows.push(y);
 if(rows.length<h*.3)return null;
 const top=rows[0]/h,bottom=(rows[rows.length-1]+1)/h;
 return bottom-top<.38?null:{top,bottom,left:.045,right:.955};
}
// Count filled circular blue glyphs between the visible uppercase name letters.
export function receiptDotGroups(pixels,w,h){
 if(w<20||h<10||w*h>350000)return [];
 const n=w*h,seen=new Uint8Array(n),q=new Int32Array(n),components=[];
 const ink=i=>{const k=i*4;return pixels[k+3]>128&&pixels[k]<135&&pixels[k+1]<150&&pixels[k+2]>pixels[k]+25};
 for(let i=0;i<n;i++){
  if(seen[i]||!ink(i))continue;
  let head=0,tail=1,l=w,r=0,t=h,b=0;q[0]=i;seen[i]=1;
  while(head<tail){const p=q[head++],x=p%w,y=Math.floor(p/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
   for(const next of [x?p-1:-1,x<w-1?p+1:-1,y?p-w:-1,y<h-1?p+w:-1])if(next>=0&&!seen[next]&&ink(next)){seen[next]=1;q[tail++]=next}}
  const ww=r-l+1,hh=b-t+1;if(tail>=8&&l>0&&r<w-1&&t>0&&b<h-1)components.push({l,r,t,b,w:ww,h:hh,area:tail});
 }
 const tall=components.filter(c=>c.h>=h*.19&&c.h<=h*.85&&c.w>=c.h*.25&&c.w<=c.h*1.5),groups=[];
 for(const a of tall){
  const letters=tall.filter(c=>Math.abs(c.b-a.b)<=a.h*.20&&c.h>=a.h*.72&&c.h<=a.h*1.30);
  if(letters.length<3)continue;
  const scale=letters.map(c=>c.h).sort((a,b)=>a-b)[Math.floor(letters.length/2)];
  const lo=Math.min(...letters.map(c=>c.l)),hi=Math.max(...letters.map(c=>c.r));
  const dots=components.filter(c=>c.l>lo&&c.r<hi&&c.h>=scale*.28&&c.h<=scale*.62&&c.w/c.h>=.75&&c.w/c.h<=1.25&&c.area/(c.w*c.h)>=.64&&c.t>=a.b-scale*.80&&c.b<=a.b-scale*.04&&c.b>=a.b-scale*.45).sort((a,b)=>a.l-b.l);
  if(!dots.length)continue;
  const counts=[];let prev;
  for(const dot of dots){if(!prev||dot.l-prev.r>scale*.52)counts.push(1);else counts[counts.length-1]++;prev=dot;}
  groups.push({counts,score:letters.length*10+dots.length});
 }
 groups.sort((a,b)=>b.score-a.score);return groups[0]?.counts||[];
}
export function normalizeGCashNumber(value){
 const raw=String(value||'').trim();if(!/^\+?[\d \t()-]+$/.test(raw))return '';
 const n=raw.replace(/\D/g,'');const local=n.startsWith('63')?'0'+n.slice(2):n;return /^09\d{9}$/.test(local)?local:'';
}
export function receivingComparison(receipt,configured,label=''){
 const actual=normalizeGCashNumber(receipt),expected=normalizeGCashNumber(configured)||normalizeGCashNumber(label);
 return !actual||!expected?'unknown':actual===expected?'match':'mismatch';
}
export function extractTransactionReference(text){
 const source=String(text||'').normalize('NFKC').replace(/\r/g,'').replace(/[–—]/g,'-');
 const lines=source.split('\n').map(v=>v.replace(/\s+/g,' ').trim()).filter(Boolean);
 const values=new Set();
 const valid=v=>/^[A-Z]{2,8}\d{8,32}$/i.test(v)||/^\d{13}$/.test(v);
 for(let i=0;i<lines.length;i++){
  const line=lines[i];
  const label=line.match(/(?:transaction\s+)?reference\s+(?:number|no\.?|#)\s*[:：-]*/i);
  if(!label)continue;
  let value=line.slice(label.index+label[0].length).trim(),j=i+1;
  if(!value)value=lines[j++]||'';
  value=value.replace(/[\s-]/g,'').replace(/[©®]$/,'');
  while(j<lines.length&&/^\d{1,8}$/.test(lines[j])&&value.length>=10&&value.length<40)value+=lines[j++];
  if(valid(value))values.add(value.toUpperCase());
 }
 return values.size===1?[...values][0]:'';
}
export function receiptIdentity(text,dotGroups=[]){
 const raw=String(text||'').normalize('NFKC').replace(/\r/g,'');
 const inline=[...raw.matchAll(/\byou\s+(?:have\s+)?sent\s+(?:PHP|₱)\s*[\d,.]+\s+to\s+([^\d\n]{2,80}(?:\n[^\d\n]{0,40})?)\s*(\+?63[ \t-]*9(?:[ \t-]*\d){9}|09(?:[ \t-]*\d){9})(?!\d)/gi)];
 if(inline.length===1)return {recipientName:cleanMaskedRecipient(inline[0][1].trim()),recipientNumber:normalizeGCashNumber(inline[0][2])};
 const lines=raw.split('\n').map(l=>l.trim()).filter(Boolean);
 const phones=new Map();
 for(let i=0;i<lines.length;i++){
  const m=lines[i].match(/^(?:(?:mobile|gcash|phone|recipient)(?:\s*(?:number|no\.?))?[: ]+)?(\+?63[ \t-]*9(?:[ \t-]*\d){9}|09(?:[ \t-]*\d){9})$/i);
  if(!m)continue;
  const digits=m[1].replace(/\D/g,'');const normalized=digits.startsWith('63')?'0'+digits.slice(2):digits;
  if(/^09\d{9}$/.test(normalized))phones.set(normalized,i);
 }
 if(phones.size!==1)return {recipientName:'',recipientNumber:''};
 const [number,i]=[...phones][0];
 const near=lines.slice(Math.max(0,i-2),i).reverse();
 const name=near.map(s=>s.replace(/^(?:recipient(?: name)?|sent to|to|name)\s*:\s*/i,'')).find(s=>s.length>=3&&s.length<=80&&/^[\p{L}\p{M}\s.'’•●*·-]+$/u.test(s)&&/\p{L}/u.test(s)&&!/\b(gcash|amount|reference|payment|transaction|successful|receipt|send money|sent via|success)\b/i.test(s))||'';
 return {recipientName:cleanMaskedRecipient(name,dotGroups),recipientNumber:number};
}

export function bankReceiptFields(text,providerHint=''){
 const t=String(text||'').normalize('NFKC').replace(/\r/g,'').replace(/[●∙·]/g,'•').replace(/\bRef\s*\.?\s*N[0o]\.?/gi,'Ref No.');
 const bank=/\bMBAGG[A-Z0-9]+|\bLand\s*Bank\b/i.test(t)?'landbank':/\bGo\s*Tyme\b|\bITO[0-9]{8,}/i.test(t)?'gotyme':['landbank','gotyme'].includes(providerHint)?providerHint:'';
 if(!bank)return null;
 const one=(re,normalize=x=>x.trim())=>{const values=[...new Set([...t.matchAll(re)].map(m=>normalize(m[1])).filter(Boolean))];return values.length===1?values[0]:''};
 const refPattern=/^[A-Z0-9]{8,40}$/;
 const norm=x=>{const v=x.replace(/[ \t-]/g,'').toUpperCase();return refPattern.test(v)&&/\d/.test(v)?v:''};
 const insta=one(/\bInsta\s*Pay[ \t]*\n?[ \t]*Ref(?:erence)?[ .]*(?:No\.?|Number)?[\s:#]*([0-9]{8,24})(?![0-9])/gi,norm)||one(/\bInsta\s*Pay[ \t]+([0-9]{8,24})(?![0-9])[ \t]*\n[ \t]*Ref(?:erence)?\s*(?:No\.?|Number)/gi,norm);
 const backup=one(/\bTransaction[ \t]+Reference[ \t]+(?:Number|No\.?)[\s:#]*([A-Z0-9]{8,40})(?![A-Z0-9])/gi,norm);
 const bankRef=one(/(?:^|\n)[ \t]*Ref(?:erence)?[ .]*(?:No\.?|Number)?[\s:#]*([A-Z0-9]{8,40})(?![A-Z0-9])/gi,norm);
 const traceId=one(/\bTrace[ \t]+ID[\s:#]*([0-9]{4,12})(?![0-9])/gi);
 const amount=one(/(?:^|\n)[ \t]*Amount[ \t:]*\n?[ \t]*(?:PHP|₱|P)?[ \t]*([0-9][0-9,]*\.[0-9]{2})(?![0-9.])/gi,x=>Number(x.replace(/,/g,'')).toFixed(2))||one(/(?:^|\n)[ \t]*Transferred[ \t:]*\n?[ \t]*(?:PHP|₱|P)[ \t]*([0-9][0-9,]*\.[0-9]{2})(?![0-9.])/gi,x=>Number(x.replace(/,/g,'')).toFixed(2));
 const dest=bank==='landbank'?t.match(/\bDestination\s+Account\b([\s\S]{0,220}?)(?=\bAmount\b|\bTransfer Channel\b|$)/i)?.[1]||'':t.match(/(?:^|\n)[ \t]*To\b([\s\S]{0,220}?)(?=\n[ \t]*From\b|\n[ \t]*Amount\b|$)/i)?.[1]||'';
 const wallet=/\b(?:G\s*Cash|G[- ]?Xchange)\b/i.test(dest);
 const num=dest.match(/(?:\+?63[ \t-]*9|09)(?:[ \t-]*\d){9}(?!\d)/)?.[0]||'';
 const suffix=dest.match(/[•*xX]{3,}[ \t]*(\d{4})(?!\d)/)?.[1]||'';
 const name=bank==='landbank'?dest.split('\n').map(v=>v.trim()).find(v=>/^[\p{L} .'-]{2,80}$/u.test(v)&&!/\bgcash\b/i.test(v))||'':wallet?'GCash':'';
 const time=receiptTimestamp(t,{seconds:true});
 return {bank,ref:bank==='landbank'?insta:/^ITO\d{15}$/.test(bankRef)?bankRef:'',backupRef:bank==='landbank'?backup:'',traceId,amount:amount&&Number(amount)>0&&Number(amount)<=1000000?amount:'',time,recipientName:name,recipientNumber:num?normalizeGCashNumber(num):suffix?'•••••••'+suffix:'',destinationWallet:wallet?(bank==='gotyme'&&/G[- ]?Xchange/i.test(dest)?'G-Xchange, Inc (GCash)':'GCash'):''};
}

export function gcashTransactionDetails(text){
 const s=String(text||'').normalize('NFKC').replace(/\r/g,'').replace(/[–—]/g,'-');
 if(!/\btransaction\s+details\b/i.test(s))return null;
 const lines=s.split('\n').map(v=>v.replace(/\s+/g,' ').trim()).filter(Boolean);
 const valueAfter=(label)=>{
  const i=lines.findIndex(line=>label.test(line));if(i<0)return '';
  const inline=lines[i].replace(label,'').replace(/^[:：\s-]+/,'').trim();
  return inline||lines[i+1]||'';
 };
 let ref=extractTransactionReference(s);
 const amountValues=new Set();
 for(let i=0;i<lines.length;i++){
  const line=lines[i],next=lines[i+1]||'';
  const labeled=/^amount\s*[:：]?\s*/i.test(line);
  const candidate=labeled?line.replace(/^amount\s*[:：]?\s*/i,'')||next:line;
  const m=candidate.match(/^(?:PHP|₱|P)?\s*([+-]?)\s*([0-9][0-9,]*\.\d{2})$/i);
  if(!labeled||!m)continue;
  const n=Number(m[2].replace(/,/g,''));if(n>0&&n<=1000000)amountValues.add((m[1]==='-'?'-':'')+n.toFixed(2));
 }
 const amount=amountValues.size===1?[...amountValues][0]:'';
 // Legacy GCash details screenshots may show a bare 13-digit reference below
 // the timestamp; accept it only when both transfer numbers and a signed amount
 // are independently present in the same transaction-details screen.
 if(!ref&&/\bdate\s*(?:&|and|\/)\s*time\b/i.test(s)){
  const bare=[...new Set(lines.filter(line=>/^\d{13}(?:\s*\([0Oo]\))?$/.test(line)).map(line=>line.match(/^(\d{13})/)[0]))];
  if(bare.length===1&&amount&&!amount.startsWith('-')&&/\btransfer\s+from\b/i.test(s)&&(/\btransfer\s+to\b/i.test(s)||/\bto\s*(?:\n\s*)?(?:\+?63[ \t-]*9|09)(?:[ \t-]*\d){9}(?!\d)/i.test(s)))ref=bare[0];
 }
 const transferLine=kind=>{const i=lines.findIndex(line=>new RegExp('^transfer\\s+'+kind+'\\b','i').test(line));return i<0?'':[lines[i],lines[i+1]||''].join(' ')};
 const fromLine=transferLine('from'),toLine=transferLine('to');
 const phonePattern=/(?:\+?63[ \t-]*9|09)(?:[ \t-]*\d){9}(?!\d)/;
 const fromNumber=(fromLine.match(phonePattern)||[])[0]||'';
 const fromAccount=(fromLine.match(/\b(?:SA|Savings\s+Account|Account)\s*[:：#-]?\s*(\d{6,20})\b/i)||[])[1]||'';
 const toNumber=(toLine.match(phonePattern)||[])[0]||(s.match(/\bto\s*(?:\n\s*)?((?:\+?63[ \t-]*9|09)(?:[ \t-]*\d){9})(?!\d)/i)||[])[1]||'';
 const normalizePhone=value=>{const digits=String(value||'').replace(/\D/g,'');const local=digits.startsWith('63')?'0'+digits.slice(2):digits;return /^09\d{9}$/.test(local)?local:''};
 const recipientLine=valueAfter(/^recipient\s+name\s*[:：]?\s*/i);
 const recipientName=/^[\p{L}][\p{L}\p{M} .’'-]{1,79}$/u.test(recipientLine)?recipientLine:'';
 const recipientNumber=normalizePhone(toNumber);
 const debit=amount.startsWith('-'),time=receiptTimestamp(s,{seconds:true});
 const direction=debit?'outgoing':amount?'incoming':'unknown';
 return {ref,amount:debit?'':amount.replace(/^\+/,'') ,time,recipientName,recipientNumber,direction,fromAccount:fromAccount|| (fromNumber?fromNumber.replace(/\D/g,''):''),transactionName:valueAfter(/^transaction\s+name\s*[:：]?\s*/i)};
}
// Read unfamiliar bank layouts without guessing the bank or approving a payment.
export function photographedBankReference(raw){
 const s=String(raw||'').normalize('NFKC').replace(/\r/g,'');
 const refs=new Set();
 const lines=s.split('\n');
 for(let i=0;i<lines.length;i++){
  const label=lines[i].match(/\btransaction[ \t]+reference[ \t]+(?:number|no\.?)[ \t:.-]*/i);
  if(!label)continue;
  let value=lines[i].slice(label.index+label[0].length).trim(),j=i+1;
  if(!value)value=(lines[j++]||'').trim();
  if(!/^[A-Z]{2,8}[ \t-]*\d(?:[ \t-]*\d){7,31}$/i.test(value))continue;
  const next=(lines[j]||'').trim();
  // Only a contiguous numeric continuation directly below the labeled ID.
  if(/^\d{1,6}$/.test(next))value+=next;
  value=value.replace(/[ \t-]/g,'').toUpperCase();
  if(/^[A-Z]{2,8}\d{8,32}$/.test(value)&&value.length<=40)refs.add(value);
 }
 return refs.size===1?[...refs][0]:'';
}
function photographedBankTransfer(raw){
 const s=String(raw||'').normalize('NFKC').replace(/\r/g,'');
 if(!/\bInsta\s*Pay\b/i.test(s)||!/\bTransfer\s+To\b/i.test(s))return null;
 const dest=s.match(/\bTransfer[ \t]+To[ \t:]*\n?[ \t]*(?:G\s*Cash|G[- ]?Xchange)[ \t:.-]*(\+?63[ \t-]*9(?:[ \t-]*\d){9}|09(?:[ \t-]*\d){9})(?!\d)/i);
 const name=s.match(/\bRecipient[ \t]*(?:\n[ \t]*)?Name[ \t:]*\n?[ \t]*([\p{L}][\p{L} .'-]{1,79})(?=[ \t]*(?:\n|$))/iu);
 return {recipientNumber:dest?normalizeGCashNumber(dest[1]):'',recipientName:name?name[1].trim():'',destinationWallet:dest?'GCash':'',time:receiptTimestamp(s,{seconds:true})};
}
export function receiptScanFields(text,dotGroups=[],providerHint=''){
 const bank=bankReceiptFields(text,providerHint);if(bank)return bank;
 const ordinary={...receiptFields(text),...receiptIdentity(text,dotGroups)},externalRef=photographedBankReference(text),external=photographedBankTransfer(text),details=gcashTransactionDetails(text);
 if(externalRef||external){
  if(!details)return {...ordinary,...(external||{}),ref:externalRef||external?.ref||ordinary.ref,externalBank:true};
  return {...ordinary,...(external||{}),ref:details.ref||externalRef||ordinary.ref,amount:details.amount||external?.amount||ordinary.amount,time:details.time||external?.time||ordinary.time,recipientName:details.recipientName||external?.recipientName||ordinary.recipientName,recipientNumber:details.recipientNumber||external?.recipientNumber||ordinary.recipientNumber,fromAccount:details.fromAccount,transactionDetails:true,direction:details.direction,externalBank:true};
 }
 if(!details)return ordinary;
 const ref=details.ref&&ordinary.ref&&details.ref!==ordinary.ref?'':details.ref||ordinary.ref;
 return {...ordinary,ref,amount:details.direction==='outgoing'?'':details.amount||ordinary.amount,time:details.time||ordinary.time,recipientName:details.recipientName||ordinary.recipientName,recipientNumber:details.recipientNumber||ordinary.recipientNumber,transactionDetails:true,direction:details.direction};
}

export function mergeReceiptReadings(readings,fields){
 const result={};
 const providers=new Set(readings.map(r=>r.bank).filter(Boolean));
 if(providers.size>1)throw Error('Receipt providers disagree. Check the original.');
 const provider=[...providers][0];
 for(const field of fields){
  // A bank reference must come from a provider-specific reading. A generic
  // numeric fragment is not interchangeable with an InstaPay or GoTyme ID.
  const source=provider&&['ref','backupRef','traceId','recipientNumber','recipientName','destinationWallet'].includes(field)?readings.filter(r=>r.bank===provider):readings;
  const values=new Set(source.map(reading=>reading[field]).filter(Boolean));
  if(field==='bank'&&values.size>1)throw Error('Receipt providers disagree. Check the original.');
  result[field]=values.size===1?[...values][0]:'';
 }
 return result;
}

export function captureUnverifiedDraft(form){
 if(!form||form.closest('[data-gc-panel]')?.hidden)return null;
 const values=Object.fromEntries(new FormData(form));
 if(!values.ref&&!values.amount)return null;
 return {values,timeRequired:form.elements.time.required};
}

export function restoreUnverifiedDraft(root,draft,offline=false){
 const form=root?.querySelector('#gcVerify');
 if(!form)return;
 root.querySelector('[data-gc-tab="verify"]')?.click();
 for(const [name,value] of Object.entries(draft.values)){
  const field=form.elements.namedItem(name);
  if(field?.type==='checkbox')field.checked=value==='on';
  else if(field)field.value=value;
 }
 form.elements.time.required=draft.timeRequired;
 root.querySelector('#gcReceiptDetails').open=Boolean(draft.values.bank);
 root.querySelector('#gcNotice').textContent=offline?'Offline. Save an unverified draft; no payment has been confirmed.':'Connection restored. Review the pending receipt and select Verify transaction.';
}

export function fixedFeeCents(cents){return cents<=0?0:cents<=50000?1500:Math.ceil(cents/100000)*2000}
const manilaTime=value=>{if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?$/.test(value))throw Error('Enter the transaction date and time in Philippine time');return new Date(value+'+08:00').toISOString()};
const money=value=>{if(!/^\d+(?:\.\d{1,2})?$/.test(String(value)))throw Error('Enter an exact amount');const [a,b='']=String(value).split('.');return Number(a)*100+Number(b.padEnd(2,'0'))};
const input=(name,label,attrs='',required=true)=>'<label class="gc-field">'+label+'<input name="'+name+'" '+attrs+(required?' required':'')+'></label>';
function openArchive(id){
 return new Promise((resolve,reject)=>{const req=indexedDB.open('jhb-gcash-archive-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('claims',{keyPath:'key'});req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)});
}
async function archiveRows(id,rows){
 if(!rows.length)return [];
 const db=await openArchive(id);
 try{await new Promise((resolve,reject)=>{const tx=db.transaction('claims','readwrite'),store=tx.objectStore('claims');for(const row of rows)store.put({key:id+':'+row.id,owner:id,reference:row.reference,amount_cents:row.amount_cents,fee_cents:row.fee_cents,claim_at:row.claim_at,occurred_at:row.occurred_at,is_test:row.is_test,receipt_contact_name:row.receipt_contact_name||'',receipt_contact_number:row.receipt_contact_number||'',receipt_bank:row.receipt_bank||'',receipt_backup_ref:row.receipt_backup_ref||'',receipt_trace_id:row.receipt_trace_id||'',receipt_destination:row.receipt_destination||''});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});return rows.map(r=>r.id)}finally{db.close()}
}
async function exportArchive(id){
 const db=await openArchive(id);try{const rows=await new Promise((resolve,reject)=>{const r=db.transaction('claims').objectStore('claims').getAll();r.onsuccess=()=>resolve(r.result.filter(x=>x.owner===id&&x.is_test===false).map(({key,owner,...row})=>row));r.onerror=()=>reject(r.error)});const url=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='gcash-claim-archive.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}finally{db.close()}
}

export function gcashStatus(row){
 if(row.claim_state==='claimed')return 'claimed';
 if(row.claim_state==='reserved')return 'reserved';
 return row.verified?'unclaimed':'pending';
}
export function gcashCounts(rows,test=false){
 const selected=rows.filter(r=>Boolean(r.is_test)===test);
 const totals={pending:0,unclaimed:0,reserved:0,claimed:0,received:0,fees:0};
 for(const r of selected){totals[gcashStatus(r)]++;if(r.verified)totals.received+=Number(r.amount_cents)||0;if(r.verified&&r.claim_state==='claimed')totals.fees+=Number(r.fee_cents)||0}
 return totals;
}
export function gcashStatusTiles(n){return [['Received · this cycle',peso(n.received),'money'],['Total Unclaimed Money · all cycles',n.unclaimed_amount==null?'—':peso(Number(n.unclaimed_amount)+Number(n.carried_amount||0)),'money'],['Total Claimed Money',n.claimed_money==null?'—':peso(n.claimed_money),'money'],['Claimed Fees',peso(n.fees),'money'],['Unclaimed · this cycle',n.unclaimed,'count'],['Claimed',n.claimed,'count']];}
export function gcashCycleLabel(n){const d=v=>new Date(v).toLocaleDateString('en-PH',{timeZone:'Asia/Manila',month:'short',day:'numeric',year:'numeric'});return d(n.cycle_start)+' – '+d(new Date(Date.parse(n.cycle_end)-1))+' · Resets '+d(n.cycle_end)+' at 12:00 AM (PH time)';}
const statusLabels={pending:'Pending confirmation',unclaimed:'Verified · Unclaimed',reserved:'Claim in progress',claimed:'Claimed'};
const dateLabel=value=>value?new Date(value).toLocaleString('en-PH',{timeZone:'Asia/Manila',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):'Date not confirmed';
async function readLocalArchive(id){
 const db=await openArchive(id);try{return await new Promise((resolve,reject)=>{const req=db.transaction('claims').objectStore('claims').getAll();req.onsuccess=()=>resolve(req.result.filter(x=>x.owner===id));req.onerror=()=>reject(req.error)})}finally{db.close()}
}


export function gcashPopupPresentation(result){
 const state=result.status;
 const icon=state==='unclaimed'?'✓':state==='claimed'||(state==='pending'&&!result.receipt_primary_missing)?'×':'!';
 const tone=state==='unclaimed'?'green':icon==='×'?'red':'yellow';
 const title={unclaimed:'Verified · Unclaimed',claimed:'Already claimed',reserved:'Claim in progress',pending:result.receipt_primary_missing?'Receipt details needed':'Payment not confirmed',suspicious:'Suspected fraud · Details mismatch'}[state]||'Review required';
 const reasons=[];
 if(state==='claimed')reasons.push('Reference already claimed. Do not release cash again.');
 else if(state==='reserved')reasons.push('This claim is already being processed. Do not release cash again.');
 else if(state==='pending'&&!result.receipt_primary_missing){
  reasons.push(result.reference_not_found?'Reference not found in incoming records.':result.incoming_unconfirmed?'Incoming payment has not been confirmed.':'No confirmed incoming payment found yet.');
  reasons.push('Check incoming payment history before releasing cash.');
 }
 if(result.receipt_amount_mismatch)reasons.push('Amount: does not match the recorded incoming payment.');
 if(result.receipt_time_mismatch)reasons.push('Date and time: differs from the confirmed transaction by more than five minutes.');
 if(result.receipt_recipient_mismatch){
  const fields=Array.isArray(result.receipt_mismatch_fields)?result.receipt_mismatch_fields:[];
  if(fields.length)for(const field of fields)reasons.push(field+': does not match the registered GCash account.');
  else reasons.push('Destination: does not match the registered GCash account.');
 }
 if(result.receipt_primary_missing||result.receipt_recipient_unreadable){
  const fields=Array.isArray(result.receipt_missing_fields)?result.receipt_missing_fields:[];
  if(fields.length)for(const field of fields)reasons.push(field+': missing or unreadable.');
  else reasons.push('Required receipt details are missing or unreadable.');
 }
 if(state==='suspicious'&&!reasons.length)reasons.push('Payment details do not match. Review the reference, amount and receipt.');
 if(state==='suspicious')reasons.push('Do not release cash. A mismatch is not proof of fraud.');
 return {icon,tone,title,reasons};
}


// History imports are from the OWNER's own receiving-account history, never a customer's sent receipt.
export function historyImportMarkup(){
 return '<details class="gc-owner" id="gcRecordPanel"><summary>Upload transaction history</summary><p class="muted">Upload your receiving GCash account history. Incoming transactions only.</p><div class="gc-actions gc-import-actions"><label class="btn outline">Upload file<input type="file" id="gcHistoryFiles" accept=".csv,.txt,.pdf,text/csv,text/plain,application/pdf" multiple hidden></label><label class="btn outline">Upload picture<input type="file" id="gcHistoryPhotos" accept="image/*" multiple hidden></label></div><small class="muted">CSV, TXT, PDF or photos · Up to 10 files, 15 MB each. · Importer V168</small><div id="gcImportNotice" role="status" aria-live="polite"></div><div id="gcImportPreview"></div></details>';
}
function historyDelimited(text,sep){
 const rows=[];let row=[],cell='',quote=false;
 for(let i=0;i<text.length;i++){const c=text[i];
  if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++;}else quote=!quote;}
  else if(!quote&&c===sep){row.push(cell);cell='';}
  else if(!quote&&(c==='\n'||c==='\r')){if(c==='\r'&&text[i+1]==='\n')i++;row.push(cell);if(row.some(v=>v.trim()))rows.push(row);row=[];cell='';}
  else cell+=c;
 }
 if(quote)throw Error('Unclosed quoted field in transaction file.');
 row.push(cell);if(row.some(v=>v.trim()))rows.push(row);return rows;
}
const historyKey=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const historyRef=v=>{const a=String(v||'').trim().replace(/[ \t-]/g,'').toUpperCase();return /^[A-Z0-9]{8,40}$/.test(a)&&/\d/.test(a)?a:''};
function historyAmount(v){
 const x=String(v||'').trim().replace(/^(?:PHP|₱|P)\s*/i,'').replace(/^\+\s*/,'').replace(/,/g,'');
 return /^\d{1,7}(?:\.\d{1,2})?$/.test(x)&&Number(x)>0&&Number(x)<=1000000?Number(x).toFixed(2):'';
}
function historyTime(v){
 const t=String(v||'').trim();const m=t.match(/^(\d{4})-(\d\d)-(\d\d)[T ](\d\d):(\d\d)(?::(\d\d))?(?:\+08:00)?$/);
 if(m&&dateParts(m[1],m[2],m[3])&&+m[4]<24&&+m[5]<60&&+(m[6]||0)<60)return m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]+(m[6]?':'+m[6]:'');
 return receiptFields(t).time;
}
const historyIncoming=v=>/^(?:received(?: money| transfer| payment)?|receive money|money received|incoming(?: payment| transfer)?|credit(?:ed)?|cash[ -]?in|transfer in|receive|in|cr|bank transfer received|instapay received)$/i.test(String(v||'').trim());
const historyOutgoing=v=>/\b(?:sent|send|outgoing|debit|cash[ -]?out|withdraw(?:al)?|paid|payment to|transfer out|purchase|refund sent|fee|failed|reversed|cancelled|canceled|pending|processing|unsuccessful|declined)\b/i.test(String(v||''));
const historyComplete=v=>!String(v||'').trim()||/^(?:success(?:ful)?|completed|posted|received|credited|processed|settled)$/i.test(String(v||'').trim());
export function parseGCashPdfPage(items,width,previous=null){
 const result={rows:[],skipped:0,incomplete:0,layout:null,recognized:false,creditTotal:null};
 const usable=(items||[]).filter(i=>typeof i.str==='string'&&i.str.trim()&&Array.isArray(i.transform)&&Number.isFinite(i.transform[4])&&Number.isFinite(i.transform[5])).map(i=>({s:i.str.trim(),x:i.transform[4],y:i.transform[5],w:Math.max(0,Number(i.width)||0),h:Math.max(1,Number(i.height)||Math.abs(i.transform[3])||6)})).sort((a,b)=>b.y-a.y||a.x-b.x);
 const lines=[];
 for(const i of usable){
  const tolerance=Math.min(3,Math.max(1.3,i.h*.45));
  let row=lines.findLast(r=>Math.abs(r.y-i.y)<=tolerance);
  if(!row){row={y:i.y,items:[]};lines.push(row);}row.items.push(i);
 }
 for(const row of lines)row.items.sort((a,b)=>a.x-b.x);
 const key=s=>s.toLowerCase().replace(/[^a-z]/g,'');
 const center=i=>(i.x+i.w/2)/width;
 const header=lines.find(r=>{const t=r.items.map(i=>i.s).join(' ');return /date\s+and\s+time/i.test(t)&&/reference\s+no/i.test(t)&&/\bdebit\b/i.test(t)&&/\bcredit\b/i.test(t)&&/\bbalance\b/i.test(t)});
 let layout=previous;
 if(header){
  result.recognized=true;
  const get=k=>header.items.find(i=>key(i.s)===k);
  const ref=header.items.find(i=>/^reference(?:no)?$/i.test(key(i.s))),d=get('debit'),c=get('credit'),b=get('balance');
  if(ref&&d&&c&&b){const R=center(ref),D=center(d),C=center(c),B=center(b);if(R<D&&D<C&&C<B&&C-D>.025&&B-C>.025)layout={refDebit:(R+D)/2,debitCredit:(D+C)/2,creditBalance:(C+B)/2,referenceMin:R-.09};else layout=null;}
  else layout=null;
 }
 if(!layout)return result;
 result.layout=layout;result.recognized=true;
 const amount=s=>{const v=s.replace(/,/g,'').trim();if(!/^\d{1,9}\.\d{2}$/.test(v))return null;const cents=Math.round(Number(v)*100);return Number.isSafeInteger(cents)&&cents>=0?cents:null;};
 const zone=i=>{const x=center(i);return x>=layout.creditBalance?'balance':x>=layout.debitCredit?'credit':x>=layout.refDebit?'debit':x>=layout.referenceMin?'ref':'description'};
 for(const row of lines){
  const text=row.items.map(i=>i.s).join(' ');
  if(/\btotal\s+credit\b/i.test(text)){const v=row.items.filter(i=>zone(i)==='credit').map(i=>amount(i.s)).filter(v=>v!==null);if(v.length===1)result.creditTotal=v[0];continue;}
  const date=text.match(/^(\d{4})-(\d{2})-(\d{2})\s+(\d{1,2}):([0-5]\d)\s*(AM|PM)\b/i);
  if(!date)continue;
  const [,yr,mo,dy,hh,mm,ap]=date;const y=+yr,m=+mo,d=+dy,h=+hh;const dt=new Date(Date.UTC(y,m-1,d));
  if(y<2000||y>2099||h<1||h>12||dt.getUTCFullYear()!==y||dt.getUTCMonth()!==m-1||dt.getUTCDate()!==d){result.incomplete++;continue;}
  const ref=row.items.filter(i=>zone(i)==='ref').map(i=>i.s.replace(/\s/g,'')).filter(v=>/^\d{13}$/.test(v));
  const col=k=>row.items.filter(i=>zone(i)===k).map(i=>amount(i.s)).filter(v=>v!==null);
  const debit=col('debit'),credit=col('credit'),balance=col('balance');
  if(debit.length===1&&debit[0]>0&&(!credit.length||credit.length===1&&credit[0]===0)){result.skipped++;continue;}
  if(ref.length!==1||credit.length!==1||credit[0]<=0||credit[0]>100000000||balance.length!==1||debit.length>1||debit.some(v=>v!==0)){result.incomplete++;continue;}
  const time=yr+'-'+mo+'-'+dy+'T'+String(h%12+(ap.toUpperCase()==='PM'?12:0)).padStart(2,'0')+':'+mm;
  result.rows.push({ref:ref[0],amount:(credit[0]/100).toFixed(2),time,sender:'',statement:true});
 }
 return result;
}
export function parseIncomingHistory(text){
 const statement=parseGCashStatement([],String(text||''));if(statement)return statement;
 const t=String(text||'').replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').trim();
 if(!t)return {rows:[],skipped:0,incomplete:0};
 const result={rows:[],skipped:0,incomplete:0};
 const add=(ref,amount,time,sender='')=>{
  if(!ref||!amount||!time){result.incomplete++;return;}
  result.rows.push({ref,amount,time,sender:String(sender||'').trim().slice(0,100)});
 };
 // Header-mapped CSV/TSV; never treat a balance or total debit as payment amount.
 for(const sep of [',','\t',';']){
  if(!t.split('\n')[0].includes(sep))continue;
  let records;try{records=historyDelimited(t,sep)}catch{continue}
  const h=records[0].map(historyKey);
  const index=(...names)=>h.findIndex(v=>names.includes(v));
  const ri=index('reference','referenceno','referencenumber','refno','transactionreference','transactionreferencenumber','instapayreferenceno','instapayreferencenumber');
  const ai=index('amount','transactionamount','receivedamount','creditamount','amountreceived','credit','amountphp');
  const di=index('datetime','transactiondatetime','transactiondate','date','timestamp','occurredat','dateandtime','transactiondateandtime');
  const ti=index('time','transactiontime'),ty=index('type','transactiontype','direction','transactiondirection','description','particulars','creditdebit','debitcredit'),st=index('status','transactionstatus'),si=index('sender','sendername','from','counterparty');
  if(ri<0||ai<0||di<0)continue;
  for(const r of records.slice(1)){
   const kind=r[ty]||'',state=r[st]||'';
   const explicitCredit=['credit','creditamount','amountreceived','receivedamount'].includes(h[ai]);
   if(historyOutgoing(kind)||!historyComplete(state)||(!historyIncoming(kind)&&!(explicitCredit&&historyAmount(r[ai])))){result.skipped++;continue;}
   add(historyRef(r[ri]),historyAmount(r[ai]),historyTime([r[di],ti>=0?r[ti]:''].filter(Boolean).join(' ')),r[si]);
  }
  return result;
 }
 // A screenshot/text block must explicitly indicate an incoming payment. Split by
 // blank lines or a new received heading so amounts never get paired across rows.
 const chunks=t.split(/\n[ \t]*\n+|(?=\n[ \t]*(?:Receiv(?:e|ed) Money|Money Received|Incoming Transfer|Cash In|Bank Transfer Received)\b)/i).map(x=>x.trim()).filter(Boolean);
 for(const chunk of chunks){
  const incoming=/\b(?:receiv(?:e|ed) money|money received|incoming (?:payment|transfer)|cash[ -]?in|bank transfer received|you (?:have )?received|received from|credited to)\b/i.test(chunk);
  const outgoing=/\b(?:sent via|sent to|send money|transferred to|cash[ -]?out|outgoing|debit(?:ed)?|withdrawal|failed|reversed|cancelled|canceled|pending|processing|unsuccessful|declined)\b/i.test(chunk);
  if(!incoming||outgoing){result.skipped++;continue;}
  const refs=[...new Set([...chunk.matchAll(/\b(?:ref(?:erence)?\.?\s*(?:no\.?|number|#)?|transaction\s*(?:reference(?:\s+number)?|id))[\s:#.-]*([A-Z0-9]{8,40})(?![A-Z0-9])/gi)].map(m=>historyRef(m[1])).filter(Boolean))];
  const f=receiptFields(chunk);
  const candidates=new Set([f.ref,...refs].filter(Boolean));
  const ref=candidates.size===1?[...candidates][0]:'';
  add(ref,historyAmount(f.amount),historyTime(f.time));
 }
 return result;
}
export function reconcileHistoryRows(rows){
 const byRef=new Map(),conflicts=new Set();
 for(const r of rows){if(conflicts.has(r.ref))continue;const old=byRef.get(r.ref);
  if(old&&(old.amount!==r.amount||old.time!==r.time)){byRef.delete(r.ref);conflicts.add(r.ref);}
  else if(!old)byRef.set(r.ref,r);
 }
 return {rows:[...byRef.values()],conflicts:[...conflicts],duplicates:Math.max(0,rows.length-byRef.size-conflicts.size)};
}
export function parseGCashStatement(pages,alternateText=null){
 const lines=pages.flatMap(items=>{
  const groups=[];
  for(const i of items.filter(i=>typeof i.str==='string'&&i.str.trim()&&Number.isFinite(i.transform?.[4])&&Number.isFinite(i.transform?.[5])).sort((a,b)=>b.transform[5]-a.transform[5]||a.transform[4]-b.transform[4])){
   const y=i.transform[5];let g=groups.findLast(r=>Math.abs(r.y-y)<=2.5);if(!g){g={y,items:[]};groups.push(g);}g.items.push(i);
  }
  return groups.map(g=>g.items.sort((a,b)=>a.transform[4]-b.transform[4]).map(i=>i.str.trim()).join(' '));
 });
 const text=(alternateText??lines.join('\n')).normalize('NFKC').replace(/[\u200B-\u200D\uFEFF]/g,'').replace(/[\u2010-\u2015\u2212]/g,'-').replace(/\s+/g,' ').trim()
  .replace(/S\s*T\s*A\s*R\s*T\s*I\s*N\s*G\s+B\s*A\s*L\s*A\s*N\s*C\s*E/gi,'STARTING BALANCE')
  .replace(/E\s*N\s*D\s*I\s*N\s*G\s+B\s*A\s*L\s*A\s*N\s*C\s*E/gi,'ENDING BALANCE')
  .replace(/T\s*O\s*T\s*A\s*L\s+D\s*E\s*B\s*I\s*T/gi,'Total Debit')
  .replace(/T\s*O\s*T\s*A\s*L\s+C\s*R\s*E\s*D\s*I\s*T/gi,'Total Credit');
 const recognized=/GCash\s+Transaction\s+History/i.test(text)||(/Date\s+and\s+Time/i.test(text)&&/Reference\s*No\.?/i.test(text)&&/Debit\s+Credit\s+Balance/i.test(text))||(/STARTING\s+BALANCE/i.test(text)&&/ENDING\s+BALANCE/i.test(text)&&/Total\s+Debit/i.test(text)&&/Total\s+Credit/i.test(text));
 if(!recognized)return null;
 const failure=reason=>({rows:[],skipped:0,incomplete:1,warning:'GCash statement recognized, but reconciliation failed: '+reason+'. No records were made available for saving.'});
 const value='([0-9][0-9,]*\\.\\d{2})';const cents=s=>Math.round(Number(s.replace(/,/g,''))*100);
 const get=label=>{const m=text.match(new RegExp(label+'\\s+'+value,'i'));return m?cents(m[1]):null;};
 const opening=get('STARTING\\s+BALANCE'),ending=get('ENDING\\s+BALANCE'),totalDebit=get('Total\\s+Debit'),totalCredit=get('Total\\s+Credit');
 if([opening,ending,totalDebit,totalCredit].some(v=>v===null||!Number.isSafeInteger(v)))return failure('statement totals or balances missing');
 const body=text.slice(text.search(/STARTING\s+BALANCE/i),text.search(/ENDING\s+BALANCE/i));
 const dates=[...body.matchAll(/\b(20\d\d)-(\d\d)-(\d\d)\s+(\d{1,2}):([0-5]\d)\s*(AM|PM)\b/gi)];
 let balance=opening,credit=0,debit=0,skipped=0;const rows=[],seen=new Set();
 const tail=new RegExp('(?:^|\\s)(\\d{13})\\s+'+value+'\\s+'+value+'(?=\\s|$)','g');
 for(let j=0;j<dates.length;j++){
  const d=dates[j],part=body.slice(d.index+d[0].length,dates[j+1]?.index??body.length),matches=[...part.matchAll(tail)];
  if(matches.length!==1)return failure('ambiguous transaction row '+(j+1));
  const [,ref,amountStr,balanceStr]=matches[0],amount=cents(amountStr),next=cents(balanceStr),delta=next-balance;
  if(seen.has(ref)||!Number.isSafeInteger(amount)||amount<=0||amount>100000000||!Number.isSafeInteger(next)||Math.abs(delta)!==amount)return failure('balance or reference mismatch at row '+(j+1));
  seen.add(ref);balance=next;
  const [,yr,mo,dy,hh,mm,ap]=d,h=+hh,day=new Date(Date.UTC(+yr,+mo-1,+dy));
  if(h<1||h>12||day.getUTCFullYear()!==+yr||day.getUTCMonth()!==+mo-1||day.getUTCDate()!==+dy)return failure('invalid date at row '+(j+1));
  if(delta>0){credit+=amount;rows.push({ref,amount:(amount/100).toFixed(2),time:yr+'-'+mo+'-'+dy+'T'+String(h%12+(ap.toUpperCase()==='PM'?12:0)).padStart(2,'0')+':'+mm,sender:'',statement:true});}else{debit+=amount;skipped++;}
 }
 if(!dates.length||balance!==ending||credit!==totalCredit||debit!==totalDebit||opening+credit-debit!==ending)return failure('printed totals do not match all transaction rows');
 return {rows,skipped,incomplete:0};
}
export function alignedStatementText(pages){
 const output=[];let layout=null,recognized=false;
 for(const items of pages){
  const glyphs=items.filter(i=>typeof i.str==='string'&&i.str.trim()&&Number.isFinite(i.transform?.[4])&&Number.isFinite(i.transform?.[5])).map(i=>({s:i.str.normalize('NFKC').trim(),x:i.transform[4],y:i.transform[5],w:Number(i.width)||0,h:Math.abs(i.height||i.transform[3]||6)})).sort((a,b)=>b.y-a.y||a.x-b.x);
  const lines=[];
  for(const g of glyphs){let line=lines.findLast(r=>Math.abs(r.y-g.y)<=Math.min(2.5,Math.max(.8,g.h*.32)));if(!line){line={y:g.y,items:[]};lines.push(line);}line.items.push(g);}
  const join=arr=>{let text='',right=null;for(const g of [...arr].sort((a,b)=>a.x-b.x)){if(right!==null&&g.x-right>Math.max(.65,g.h*.12))text+=' ';text+=g.s;right=g.x+g.w;}return text.trim();};
  for(const line of lines){
   const t=line.items.sort((a,b)=>a.x-b.x).map(g=>g.s).join(' ');
   const normalized=t.replace(/\s/g,'').toLowerCase();
   if(/dateandtime.*description.*reference.*debit.*credit.*balance/.test(normalized)){
    const key=g=>g.s.toLowerCase().replace(/[^a-z]/g,'');
    const find=k=>line.items.find(g=>key(g)===k),d=find('debit'),c=find('credit'),b=find('balance'),r=line.items.find(g=>/^reference(?:no|number)?$/.test(key(g))),desc=find('description'),date=find('dateandtime');
    if(r&&d&&c&&b&&desc&&date&&date.x<desc.x&&desc.x<r.x&&r.x<d.x&&d.x<c.x&&c.x<b.x){
     const center=g=>g.x+g.w/2;
     layout={dateEnd:center(date)+(desc.x-date.x)*.32,refMin:r.x-(d.x-r.x)*.30,refEnd:(center(r)+center(d))/2,debitEnd:(center(d)+center(c))/2,creditEnd:(center(c)+center(b))/2};
     recognized=true;output.push('Date and Time Description Reference No. Debit Credit Balance');
    }
    continue;
   }
   if(!layout)continue;
   const center=g=>g.x+g.w/2;
   const cell=(lo,hi)=>join(line.items.filter(g=>center(g)>=lo&&center(g)<hi));
   const left=cell(-Infinity,layout.refMin);
   const label=left.replace(/[^a-z]/gi,'').toLowerCase();
   const ref=cell(layout.refMin,layout.refEnd).replace(/\s/g,'');
   const debit=cell(layout.refEnd,layout.debitEnd).replace(/\s/g,'');
   const credit=cell(layout.debitEnd,layout.creditEnd).replace(/\s/g,'');
   const balance=cell(layout.creditEnd,Infinity).replace(/\s/g,'');
   const money=s=>/^\d[\d,]*\.\d{2}$/.test(s);
   if(label==='startingbalance'&&money(balance)){output.push('STARTING BALANCE '+balance);continue;}
   if(label==='endingbalance'&&money(balance)){output.push('ENDING BALANCE '+balance);continue;}
   if(label==='totaldebit'&&money(debit)){output.push('Total Debit '+debit);continue;}
   if(label==='totalcredit'&&money(credit)){output.push('Total Credit '+credit);continue;}
   const date=cell(-Infinity,layout.dateEnd).replace(/\s*([:-])\s*/g,'$1').match(/^(20\d\d-\d\d-\d\d)\s*(\d{1,2}:\d\d)\s*(AM|PM)$/i);
   if(!date)continue;
   const stamp=date.slice(1).join(' ');
   const a=money(debit)&&!credit?debit:money(credit)&&!debit?credit:'INVALID';
   output.push(stamp+' '+(/^\d{13}$/.test(ref)?ref:'INVALID')+' '+a+' '+(money(balance)?balance:'INVALID'));
  }
 }
 return recognized?output.join('\n'):null;
}
export function statementTextVariants(pages){
 const ordered=pages.map(items=>items.map(i=>typeof i.str==='string'?i.str:'').join(' ')).join('\n');
 const reconstructed=pages.map(items=>{
  const rows=[];
  for(const i of items.filter(i=>typeof i.str==='string'&&i.str.trim()&&Number.isFinite(i.transform?.[4])&&Number.isFinite(i.transform?.[5])).sort((a,b)=>b.transform[5]-a.transform[5]||a.transform[4]-b.transform[4])){
   const y=i.transform[5];let r=rows.findLast(r=>Math.abs(r.y-y)<=Math.min(4,Math.max(1.8,Math.abs(i.height||i.transform[3]||6)*.45)));
   if(!r){r={y,items:[]};rows.push(r);}r.items.push(i);
  }
  return rows.map(r=>{let out='',end=null;for(const i of r.items.sort((a,b)=>a.transform[4]-b.transform[4])){
   const x=i.transform[4],gap=end===null?0:x-end,threshold=Math.max(.8,Math.abs(i.height||i.transform[3]||6)*.14);
   if(end!==null&&gap>threshold&&!/\s$/.test(out)&&!/^\s/.test(i.str))out+=' ';
   out+=i.str;end=x+(Number(i.width)||0);
  }return out;}).join('\n');
 }).join('\n');
 return [reconstructed,ordered];
}
async function historyFileText(file,readImage){
 const name=file.name.toLowerCase();
 const signature=new TextDecoder().decode(await file.slice(0,8).arrayBuffer());
 const isPdf=signature.startsWith('%PDF-')||name.endsWith('.pdf')||file.type==='application/pdf';
 if(!isPdf&&(file.type.startsWith('image/')||/\.(png|jpe?g|webp|heic|heif|bmp|avif)$/i.test(name)))return [await readImage(await receiptImage(file))];
 if(!isPdf&&(/\.(csv|txt)$/.test(name)||['text/csv','text/plain'].includes(file.type)))return [await file.text()];
 if(isPdf){
  // PDF.js runs in the browser. Document bytes stay on the device.
  const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs';
  const pdf=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;
  try{
   if(pdf.numPages>12)throw Error('PDF exceeds 12 pages; split it into smaller files.');
   const pages=[],geometry=[];
   for(let i=1;i<=pdf.numPages;i++){
    const page=await pdf.getPage(i),tc=await page.getTextContent();
    geometry.push(tc.items);
    let text='',lastY=null;
    for(const item of tc.items){if(typeof item.str!=='string')continue;const y=item.transform?.[5];if(lastY!==null&&Math.abs(y-lastY)>4)text+='\n';text+=item.str+(item.hasEOL?'\n':' ');lastY=y;}
    if(text.trim().length<40){const unit=page.getViewport({scale:1}),view=page.getViewport({scale:Math.min(1.5,2600/Math.max(unit.width,unit.height))}),canvas=document.createElement('canvas');canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);await page.render({canvasContext:canvas.getContext('2d'),viewport:view}).promise;text=await readImage(canvas);canvas.width=canvas.height=1;}
    pages.push(text);page.cleanup();
   }
   const aligned=alignedStatementText(geometry);
   const variants=[aligned?parseGCashStatement([],aligned):null,parseGCashStatement(geometry),...statementTextVariants(geometry).map(t=>parseGCashStatement([],t)),parseGCashStatement([],pages.join('\n'))];
   const successful=variants.filter(r=>r&&!r.warning);
   const fingerprint=r=>JSON.stringify(r.rows.map(x=>[x.ref,x.amount,x.time]).sort((a,b)=>a[0].localeCompare(b[0])));
   if(new Set(successful.map(fingerprint)).size>1)return [{rows:[],skipped:0,incomplete:1,warning:'Statement extraction methods disagree. No transactions made available for saving.'}];
   if(successful.length)return [successful[0]];
   // OCR fallback for PDFs whose embedded text is incomplete or reordered. Keep the
   // file on-device, and never permit an unreconciled statement to become claimable.
   const likelyStatement=variants.some(Boolean)||/gcash|transaction.?history|statement/i.test(name)||geometry.flat().some(i=>/balance|credit|debit/i.test(i.str||''));
   if(likelyStatement||variants.every(v=>!v)){
    const ocrPages=[];
    for(let i=1;i<=pdf.numPages;i++){
     const page=await pdf.getPage(i),unit=page.getViewport({scale:1}),view=page.getViewport({scale:Math.min(2.7,2600/Math.max(unit.width,unit.height))}),canvas=document.createElement('canvas');
     canvas.width=Math.ceil(view.width);canvas.height=Math.ceil(view.height);
     try{await page.render({canvasContext:canvas.getContext('2d'),viewport:view}).promise;ocrPages.push(await readImage(canvas));}finally{canvas.width=canvas.height=1;page.cleanup();}
    }
    const ocr=parseGCashStatement([],ocrPages.join('\n'));
    if(ocr&&!ocr.warning)return [ocr];
    if(likelyStatement||ocr)return [variants.find(r=>r?.warning)||ocr||{rows:[],skipped:0,incomplete:1,warning:'Statement columns could not be reconciled. Use the CSV export or official history text instead.'}];
   }
   const fallback=pages.map(t=>parseIncomingHistory(t));
   if(fallback.some(r=>r.rows.length))return fallback;
   return [{rows:[],skipped:0,incomplete:1,warning:'PDF read, but no verified table or incoming payment could be reconstructed. Use CSV or a clearer statement.'}];
  }finally{await pdf.destroy()}
 }
 throw Error('Unsupported file. Use CSV, TXT, PDF or a picture.');
}
function mountHistoryImporter({root,get,rpc,refresh,status}){
 let draft=[],busyImport=false;
 const panel=get('gcRecordPanel');
 const fileInputs=[get('gcHistoryFiles'),get('gcHistoryPhotos')];
 const lockFiles=v=>fileInputs.forEach(el=>el.disabled=v);
 const notice=msg=>{if(root.isConnected)get('gcImportNotice').textContent=msg;};
 const render=()=>{
  if(!root.isConnected)return;
  const el=get('gcImportPreview');
  el.innerHTML=draft.length?'<div class="gc-import-review"><h3>Review extracted incoming payments</h3><p class="muted">Select only incoming payments that belong to this service and have not already been paid out. Historical payments are not automatically selected; saving them makes them available for cash claims.</p><div class="gc-import-scroll">'+draft.map((r,i)=>'<label class="gc-import-row"><input type="checkbox" data-import-index="'+i+'" '+(r.selected?'checked':'')+' '+(r.done?'disabled':'')+'><span><b>'+esc(r.ref)+'</b><small>'+esc(dateLabel(manilaTime(r.time)))+'</small>'+(r.message?'<small>'+esc(r.message)+'</small>':'')+'</span><strong>'+peso(money(r.amount))+'</strong></label>').join('')+'</div><div class="gc-import-footer"><p id="gcSelectedSummary" aria-live="polite"></p><label class="gc-check"><input type="checkbox" id="gcImportConfirm"> I verified that selected payments are incoming, belong to this service, and have not already been paid out.</label><button type="button" class="btn" id="gcImportSave" disabled>Save selected transactions</button><button type="button" class="btn outline small" id="gcCancelImport">Cancel review</button></div></div>':'';
  if(!draft.length)return;
  const save=get('gcImportSave'),confirmBox=get('gcImportConfirm');

  const update=()=>{const selected=draft.filter(r=>r.selected&&!r.done);save.disabled=busyImport||!confirmBox.checked||!selected.length;get('gcSelectedSummary').textContent=selected.length+' selected · '+peso(selected.reduce((n,r)=>n+money(r.amount),0));};
  get('gcCancelImport').onclick=()=>{if(busyImport)return;if(draft.some(r=>r.selected)&&!confirm('Discard this unsaved selection?'))return;draft=[];render();notice('');panel.open=false;};
  update();
  el.querySelectorAll('[data-import-index]').forEach(b=>b.onchange=()=>{draft[+b.dataset.importIndex].selected=b.checked;update()});
  confirmBox.onchange=update;
  save.onclick=async()=>{
   if(busyImport||!confirmBox.checked)return;


   busyImport=true;lockFiles(true);update();el.querySelectorAll('input,button').forEach(b=>b.disabled=true);
   const selected=draft.filter(r=>r.selected&&!r.done);
   const failures=[];let saved=0,total=0;
   try{
    for(const r of selected){
     if(!root.isConnected)break;
     notice('Saving '+(saved+failures.length+1)+' of '+selected.length+' selected payments…');
     try{
      await rpc('gcash_owner_record_bank',{p_ref:r.ref,p_alias:'',p_amount:money(r.amount),p_time:manilaTime(r.time),p_sender:r.sender,p_source:'history',p_test:false});
      saved++;total+=money(r.amount);
     }catch(e){failures.push({...r,selected:true,message:String(e.message||'Unable to save').slice(0,180)});}
    }
   }finally{
    busyImport=false;lockFiles(false);
    if(root.isConnected){
     draft=failures;render();
     if(!failures.length){notice('');panel.open=false;}
     const message=saved+' saved or already recorded · '+peso(total)+(failures.length?' · '+failures.length+' require attention. Only failed records remain in review.':' · Review closed.');
     if(failures.length)notice(message);
     try{await refresh();status(message);}
     catch(e){status(message+' Status refresh failed. Tap Refresh; do not re-save successful payments.');}
     if(saved&&!failures.length&&root.isConnected)get('gcSummary').scrollIntoView({block:'nearest',behavior:'smooth'});
    }
   }
  };
 };
 async function upload(event){
  const files=[...event.target.files||[]];event.target.value='';
  if(!files.length||busyImport)return;
  if(files.length>10||files.some(f=>f.size>15*1024*1024)){notice('Choose up to 10 files, each under 15 MB.');return;}
  busyImport=true;lockFiles(true);draft=[];render();let all=[],skipped=0,incomplete=0,errors=[];
  const readImage=async image=>{
   const reader=receiptReader();
   try{
    const first=await reader.read(image);
    return first.trim()?first:await reader.read(image,'11');
   }finally{reader.stop()}
  };
  try{
   for(let i=0;i<files.length;i++){
    if(!root.isConnected)break;
    notice('V150 · Analyzing '+(i+1)+' of '+files.length+'…');
    try{for(const t of await historyFileText(files[i],readImage)){const r=typeof t==='string'?parseIncomingHistory(t):t;all.push(...r.rows);skipped+=r.skipped;incomplete+=r.incomplete;if(r.warning)errors.push(r.warning);}}
    catch(e){errors.push(files[i].name+': '+String(e.message||'Unable to read').slice(0,130));}
   }
   const r=reconcileHistoryRows(all);if(r.rows.length>100){notice('More than 100 transactions detected. Split the history into smaller files.');return;}
   draft=r.rows.map(x=>({...x,selected:false,done:false}));
   notice('V150 · '+draft.length+' incoming records ready for review · '+peso(draft.reduce((n,r)=>n+money(r.amount),0))+' total credit · '+skipped+' non-incoming or unknown · '+incomplete+' incomplete · '+r.conflicts.length+' conflicting references excluded.'+(errors.length?' '+errors.join(' | '):'')+(!draft.length?' Upload history containing reference, exact amount and date/time.':''));
  }finally{busyImport=false;lockFiles(false);render();}
 }
 get('gcHistoryFiles').onchange=upload;get('gcHistoryPhotos').onchange=upload;
}

export function gcashPage(isOwner,workspace='admin',offline=false){
 return '<section class="panel gcash-panel j410-gcash signature-payment951" id="gcashModule"><div id="gcReceivingAccount" class="gc-receiving-account">Loading receiving account…</div>'+ (isOwner?'<div class="gc-tabs" role="group" aria-label="GCash sections"><button type="button" class="gc-tab" data-gc-tab="verify" aria-pressed="true">'+uiIcon('receiptScan')+'<span>Scan</span></button><button type="button" class="gc-tab" data-gc-tab="status" aria-pressed="false">'+uiIcon('status')+'<span>Status</span></button><button type="button" class="gc-tab" data-gc-tab="history" aria-pressed="false">'+uiIcon('transactions')+'<span>History</span></button><button type="button" class="gc-tab" data-gc-tab="settings" aria-pressed="false">'+uiIcon('settings')+'<span>Settings</span></button></div>':'')+'<div id="gcNotice" role="status" aria-live="polite"></div><div data-gc-panel="verify" class="j311-gc-workspace signature-payment-desk951"><section class="j311-gc-capture validation-counter860"><h2>Scan or upload</h2><div class="gc-actions gc-receipt-actions" role="group" aria-label="Receipt capture"><button type="button" class="btn gc-receipt-icon gc-receipt-primary" data-pick="gcCamera" aria-label="Scan receipt" title="Scan receipt">'+uiIcon('receiptScan')+'<span>Scan</span></button><input type="file" id="gcCamera" accept="image/*" capture="environment" hidden><button type="button" class="btn outline gc-receipt-icon gc-receipt-secondary" data-pick="gcUpload" aria-label="Upload receipt" title="Upload receipt">'+uiIcon('upload')+'<span>Upload</span></button><input type="file" id="gcUpload" accept="image/*,.heic,.heif,.avif" hidden></div><div class="payment-terminal870 gc-capture-feedback1029" data-phase876="ready" data-tone876="ready" role="group" aria-label="Receipt check status"><div class="station-display870"><small>Receipt check</small><strong data-terminal-message876 role="status">Ready for receipt</strong></div><div class="terminal-keypad870"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="terminal-slot870"><span class="station-sweep870"></span></div><div class="station-receipt870"><i></i><i></i><i></i></div></div></section><form id="gcVerify" class="j311-gc-form"><h2 class="j330-verify-heading">Transaction details</h2>'+input('ref','Reference number','maxlength="40" autocapitalize="characters" autocomplete="off"')+input('amount','Amount (₱)','type="number" min="0.01" step="0.01"')+input('time','Receipt date & time (PH)','type="datetime-local" step="1"')+'<details class="gc-receipt-extra" id="gcReceiptDetails"><summary>Receipt details</summary>'+input('recipientName','Recipient name (supporting)','maxlength="100" autocomplete="off"',false)+input('recipientNumber','Destination number','type="tel" inputmode="tel" maxlength="20" autocomplete="off"',false)+'<label class="gc-field">Receipt provider<select name="bank"><option value="">GCash / manual</option><option value="landbank">LandBank InstaPay</option><option value="gotyme">GoTyme InstaPay</option></select></label>'+input('backupRef','Sending bank reference (optional)','maxlength="40"',false)+input('traceId','Trace ID (optional)','maxlength="12"',false)+input('destinationWallet','Destination wallet / provider (required for bank receipts)','maxlength="40"',false)+'<button type="button" class="btn outline" id="gcRetry" hidden>'+uiIcon('refresh')+'<span>Adjust crop</span></button></details><p class="muted gc-required-hint">A receipt alone is not proof of payment.</p>'+'<button type="submit" class="btn">Check receipt</button></form><div id="gcResult" role="status" aria-live="polite"></div><dialog id="gcResultDialog" class="gc-result-dialog" aria-labelledby="gcResultTitle"><div id="gcDialogContent"></div></dialog></div>'+
 (isOwner?'<div data-gc-panel="status" hidden><div class="gc-toolbar"><h3>Transaction status</h3><button type="button" class="btn outline small" id="gcRefresh">'+uiIcon('refresh')+'<span>Refresh</span></button></div><div id="gc410VerifiedTotals" class="j410-verified-totals" role="status"></div><div id="gcReceiptStats"></div><div id="gcSecurityLog"></div><div hidden><div id="gcSummary"></div><div id="gcIncoming"></div><div id="gcReports"></div></div></div><div data-gc-panel="history" hidden><div class="gc-toolbar"><h3>Transaction history</h3><button type="button" class="btn outline small" id="gcExport" hidden>Export old archive</button></div><div class="j410-history-filter"><input id="gc410HistoryQuery" type="search" placeholder="Search receipt reference" aria-label="Search scanned receipts"><select id="gc410HistoryFilter" aria-label="Claim status"><option value="all">All</option><option value="unclaimed">Unclaimed</option><option value="claimed">Claim recorded</option><option value="verified">Verified received</option></select><span id="gc410HistoryCount" role="status"></span></div><div id="gcReceiptLog"></div><details class="gc-owner" id="gcLegacyHistory" hidden><summary>Previous verified payment history</summary><p class="muted">Existing payment records and local archives.</p><div class="gc-history-controls"><input id="gcSearchHistory" aria-label="Search transaction reference" placeholder="Search reference" autocapitalize="characters"><select id="gcHistoryFilter" aria-label="Filter transaction status"><option value="all">All statuses</option><option value="pending">Pending</option><option value="unclaimed">Unclaimed</option><option value="reserved">Processing</option><option value="claimed">Claimed</option></select></div><div id="gcHistory"></div></details></div><div data-gc-panel="settings" hidden><details class="gc-owner" open><summary>Automatic service fees</summary><div class="gc-fee-schedule"><b>Fixed service fee</b><div><span>₱500 and below</span><strong>₱15</strong></div><div><span>₱500.01–₱1,000</span><strong>₱20</strong></div><div><span>₱1,000.01–₱2,000</span><strong>₱40</strong></div><div><span>₱2,000.01–₱3,000</span><strong>₱60</strong></div><small>Above ₱500, ₱20 per started ₱1,000. Calculated on the server.</small></div></details><details class="gc-owner"><summary>Optional integrations · SMS, Gmail, push</summary><div id="gcImportHealth" role="status" aria-live="polite">Loading connection status…</div><button type="button" class="btn outline small" id="gcConnectionRefresh">Refresh connection</button><label class="gc-field">Current integration key<input id="gcConnectionKey" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="100" placeholder="Paste your saved integration key"></label><div class="gc-actions"><button type="button" class="btn outline small" id="gcCheckConnectionKey">Check key</button><button type="button" class="btn outline small" id="gcReconnect">Generate replacement key</button></div><div id="gcNewKey" hidden><p>Copy this new key now. Replace the old key in all iPhone and Gmail automations. It cannot be retrieved again.</p><input id="gcGeneratedKey" type="text" readonly autocomplete="off" aria-label="New integration key"><div class="gc-actions"><button type="button" class="btn outline small" id="gcCopyKey">Copy key</button><button type="button" class="btn outline small" id="gcHideKey">Hide key</button></div></div><p id="gcKeyFeedback" role="status" aria-live="polite"></p><p class="muted">Incoming messages remain pending until confirmed against your receiving account. GCash app Inbox alone cannot forward payments. Never send MPIN or OTP.</p><p><a href="/gcash-setup.html" target="_blank" rel="noopener">Integration setup guide</a></p></details>'+historyImportMarkup()+'</div>':'')+'</section>';
}
export function mountGCash({db,isOwner,userId,workspace='admin',offline=false}){
 const root=document.querySelector('#gcashModule');if(!root||!db)return;
 const get=id=>root.querySelector('#'+id);
 const status=(msg)=>{if(root.isConnected)get('gcNotice').textContent=msg};const terminal876=(phase,result)=>setTerminal876(root,phase,result);
 let rows=[],localRows=[],reports=[],cycleSummary=null,cycleLoading=false,activeTab='verify';
 const receiptDate=v=>v?new Date(v).toLocaleString('en-PH',{timeZone:'Asia/Manila',year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}):'Not available';
 function activateTab(tab){if(!isOwner)return;activeTab=tab;root.querySelectorAll('[data-gc-tab]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.gcTab===tab));});root.querySelectorAll('[data-gc-panel]').forEach(p=>p.hidden=p.dataset.gcPanel!==tab);get('gcNotice').textContent='';if(tab==='status'||tab==='history')refresh().catch(e=>status(e.message));if(tab==='settings'&&!offline)void loadConnection();else clearConnectionKey();}
 if(isOwner){bindReceiptLogFilters(root);root.querySelectorAll('[data-gc-tab]').forEach(b=>b.onclick=()=>activateTab(b.dataset.gcTab));}

 const rpc=async(name,args)=>{if(offline||!navigator.onLine)throw Error('Reconnect for verification. Cash release is blocked.');const {data,error}=await db.rpc(name,args);if(error)throw Error(error.message);return data};
 const busy=async(el,fn)=>{if(el.dataset.busy)return;el.dataset.busy='1';const buttons=[...el.querySelectorAll('button')];if(el.tagName==='BUTTON')buttons.push(el);buttons.forEach(b=>b.disabled=true);try{await fn()}catch(e){status(e.message||'Unable to complete request')}finally{delete el.dataset.busy;buttons.forEach(b=>b.disabled=false)}};
 const formData=f=>Object.fromEntries(new FormData(f));
 const params=f=>({p_ref:f.ref.trim().replace(/[\s-]/g,'').toUpperCase(),p_amount:money(f.amount),p_time:f.time?manilaTime(f.time):null,p_test:false});

 const dialog=get('gcResultDialog'),content=get('gcDialogContent');
 let popupBusy=false;
 dialog.addEventListener('cancel',e=>{if(popupBusy)e.preventDefault()});
 function closeResult(){if(!popupBusy&&dialog.open)dialog.close()}
 function resultError(message){const el=get('gcPopupError');if(el)el.textContent=message}
 function popupAction(fn){return async()=>{if(popupBusy)return;popupBusy=true;const buttons=[...content.querySelectorAll('button')];buttons.forEach(x=>x.disabled=true);try{await fn()}catch(e){resultError(e.message||'Unable to complete action. Try again.')}finally{popupBusy=false;buttons.forEach(x=>x.disabled=false)}}}
 function show(result,p,contact){
  terminal876('result',result);const state=result.status,duplicate=state==='already_claimed',saved=state==='recorded',claimed=state==='recorded_claim',suspicious=state==='suspicious'||state==='conflict';
  const guard=claimUiGuard(result,p,!offline&&navigator.onLine);const evidence=receiptReviewEvidence(result,p,!offline&&navigator.onLine);const evidenceOpen=duplicate?evidence.issues.some(x=>!['duplicate','unconfirmed'].includes(x.code)):evidence.issues.length>0;const reviewMarkup='<details class="aura-payment-evidence"'+(evidenceOpen?' open':'')+'><summary>Verification evidence · '+evidence.issues.length+' '+(evidence.issues.length===1?'check':'checks')+'</summary>'+(evidence.issues.length?evidence.issues.map(x=>'<div class="aura-evidence-row"><strong>'+esc(x.label)+'</strong><small>'+esc(x.detail)+'</small></div>').join(''):'<p>No discrepancy reported in this response. Check the receiving account and existing claim controls.</p>')+'</details>';
  const title=duplicate?'Already Claimed':claimed?'Claimed':saved?(result.verified_payment===true?'Verified received · unclaimed':'Unclaimed · payment not verified'):suspicious?'Suspicious receipt':'Claim in progress';
  const note=duplicate?'Do not release cash again.':claimed?(result.verified_payment===true?'The claim has been recorded against verified funds. This is not a payment authorization.':'Claim recorded manually. Receipt of funds has not been verified by the system.'):saved?(result.verified_payment===true?'Matches a previously verified incoming record.':'New or unclaimed reference. Funds have not been verified. Check the actual payment before releasing cash.'):suspicious?(result.reason||'The same reference has different saved details. Review the original receipt.'):'Another claim is being processed.';
  const presentation=claimPresentation(result);dialog.dataset.tone=presentation.tone;dialog.dataset.lane860=suspicious||duplicate?'hold':result.verified_payment===true?'verified':'pending';dialog.classList.add('j331-result');dialog.dataset.claimOutcome=duplicate?'duplicate':claimed?'claimed':suspicious?'review':saved?'unclaimed':'pending';if(duplicate||claimed)status('');
  content.innerHTML='<div class="gc-outcome1023" '+(presentation.tone==='red'?'style="background:#fce6e4!important;background-color:#fce6e4!important;color:#7b211d!important"':presentation.tone==='yellow'?'style="background:#fff1be!important;background-color:#fff1be!important;color:#614500!important"':presentation.tone==='green'?'style="background:#e4f4e9!important;background-color:#e4f4e9!important;color:#14532d!important"':'')+'><span class="gc-outcome-symbol1024" aria-hidden="true">'+uiIcon(presentation.icon)+'</span><div class="gc-outcome-copy1023"><h2 id="gcResultTitle" tabindex="-1" '+(presentation.tone==='red'?'style="color:#7b211d!important;-webkit-text-fill-color:#7b211d!important"':presentation.tone==='yellow'?'style="color:#614500!important;-webkit-text-fill-color:#614500!important"':presentation.tone==='green'?'style="color:#14532d!important;-webkit-text-fill-color:#14532d!important"':'')+'>'+esc(title)+'</h2><p class="gc-popup-note">'+esc(note)+(result.visual_warning?' Similar image found under another reference. Compare actual payment before recording a claim.':'')+'</p></div><button class="gc-outcome-dismiss1024" type="button" id="gcPopupClose" aria-label="Close result">'+uiIcon('close')+'</button></div><div class="gc-popup-amount"><small>Receipt amount</small>'+peso(result.amount_cents??p.p_amount)+'</div><div class="gc-funds-proof1026" data-funds-verified="'+(result.verified_payment===true?'true':'false')+'">'+uiIcon(result.verified_payment===true?'checkCircle':'status')+'<span>'+(result.verified_payment===true?'Incoming funds verified':'Incoming funds not verified')+'</span></div><div class="j331-receipt-sheet"><div class="j331-sheet-handle" aria-hidden="true"></div><h3>Receipt details</h3><div class="gc-popup-breakdown gc-receipt-meta1027"><div class="j331-ref-row"><span class="gc-meta-icon1027">'+uiIcon('receipts')+'</span><div class="gc-meta-copy1027"><span>Reference number</span><b class="gc-popup-ref">'+esc(result.reference||p.p_ref)+'</b></div><button type="button" class="j331-copy-ref" id="gcCopyReference" aria-label="Copy reference number"><svg class="jhb-icon" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg> Copy</button></div><div><span class="gc-meta-icon1027">'+uiIcon('transactions')+'</span><div class="gc-meta-copy1027"><span>Receipt date &amp; time</span><b>'+esc(receiptDate(result.receipt_at||p.p_time))+'</b></div></div></div>'+reviewMarkup+'<details class="j360-gc-extra"><summary>Transaction history</summary><div class="gc-popup-breakdown"><div><span>First saved</span><b>'+esc(receiptDate(result.first_scan_at))+'</b></div><div><span>Claimed</span><b>'+esc(result.archived?'Previously claimed · date unavailable':receiptDate(result.claim_at))+'</b></div></div></details><div id="gcPopupError" role="alert"></div><div class="gc-popup-actions">'+(saved&&guard.allowed?'<button type="button" class="btn gc-claim-button" id="gcMarkClaimed">'+(guard.verified?'Record claim':'Record manually verified claim')+'</button>':saved?'<p class="gc-popup-note">'+esc(guard.reason)+'</p>':'')+'<button type="button" class="btn outline" id="gcPopupDone">Done</button></div></div>';
  const copy=get('gcCopyReference');copy.onclick=async()=>{try{await navigator.clipboard.writeText(String(result.reference||p.p_ref));copy.textContent='Copied'}catch{resultError('Copy unavailable. Select the reference number manually.')}};
  get('gcPopupClose').onclick=closeResult;get('gcPopupDone').onclick=()=>{closeResult();if(claimed||duplicate){verify.reset();terminal876('ready');receiptFingerprint={p_image_hash:'',p_image_signature:''};}};
  const mark=get('gcMarkClaimed');
  if(mark)mark.onclick=popupAction(async()=>{
   const check=claimUiGuard(result,p,!offline&&navigator.onLine);if(!check.allowed){resultError(check.reason);return;}
   if(!confirm(check.verified?'Record this cash claim once? Confirm the funds and that you are handling the claim.':'The incoming funds were not verified by the system. Check the actual receiving account independently before recording a manually verified claim. Continue only if confirmed.'))return;
   const {p_test,...args}=p;
   const claimResult=await rpc('gcash_check_receipt_v168',{...args,...contact,p_commit:true});
   show(claimResult,p,contact);
   if(isOwner)refresh().catch(()=>{});
  });
  if(!dialog.open)dialog.showModal();
  get('gcResultTitle')?.focus({preventScroll:true});
 }

 let verifySequence=0,scanSequence=0,activeReader=null,lastFile=null,lastOriginal=null,receivingAccount=null,receivingAccountReady=Promise.resolve(),receiptFingerprint={p_image_hash:'',p_image_signature:''};
 const verify=get('gcVerify');
 function validateDestination(){
  const field=verify?.elements?.recipientNumber;if(!field)return 'unknown';
  const state=receivingComparison(field.value,receivingAccount?.receiving_number);
  const wrapper=field.closest('.gc-field');
  if(wrapper){
   wrapper.dataset.destinationState=state;
   let note=wrapper.querySelector('.gc-destination-status');
   if(state==='mismatch'){
    if(!note){note=document.createElement('small');note.className='gc-destination-status';note.setAttribute('role','alert');wrapper.append(note);}
    note.textContent='Wrong destination number — does not match the registered receiving account.';
   }else if(note)note.remove();
  }
  if(state==='mismatch')field.setAttribute('aria-invalid','true');
  else if(field.dataset.ocrManual!=='1')field.removeAttribute('aria-invalid');
  return state;
 }
 const pending=document.createElement('section');pending.className='gc-local-drafts';pending.hidden=true;pending.innerHTML='<h3>Pending device drafts</h3><p class="muted">Only save on a trusted device. These are unverified receipt details, not received money. Recipient names, phone numbers and images are not stored.</p><div data-local-gcash-list aria-live="polite"></div>';verify.after(pending);
 const renderPending=async()=>{try{const drafts=(await listGCashDrafts(userId)).filter(r=>!r.test);if(!root.isConnected)return;pending.hidden=!drafts.length;const host=pending.querySelector('[data-local-gcash-list]');host.innerHTML=drafts.length?drafts.map(r=>'<div class="gc-row"><div><b>'+esc(r.ref)+'</b><small>'+esc(r.time||'No receipt time')+' · Pending verification'+'</small></div><strong>'+peso(r.amountCents)+'</strong><button type="button" class="btn outline small" data-resume-draft="'+esc(r.id)+'">Open</button><button type="button" class="btn outline small" data-remove-draft="'+esc(r.id)+'">Discard</button></div>').join(''):'<p class="muted">No unverified drafts saved.</p>';host.querySelectorAll('[data-resume-draft]').forEach(b=>b.onclick=()=>{const r=drafts.find(d=>d.id===b.dataset.resumeDraft);if(!r)return;terminal876('review');verify.reset();receiptFingerprint={p_image_hash:'',p_image_signature:''};for(const [key,value] of Object.entries({ref:r.ref,amount:(r.amountCents/100).toFixed(2),time:r.time,bank:r.bank}))verify.elements[key].value=value||'';get('gcReceiptDetails').open=Boolean(r.bank);status(offline?'Draft opened. No payment verified.':'Review the original receipt and reenter any recipient details before verification.');});host.querySelectorAll('[data-remove-draft]').forEach(b=>b.onclick=async()=>{if(!confirm('Discard this local draft? No payment or server record will be changed.'))return;await removeGCashDraft(userId,b.dataset.removeDraft);void renderPending()});}catch{status('Device storage unavailable. Keep the original receipt.')}};
 if(offline){terminal876('offline');verify.querySelector('button[type=submit]').textContent='Save unverified draft';get('gcReceivingAccount').textContent='Offline · Payment verification and claims unavailable';root.querySelector('[data-gc-tab="settings"]')?.setAttribute('hidden','');get('gcRefresh')?.setAttribute('disabled','');}
 void renderPending();
 verify.addEventListener('input',e=>{
  if(e.target?.name==='recipientNumber')validateDestination();
  verifySequence++;terminal876('review');get('gcResult').replaceChildren();closeResult();
  if(activeReader){scanSequence++;activeReader.stop();activeReader=null;verify.querySelector('button[type=submit]').disabled=false;status('Review your entries before verification.')}
 });
 verify.onsubmit=e=>{e.preventDefault();if(activeReader)return;busy(verify,async()=>{
  const seq=++verifySequence,f=formData(verify),p=params(f);terminal876('checking');
  if(offline||!navigator.onLine){await saveGCashDraft(userId,f);verify.reset();get('gcReceiptDetails').open=false;terminal876('offline');status('Saved locally · Pending verification. No cash release.');void renderPending();return;}
  const contact={p_contact_name:cleanMaskedRecipient(f.recipientName||''),p_contact_number:(f.recipientNumber||'').trim(),p_bank:f.bank||'',p_backup_ref:(f.backupRef||'').trim().toUpperCase(),p_trace_id:(f.traceId||'').trim(),p_wallet:(f.destinationWallet||'').trim()};
  const {p_test,...args}=p;
   Object.assign(contact,receiptFingerprint);
   let result;try{result=await rpc('gcash_check_receipt_v168',{...args,...contact,p_commit:false});}catch(e){if(!navigator.onLine||/failed to fetch|networkerror|network request|load failed|fetch failed/i.test(e.message)){await saveGCashDraft(userId,f);terminal876('offline');status('Connection interrupted. Receipt details saved locally; verify online before any cash release.');void renderPending();return;}if(seq===verifySequence)terminal876('error');throw e;}
  if(!root.isConnected||seq!==verifySequence)return;if(!navigator.onLine){terminal876('offline');return;}
  show(result,p,contact);
  if(['recorded','recorded_claim','already_claimed'].includes(result.status)){try{await removeGCashDraft(userId,minimalGCashDraft(userId,f).id);void renderPending();}catch{}}
  if(isOwner)refreshReceiptLog().catch(()=>{});
 })};


 root.querySelectorAll('[data-pick]').forEach(button=>button.onclick=()=>{
  if(popupBusy)return;
  if(button.dataset.pick==='gcCamera'&&navigator.mediaDevices?.getUserMedia&&matchMedia('(pointer: fine)').matches){
   void captureReceipt(root,get('gcUpload'),chooseReceipt,status);
  }else get(button.dataset.pick).click();
 });
 // Recognize the blue GCash confirmation layout and ignore its footer and blank space.
 async function receiptCanvases(file,{mobile=false}={}){
  const decodeBudget=mobile?{maxSide:1050,maxPixels:850000}:{maxSide:1400,maxPixels:1200000};
  const originalRaw=await receiptImage(file,decodeBudget),bmp=originalRaw;
  const allocated=new Set();const w=bmp.width,h=bmp.height,probe=document.createElement('canvas');probe.width=60;probe.height=100;const pc=probe.getContext('2d',{willReadFrequently:true});pc.drawImage(bmp,0,0,60,100);const pixels=pc.getImageData(0,0,60,100).data;
  const bounds=gcashCardBounds(pixels,60,100);const layout=h>w*1.1&&Boolean(bounds);
  let photo=null;if(!layout){const p=document.createElement('canvas');p.width=120;p.height=200;const ctx=p.getContext('2d',{willReadFrequently:true});ctx.drawImage(bmp,0,0,120,200);photo=photographedReceiptBounds(ctx.getImageData(0,0,120,200).data,120,200)}
  const frameProbe=document.createElement('canvas'),scale=Math.min(1,500/Math.max(w,h));frameProbe.width=Math.max(1,Math.round(w*scale));frameProbe.height=Math.max(1,Math.round(h*scale));
  const frameCtx=frameProbe.getContext('2d',{willReadFrequently:true});frameCtx.drawImage(originalRaw,0,0,frameProbe.width,frameProbe.height);
  const fullFrame=receiptFrameBounds(frameCtx.getImageData(0,0,frameProbe.width,frameProbe.height).data,frameProbe.width,frameProbe.height);
  frameProbe.width=frameProbe.height=1;
  const cardCrop=fullFrame?cropReceiptCard(originalRaw,fullFrame):photo?cropReceiptCard(originalRaw,photo):null;
  const prepared=prepareReceiptOCRCanvas(cardCrop||originalRaw,{crop:!cardCrop,maxSide:mobile?1350:1750,maxPixels:mobile?950000:1450000,minWidth:mobile?720:820}),adjusted=prepared.canvas;
  if(cardCrop)allocated.add(cardCrop);if(adjusted!==originalRaw)allocated.add(adjusted);
  const cropped=Boolean(cardCrop||prepared.cropped);
  const focusReference=(region,sharp=false)=>{
   const [l,t,r,b]=region,x=Math.floor(w*l),y=Math.floor(h*t),cw=Math.max(1,Math.ceil(w*r)-x),ch=Math.max(1,Math.ceil(h*b)-y);
   const scale=Math.min(mobile?1.35:2,(mobile?900:1300)/cw,(mobile?520:760)/ch),ww=Math.max(1,Math.round(cw*scale)),hh=Math.max(1,Math.round(ch*scale));
   const canvas=document.createElement('canvas');allocated.add(canvas);canvas.width=ww+24;canvas.height=hh+24;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingQuality='high';ctx.drawImage(bmp,x,y,cw,ch,12,12,ww,hh);
   const d=ctx.getImageData(12,12,ww,hh),hist=new Uint32Array(256),cutoff=sharp?.01:.02;
   for(let i=0;i<d.data.length;i+=4){const v=sharp?d.data[i+1]:Math.round(.299*d.data[i]+.587*d.data[i+1]+.114*d.data[i+2]);d.data[i]=d.data[i+1]=d.data[i+2]=v;hist[v]++}
   let lo=0,hi=255,n=0;for(;lo<255;lo++){n+=hist[lo];if(n>=ww*hh*cutoff)break}n=0;for(;hi>0;hi--){n+=hist[hi];if(n>=ww*hh*cutoff)break}
   if(hi-lo>=20)for(let i=0;i<d.data.length;i+=4){const v=Math.max(0,Math.min(255,Math.round((d.data[i]-lo)*255/(hi-lo))));d.data[i]=d.data[i+1]=d.data[i+2]=v}
   if(sharp)sharpenReceiptPixels(d.data,ww,hh);ctx.putImageData(d,12,12);return canvas;
  };
  const referenceRegions=referenceRecoveryRegions(photo,layout?bounds:null);
  const lazy=fn=>{let value;return ()=>value??(value=fn())};
  const canvasFor=(region,boost=true)=>{const [l,t,r,b]=region,x=Math.floor(w*l),y=Math.floor(h*t),cw=Math.max(1,Math.ceil(w*r)-x),ch=Math.max(1,Math.ceil(h*b)-y);const scale=Math.min(mobile?1.2:1.6,(mobile?(boost?1050:720):(boost?1600:900))/Math.max(cw,ch));const canvas=document.createElement('canvas');allocated.add(canvas);canvas.width=Math.max(1,Math.round(cw*scale));canvas.height=Math.max(1,Math.round(ch*scale));const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bmp,x,y,cw,ch,0,0,canvas.width,canvas.height);if(boost){const d=ctx.getImageData(0,0,canvas.width,canvas.height);for(let i=0;i<d.data.length;i+=4){const v=.299*d.data[i]+.587*d.data[i+1]+.114*d.data[i+2];const c=Math.max(0,Math.min(255,(v-128)*1.4+128));d.data[i]=d.data[i+1]=d.data[i+2]=c}ctx.putImageData(d,0,0)}return canvas};
  try{
   if(!layout&&photo){
    const {left,right,top,bottom}=photo,H=bottom-top,W=right-left;
    const region=(l,t,r,b)=>[Math.max(0,left+W*l),Math.max(0,top+H*t),Math.min(1,left+W*r),Math.min(1,top+H*b)];
    const nameCanvas=canvasFor(region(.22,.08,.80,.29),false);
    const d=nameCanvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,nameCanvas.width,nameCanvas.height);
    return {allocated,originalRaw,adjusted,cropped,card:bounds,raw:bmp,focusReference,referenceRegions,photo,first:lazy(()=>canvasFor(region(-.03,-.03,1.03,1.06))),fallback:lazy(()=>canvasFor([0,0,1,1])),refStrip:lazy(()=>canvasFor(region(0,.72,.65,1.05))),timeStrip:lazy(()=>canvasFor(region(-.02,.57,1.04,1.10))),header:lazy(()=>canvasFor(region(.12,.08,.88,.44))),dots:receiptDotGroups(d.data,nameCanvas.width,nameCanvas.height)};
   }
   if(!layout){const full=lazy(()=>canvasFor([0,0,1,1]));return {allocated,originalRaw,adjusted,cropped,card:bounds,raw:bmp,focusReference,referenceRegions,photo,first:full,fallback:full,timeStrip:lazy(()=>canvasFor([.02,.28,.98,.98])),dots:[]}}
   const {top,bottom,left,right}=bounds,H=bottom-top;
   const region=(l,t,r,b)=>[l,Math.max(0,top+H*t),r,Math.min(1,top+H*b)];
   const nameCanvas=canvasFor(region(.19,.045,.81,.155),false);
   const d=nameCanvas.getContext('2d',{willReadFrequently:true}).getImageData(0,0,nameCanvas.width,nameCanvas.height);
   const dots=receiptDotGroups(d.data,nameCanvas.width,nameCanvas.height);
   return {allocated,originalRaw,adjusted,cropped,card:bounds,raw:bmp,focusReference,referenceRegions,photo,first:lazy(()=>canvasFor(region(left,.025,right,.87))),fallback:lazy(()=>canvasFor(region(left,0,right,1))),refStrip:lazy(()=>canvasFor(region(.055,.51,.60,.72))),timeStrip:lazy(()=>canvasFor(region(.05,.43,.96,.89))),header:lazy(()=>canvasFor(region(.15,.035,.85,.24))),dots};
  }catch(e){originalRaw.width=originalRaw.height=1;bmp.width=bmp.height=1;for(const canvas of allocated)canvas.width=canvas.height=1;throw e}
 }
 for(const id of ['gcCamera','gcUpload'])get(id).onchange=event=>{
  const file=event.target.files?.[0];event.target.value='';
  if(file)void chooseReceipt(file);
 };
 get('gcRetry').onclick=()=>{if(lastOriginal||lastFile)void openCropEditor(lastOriginal||lastFile)};
 let editSequence=0,closeCropEditor=null;
 function chooseReceipt(file){
  if(!root.isConnected||popupBusy)return;
  editSequence++;closeCropEditor?.();return scan(file,file);
 }
 async function openCropEditor(file){
  if(!root.isConnected)return;
  const seq=++editSequence;
  closeCropEditor?.();
  let source;
  try{source=await receiptImage(file,{maxSide:1800,maxPixels:2200000});}catch{if(seq===editSequence&&root.isConnected)void scan(file,file);return;}
  if(seq!==editSequence||!root.isConnected){source.width=source.height=1;return;}
  const dialog=document.createElement('dialog');dialog.className='gc-manual-editor';
  dialog.setAttribute('aria-label','Adjust receipt');
  dialog.style.cssText='width:min(94vw,540px);max-height:90dvh;overflow:auto;padding:16px;border:0;border-radius:18px;background:Canvas;color:CanvasText;box-sizing:border-box';
  dialog.innerHTML='<h2 class="j27-editor-heading">Crop receipt</h2><div class="j27-crop-stage"><canvas tabindex="0" aria-label="Drag crop corners or edges; arrow keys move selection" style="display:block;max-width:100%;max-height:54dvh;width:auto;height:auto;touch-action:none;cursor:move"></canvas></div><div class="j27-crop-tools"><button type="button" data-auto class="btn outline">Auto crop</button><button type="button" data-turn="-90" class="btn outline" aria-label="Rotate left">↶</button><button type="button" data-turn="90" class="btn outline" aria-label="Rotate right">↷</button><button type="button" data-reset class="btn outline">Reset</button></div><div class="j27-crop-actions"><button type="button" data-cancel class="btn outline">Cancel</button><button type="button" data-original class="btn outline">Use original</button><button type="button" data-apply class="btn">Apply &amp; read</button></div>';
  const preview=dialog.querySelector('canvas'),work=document.createElement('canvas'),previewBase=document.createElement('canvas');let turn=0,closed=false,box=[0,0,1,1],drag=null,lastPreviewTurn=null,paintFrame=0;
  const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
  function geometry(){const a=turn*Math.PI/180,w=source.width,h=source.height;return {a,w:Math.round(Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a))),h:Math.round(Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a)))};}
  function crop(w,h){return [Math.round(w*box[0]),Math.round(h*box[1]),Math.max(1,Math.round(w*box[2])-Math.round(w*box[0])),Math.max(1,Math.round(h*box[3])-Math.round(h*box[1]))];}
  function draw(target,scale){const g=geometry();target.width=Math.max(1,Math.round(g.w*scale));target.height=Math.max(1,Math.round(g.h*scale));const p=target.getContext('2d');p.fillStyle='#fff';p.fillRect(0,0,target.width,target.height);p.translate(target.width/2,target.height/2);p.rotate(g.a);p.drawImage(source,-source.width*scale/2,-source.height*scale/2,source.width*scale,source.height*scale);p.setTransform(1,0,0,1,0,0);}
  function render(){if(closed)return;const g=geometry();if(lastPreviewTurn!==turn){draw(previewBase,Math.min(1,1000/Math.max(g.w,g.h)));preview.width=previewBase.width;preview.height=previewBase.height;lastPreviewTurn=turn;}const p=preview.getContext('2d');p.drawImage(previewBase,0,0);const [x,y,w,h]=crop(preview.width,preview.height);p.fillStyle='rgba(0,0,0,.55)';p.fillRect(0,0,preview.width,y);p.fillRect(0,y,x,h);p.fillRect(x+w,y,preview.width-x-w,h);p.fillRect(0,y+h,preview.width,preview.height-y-h);p.strokeStyle='#176b53';p.lineWidth=3;p.strokeRect(x,y,w,h);const size=Math.max(7,preview.width*.016);p.fillStyle='#fff';for(const [a,b] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h],[x+w/2,y],[x+w/2,y+h],[x,y+h/2],[x+w,y+h/2]]){p.beginPath();p.arc(a,b,size,0,Math.PI*2);p.fill();p.stroke();}}
  let cropRevision=0,previewReader=null;
  async function autoCrop(){
   previewReader?.stop();const rev=++cropRevision,g=geometry();draw(work,Math.min(1,500/Math.max(g.w,g.h)));const p=work.getContext('2d'),w=work.width,h=work.height,data=p.getImageData(0,0,w,h).data,frame=receiptFrameBounds(data,w,h);
   // A complete blue frame preserves the header and footer; a light panel alone may be glare.
   box=receiptEditorCrop(frame);render();
   if(frame){dialog.querySelector('[data-auto]').textContent='Auto crop';return;}
   const probe=document.createElement('canvas');draw(probe,Math.min(1,1800/Math.max(g.w,g.h)));const detector=boundedReceiptReader(receiptReader(),{maxPasses:1,timeoutMs:10000}),button=dialog.querySelector('[data-auto]');previewReader=detector;button.textContent='Finding details…';
   try{const result=await detector.read(probe,'11',{layout:true});if(closed||rev!==cropRevision||seq!==editSequence)return;
    const lines=(result.blocks||[]).flatMap(b=>(b.paragraphs||[]).flatMap(p=>p.lines||[]));
    const fields=receiptScanFields(result.text||lines.map(l=>l.text).join('\n'));
    box=receiptEditorCrop(null,{lines,width:probe.width,height:probe.height,fields});render();
   }catch{}finally{detector.stop();if(previewReader===detector)previewReader=null;probe.width=probe.height=1;if(!closed&&rev===cropRevision)button.textContent='Auto crop';}
  }
  function point(e){const r=preview.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];}
  preview.onpointerdown=e=>{if(drag)return;previewReader?.stop();cropRevision++;dialog.querySelector('[data-auto]').textContent='Auto crop';const [x,y]=point(e),[l,t,r,b]=box,rect=preview.getBoundingClientRect(),dx=24/rect.width,dy=24/rect.height;let hx=Math.abs(x-l)<dx?-1:Math.abs(x-r)<dx?1:0,hy=Math.abs(y-t)<dy?-1:Math.abs(y-b)<dy?1:0;if(x<l-dx||x>r+dx||y<t-dy||y>b+dy)return;drag={id:e.pointerId,x,y,box:[...box],hx,hy};preview.setPointerCapture(e.pointerId);e.preventDefault();};
  preview.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;const [x,y]=point(e),dx=x-drag.x,dy=y-drag.y,[l,t,r,b]=drag.box;box=[l,t,r,b];if(drag.hx<0)box[0]=clamp(l+dx,0,r-.08);if(drag.hx>0)box[2]=clamp(r+dx,l+.08,1);if(drag.hy<0)box[1]=clamp(t+dy,0,b-.08);if(drag.hy>0)box[3]=clamp(b+dy,t+.08,1);if(!drag.hx&&!drag.hy){const a=clamp(dx,-l,1-r),z=clamp(dy,-t,1-b);box=[l+a,t+z,r+a,b+z];}if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;render()});};
  preview.onpointerup=preview.onpointercancel=preview.onlostpointercapture=()=>{drag=null};
  preview.onkeydown=e=>{const d={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[e.key];if(!d)return;e.preventDefault();const [l,t,r,b]=box,a=clamp(d[0],-l,1-r),z=clamp(d[1],-t,1-b);box=[l+a,t+z,r+a,b+z];render();};
  function close(){if(closed)return;closed=true;if(closeCropEditor===close)closeCropEditor=null;previewReader?.stop();if(paintFrame)cancelAnimationFrame(paintFrame);dialog.close();dialog.remove();source.width=source.height=work.width=work.height=preview.width=preview.height=previewBase.width=previewBase.height=1;}
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.querySelector('[data-cancel]').onclick=close;
  dialog.querySelector('[data-original]').onclick=()=>{close();if(root.isConnected)void scan(file,file)};
  dialog.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>{turn=(turn+Number(b.dataset.turn))%360;box=[0,0,1,1];autoCrop()});
  dialog.querySelector('[data-reset]').onclick=()=>{previewReader?.stop();cropRevision++;dialog.querySelector('[data-auto]').textContent='Auto crop';turn=0;box=[0,0,1,1];render()};
  dialog.querySelector('[data-auto]').onclick=autoCrop;
  dialog.querySelector('[data-apply]').onclick=()=>{cropRevision++;previewReader?.stop();dialog.querySelectorAll('button,input').forEach(x=>x.disabled=true);try{const g=geometry();draw(work,Math.min(1,3200/Math.max(g.w,g.h)));const [x,y,w,h]=crop(work.width,work.height),out=document.createElement('canvas');out.width=w;out.height=h;out.getContext('2d').drawImage(work,x,y,w,h,0,0,w,h);out.toBlob(blob=>{out.width=out.height=1;close();if(root.isConnected&&seq===editSequence)void scan(blob||file,file)},'image/png');}catch{close();if(root.isConnected)void scan(file,file)}};
  closeCropEditor=close;root.append(dialog);dialog.showModal();render();requestAnimationFrame(()=>{if(!closed)void autoCrop().catch(()=>{if(!closed){box=[0,0,1,1];render()}})});
 }
 async function scan(file,original=file){
  await receivingAccountReady;
  terminal876('reading');activeReader?.stop();
  lastFile=file;lastOriginal=original;receiptFingerprint={p_image_hash:'',p_image_signature:''};
  get('gcRetry').hidden=true;
  const seq=++scanSequence,current=()=>root.isConnected&&seq===scanSequence;verifySequence++;delete verify.dataset.j360Reading;
  const fields=['ref','amount','time','recipientName','recipientNumber','bank','backupRef','traceId','destinationWallet'],submit=verify.querySelector('button[type=submit]');
  for(const k of fields)verify.elements[k].oninput=()=>{const el=verify.elements[k];el.dataset.ocrManual='1';delete el.dataset.ocrFilled;el.removeAttribute('aria-invalid')};
  for(const key of fields){verify.elements[key].value='';verify.elements[key].removeAttribute('data-ocr-filled');verify.elements[key].removeAttribute('data-ocr-manual');verify.elements[key].removeAttribute('aria-invalid')}
  verify.elements.time.required=true;
  get('gcResult').replaceChildren();closeResult();get('gcReceiptDetails').open=false;
  const mobileReceipt=matchMedia('(pointer: coarse)').matches||Number(navigator.deviceMemory||8)<=4;const reader=boundedReceiptReader(receiptReader(),{maxPasses:mobileReceipt?4:7,timeoutMs:mobileReceipt?18000:24000});activeReader=reader;submit.disabled=true;let images,originalChecked=false,scanComplete=false,partialReadings=[];const watch=new MutationObserver(()=>{if(!root.isConnected){reader.stop();watch.disconnect()}});watch.observe(document.body,{childList:true,subtree:true});
  try{
   status('Preparing receipt…');
   checkReceiptSize(file);images=await receiptCanvases(file,{mobile:mobileReceipt});
   if(!current())return;
   try{if(globalThis.crypto?.subtle&&images?.raw){const thumb=document.createElement('canvas');thumb.width=9;thumb.height=8;const ctx=thumb.getContext('2d',{willReadFrequently:true});ctx.drawImage(images.raw,0,0,9,8);const normalized=await new Promise(resolve=>images.raw.toBlob(resolve,'image/jpeg',0.82));if(normalized){const hash=await crypto.subtle.digest('SHA-256',await normalized.arrayBuffer());if(!current())return;receiptFingerprint={p_image_hash:Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join(''),p_image_signature:receiptVisualSignature(ctx.getImageData(0,0,9,8).data)};}thumb.width=thumb.height=1;}}catch{}
   const readings=partialReadings,rawReadings=[];let prefixReview=false,ocrBlocks=[];
   const publish=()=>{if(!current())return;const merged=mergeReceiptReadings(readings,fields);applyReceiptSuggestions(verify,merged,fields,{final:true});const n=['ref','amount','time'].filter(k=>Boolean(merged[k])).length;verify.dataset.j360Reading='true';status('Reading receipt · '+n+'/3 fields');};
   const collect=async(image,mode,keys,layout=false)=>{
    const result=await reader.read(image,mode,{layout});const raw=typeof result==='string'?result:result.text;if(layout)ocrBlocks=result.blocks||[];rawReadings.push(raw);
    const hint=mergeReceiptReadings(readings,['bank']).bank;
    const found=receiptScanFields(raw,images.dots||[],hint);
    readings.push(keys?{...(found.bank?{bank:found.bank}:{}),...Object.fromEntries(keys.map(key=>[key,found[key]]))}:found);publish();return found;
   };
   // Read the automatically straightened and zoomed image first. For cropped documents, reconcile with the uncropped original before automatic verification.
   status('Reading receipt…');
   try{await collect(images.raw,'6',undefined,true)}catch(error){if(!current())throw error}
   if(!current())return;
   let initial=mergeReceiptReadings(readings,fields);originalChecked=original===file&&(Boolean(initial.ref&&initial.amount&&initial.time)||!images.cropped);if((!initial.ref||!initial.amount||!initial.time)&&images.adjusted!==images.raw&&reader.canRead()){try{await collect(images.adjusted,'11',undefined,true)}catch{}initial=mergeReceiptReadings(readings,fields);}else if(images.raw!==images.adjusted)ocrBlocks=[];
   const detailFirst=rawReadings.some(t=>/\btransaction\s+details\b/i.test(t));
   const upperBankRef=detailFirst&&rawReadings.some(t=>/\b(?:Insta\s*Pay|transaction\s+reference\s+number)\b/i.test(t));
   if(upperBankRef&&!initial.ref&&reader.canRead()&&reader.passes()<3){const crop=images.focusReference([.08,.19,.93,.53],true);try{await collect(crop,'6',['ref'])}catch{}finally{crop.width=crop.height=1;images.allocated.delete(crop)}initial=mergeReceiptReadings(readings,fields);}
   // First use OCR's actual line coordinates; fixed crop regions are fallback only.
   // Prioritize the reference and date row in photographed GCash cards, including cards with advertising below it.

   const needed=['ref','amount','time'].filter(k=>!initial[k]||(k==='ref'&&!initial.bank&&initial.ref.length<13));
   for(const plan of labelRegions(ocrBlocks,images.adjusted.width,images.adjusted.height,needed)){
    if(!current())return;if(!reader.canRead()||reader.passes()>=3)break;if(initial[plan.field]&&!(plan.field==='ref'&&!initial.bank&&initial.ref.length<13))continue;
    const crop=labelCrop(images.adjusted,plan.region);try{await collect(crop,plan.mode,[plan.field]);}catch{}finally{crop.width=crop.height=1}initial=mergeReceiptReadings(readings,fields);
   }ocrBlocks=[];
   if(!initial.ref&&!upperBankRef&&reader.canRead()&&reader.passes()<3){const crop=images.focusReference(images.photo?expressFieldRegions(images.photo,'ref')[0]:[.18,.48,.86,.74],true);try{await collect(crop,'6',['ref','time'])}catch{}finally{crop.width=crop.height=1;images.allocated.delete(crop)}initial=mergeReceiptReadings(readings,fields);}
   // Spend early retries on enlarged reference/amount/date areas before broad fallbacks.
   for(const plan of receiptRecoveryPlan(['ref','amount','time'].filter(k=>!initial[k]),{detail:detailFirst,photo:images.photo,card:images.card})){
    if(!current())return;if(!reader.canRead()||reader.passes()>=3||plan.keys.every(k=>initial[k]))continue;
    const crop=images.focusReference(plan.region,true);try{await collect(crop,plan.mode,plan.keys)}catch{}finally{crop.width=crop.height=1;images.allocated.delete(crop)}initial=mergeReceiptReadings(readings,fields);
   }
   if(!originalChecked&&images.adjusted!==images.raw&&reader.canRead())try{const full=await collect(images.raw,'11');originalChecked=original===file&&(!images.cropped||Boolean(full.ref&&full.amount&&full.time))}catch{}
   if(!current())return;
   initial=mergeReceiptReadings(readings,fields);
   if((!initial.ref||!initial.amount||!initial.time)&&reader.remaining()>3500&&reader.passes()<6){const compact=await new Promise(resolve=>images.raw.toBlob(resolve,'image/jpeg',0.86));const raw=compact?await automaticReceiptOCR(compact,{timeoutMs:Math.min(6500,Math.floor(reader.remaining()/2))}):'';if(!current())return;if(raw){rawReadings.push(raw);readings.push(receiptScanFields(raw,images.dots||[],initial.bank));initial=mergeReceiptReadings(readings,fields)}}
   if(original!==file&&reader.canRead()&&reader.remaining()>2500){let fullOriginal;try{fullOriginal=await receiptImage(original,{maxSide:1200,maxPixels:900000});const full=await collect(fullOriginal,'6');originalChecked=Boolean(full.ref&&full.amount&&full.time);initial=mergeReceiptReadings(readings,fields);}catch{}finally{if(fullOriginal)fullOriginal.width=fullOriginal.height=1;}}
   const detailLayout=rawReadings.some(t=>/\btransaction\s+details\b/i.test(t));
   // Recover the missing field first, rather than exhausting the budget on whole-image retries.
   for(const plan of prioritizeReceiptRecovery(initial,detailLayout,{ref:images.refStrip,time:images.timeStrip,main:images.first,broad:images.fallback})){
    if(!current())return;if(!reader.canRead()||['ref','amount','time'].every(k=>initial[k]))break;
    try{await collect(plan.region(),plan.mode,plan.keys)}catch{}initial=mergeReceiptReadings(readings,fields);
   }
   if(reader.canRead()&&detailLayout&&(!initial.ref||!initial.amount||!initial.time)){
    for(const [region,keys] of [[[.10,.45,.93,.74],['ref','amount','time']],[[.10,.63,.93,.74],['ref']],[[.10,.46,.93,.56],['amount']]]){
     if(!current())return;if(!reader.canRead())break;const crop=images.focusReference(region,true);
     try{await collect(crop,'6',keys);initial=mergeReceiptReadings(readings,fields);}catch{}finally{crop.width=crop.height=1;images.allocated.delete(crop);}
     if(initial.ref&&initial.amount&&initial.time)break;
    }
   }
   if(reader.canRead()&&(!initial.ref||!initial.amount||!initial.time)){
    status('Checking receipt reference, amount and date…');
    await collect(images.first(),'6').catch(error=>{if(!readings.length)throw error});
   }
   if(!current())return;
   let second=mergeReceiptReadings(readings,fields);
   if(reader.canRead()&&reader.remaining()>2000&&(!second.ref||!second.amount||!second.time)){const corrected=receiptLightingCanvas(images.raw);if(corrected){try{await collect(corrected,'11');second=mergeReceiptReadings(readings,fields)}catch{}finally{corrected.width=corrected.height=1}}}
   if(reader.canRead()&&(!second.ref||!second.amount))await collect(images.fallback(),'11').catch(error=>{if(!readings.length)throw error});
   if(!current())return;
   const f=mergeReceiptReadings(readings,fields),times=readings.map(reading=>reading.time);
   for(const [region,keys] of [[images.refStrip,['ref']],[images.header,['recipientName','recipientNumber']]]){
    if(reader.canRead()&&region&&keys.some(key=>['ref','amount','time'].includes(key)&&!f[key])){
     await collect(region(),'6',keys).catch(()=>{});
     if(!current())return;
    }
   }
   Object.assign(f,mergeReceiptReadings(readings,fields));
   // For blurred Express Send photos, read the two required fields separately
   // before the wider recovery passes. The targeted result is still unverified.
   let focusedRef='',focusedAmount='';
   if(reader.canRead()&&!f.bank&&(!f.ref||!f.amount)){
    status('Reading reference and transfer amount separately…');
    for(const field of ['ref','amount']){
     if(f[field])continue;
     const candidates=new Set();
     for(const region of expressFieldRegions(images.photo,field)){
      if(!current())return;if(!reader.canRead())break;
      const crop=images.focusReference(region,true);
      try{const raw=await reader.read(crop,'7');rawReadings.push(raw);
       for(const value of field==='ref'?focusedGCashReferences(raw):focusedExpressAmounts(raw))candidates.add(value);
      }catch{}finally{crop.width=crop.height=1;images.allocated.delete(crop)}
      if(candidates.size)break;
     }
     if(field==='ref')focusedRef=reconcileFocusedReference([...candidates],readings.filter(x=>!x.bank).map(x=>x.ref));
     else{const values=new Set([...candidates,...readings.map(x=>x.amount).filter(Boolean)]);if(values.size===1&&candidates.size===1)focusedAmount=[...values][0];}
     if(field==='ref'&&focusedRef)f.ref=focusedRef;
     if(field==='amount'&&focusedAmount)f.amount=focusedAmount;
    }
   }
   if(reader.canRead()&&!f.ref&&f.bank!=='landbank'){
    status('Checking fine reference text…');
    const tightRefs=new Set();
    for(const region of precisionReferenceRegions(f.bank)){
     if(!current())return;if(!reader.canRead())break;const crop=images.focusReference(region);
     try{const raw=await reader.read(crop,'6');rawReadings.push(raw);if(!f.bank)for(const ref of focusedGCashReferences(raw))tightRefs.add(ref);else{const parsed=receiptScanFields(raw,[],f.bank);if(parsed.ref)readings.push({bank:f.bank,ref:parsed.ref});}}catch{}finally{crop.width=crop.height=1;images.allocated.delete(crop)}
     if(f.bank==='gotyme'&&recoverGoTymeReference(rawReadings,f.bank))break;
     if(!f.bank&&tightRefs.size===1)break;
    }
    const merged=mergeReceiptReadings(readings,fields);Object.assign(f,merged);
    if(!f.bank&&tightRefs.size===1){const ref=[...tightRefs][0];const prior=readings.map(x=>x.ref).filter(Boolean);if(prior.every(x=>x===ref||x.length<13&&ref.startsWith(x))){readings.push({ref});f.ref=ref;}}
    if(f.bank==='gotyme'&&!f.ref){const candidate=recoverGoTymeReference(rawReadings,f.bank);if(candidate){readings.push({bank:f.bank,ref:candidate});f.ref=candidate;prefixReview=true;}}
   }
   if(reader.canRead()&&(!f.ref||!f.amount||!f.time)){
    status('Reading fine text…');
    const candidates=new Set(readings.filter(x=>!x.bank).map(x=>x.ref).filter(Boolean));
    for(const region of images.referenceRegions){
     if(!current())return;if(!reader.canRead())break;
     const crop=images.focusReference(region);
     try{
      for(const mode of ['6','11']){
       if(!current())return;if(!reader.canRead())break;
       try{const raw=await reader.read(crop,mode);rawReadings.push(raw);const hint=mergeReceiptReadings(readings,['bank']).bank;const parsed=receiptScanFields(raw,images.dots||[],hint);readings.push(parsed);
        if(!parsed.bank)for(const ref of focusedGCashReferences(raw))candidates.add(ref);
        if(parsed.time)times.push(parsed.time);
       }catch{}
       const merged=mergeReceiptReadings(readings,fields);if((merged.ref||!merged.bank&&candidates.size===1)&&merged.amount&&mergeReceiptTimestamp(times))break;
      }
     }finally{crop.width=crop.height=1;images.allocated.delete(crop)}
     const merged=mergeReceiptReadings(readings,fields);if((merged.ref||!merged.bank&&candidates.size===1)&&merged.amount&&mergeReceiptTimestamp(times))break;
    }
    Object.assign(f,mergeReceiptReadings(readings,fields));
    // A conflicting value is deliberately not selected; never substitute a GCash
    // numeric fragment for a bank-provider reference.
    if(!f.bank){if(f.ref)candidates.add(f.ref);f.ref=candidates.size===1?[...candidates][0]:'';}
   }
   if(f.bank==='gotyme'){const candidate=recoverGoTymeReference(rawReadings,f.bank);if(candidate&&!f.ref){const exact=new Set(readings.filter(x=>x.bank==='gotyme').map(x=>x.ref).filter(Boolean));if(exact.size===0||exact.size===1&&exact.has(candidate)){f.ref=candidate;prefixReview=true;}}else if(candidate&&f.ref!==candidate){f.ref='';prefixReview=false;}}
   // Wider passes can expose conflicts. Reconcile targeted readings again,
   // so an incomplete reference does not erase a compatible full reading.
   if(!f.bank&&focusedRef)f.ref=reconcileFocusedReference([focusedRef],readings.filter(x=>!x.bank).map(x=>x.ref));
   if(!f.bank){const exact=reconcileLabeledReference(readings.map(x=>x.ref),rawReadings);if(exact)f.ref=exact;}
   if(!f.bank&&focusedAmount){const values=new Set([focusedAmount,...readings.map(x=>x.amount).filter(Boolean)]);f.amount=values.size===1?focusedAmount:'';}
   if(reader.canRead()&&!mergeReceiptTimestamp(times)){
    // Sparse text and single-line OCR on the enlarged timestamp band; no guessed dates.
    if(images.timeStrip)for(const mode of ['11','7']){
     if(!current())return;
     try{const raw=await reader.read(images.timeStrip(),mode);times.push(receiptTimestamp(raw,{seconds:Boolean(f.bank)}));}catch{}
     if(mergeReceiptTimestamp(times))break;
    }
   }
   if(!current())return;
   if(rawReadings.some(t=>gcashTransactionDetails(t)?.direction==='outgoing')){f.amount='';}
   f.time=mergeReceiptTimestamp([...times,...readings.map(x=>x.time)]);
   verify.elements.time.required=true;
   if(!f.bank&&f.recipientName&&f.recipientNumber){
    const corrected=normalizeRegisteredMask(f.recipientName,f.recipientNumber,receivingAccount);
    if(corrected!==f.recipientName)f.recipientName=corrected;
   }
   applyReceiptSuggestions(verify,f,fields,{final:true});
   const destinationState=validateDestination();
   if(destinationState==='mismatch')status('Destination number does not match the registered receiving account. Correct it before checking this receipt.');
   
   // Keep optional details compact after scanning; staff can expand whenever needed.
   get('gcReceiptDetails').open=Boolean(f.bank);
   for(const k of ['ref','amount','time']){const el=verify.elements[k];if(!el.value)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');}
   const missing=['ref','amount','time'].filter(k=>!verify.elements[k].value).map(k=>k==='ref'?'reference number':k==='time'?'receipt date/time':'amount');
   const unfamiliarBank=!f.bank&&(/^[A-Z]/i.test(f.ref||'')||rawReadings.some(t=>Boolean(photographedBankTransfer(t))));
   scanComplete=!missing.length&&!prefixReview&&!unfamiliarBank;terminal876('review');
   status(missing.length?'Check '+missing.join(', ')+'. Recognized details retained.':unfamiliarBank?'Bank transfer details read. Check the original reference and receiving-account history before verification.':prefixReview?'GoTyme reference suggested from repeated OCR. Compare the ITO prefix with the original before verification.':!verify.elements.time.value?'Reference and amount ready. Date/time unreadable or conflicting; check the receipt and enter it.':offline?'Reference, amount and date/time ready. Save an unverified draft.':'Receipt details ready. Checking duplicate claim…');
  }catch(error){if(current()){terminal876('error');const partial=mergeReceiptReadings(partialReadings,fields);applyReceiptSuggestions(verify,partial,fields,{final:true});const retained=['ref','amount','time'].filter(k=>partial[k]).length;status((error.message||'Unable to read image.')+(retained?' · '+retained+'/3 recognized fields retained.':'')+' Retry or enter missing details.')}}
  finally{watch.disconnect();reader.stop();if(images){images.originalRaw.width=images.originalRaw.height=1;images.raw.width=images.raw.height=1;for(const canvas of images.allocated)canvas.width=canvas.height=1}if(current()){delete verify.dataset.j360Reading;activeReader=null;submit.disabled=Boolean(verify.dataset.busy);get('gcRetry').hidden=false;if(originalChecked&&scanComplete&&verify.checkValidity()&&verify.elements.ref.value&&verify.elements.amount.value&&verify.elements.time.value&&!fields.some(k=>verify.elements[k].dataset.ocrManual==='1')&&verify.elements.ref.dataset.ocrFilled==='1'&&!offline&&navigator.onLine)verify.requestSubmit();else{markRequiredFields(verify);if(!originalChecked&&verify.checkValidity())status('Confirm the details against the original before checking.');}}}
 }

 function renderStatus(){
  if(!root.isConnected||!isOwner)return;
  const test=false,selected=rows.filter(r=>r.is_test===false),n=cycleSummary?.actual;
  const summary=get('gcSummary');
  if(n){const tiles=gcashStatusTiles(n);
   summary.innerHTML='<p class="muted gc-cycle-label">'+esc(gcashCycleLabel(n))+'</p><div class="gc-metrics gc-status-metrics">'+tiles.map(([label,value,kind])=>'<div class="gc-metric" data-kind="'+kind+'"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>').join('')+'</div><p class="muted">'+'Actual incoming payments'+' · Five-day cycle</p>'+(Number(n.carried_count)>0?'<p class="gc-cycle-carry">Older unpaid / reserved claims: '+esc(n.carried_count)+' · '+peso(n.carried_amount)+'. These remain protected and payable only after verification.</p>':'');
  }else summary.textContent=cycleLoading?'Loading five-day totals…':'Five-day totals unavailable. Refresh when online.';
  const container=get('gcIncoming'),pending=selected.filter(r=>gcashStatus(r)==='pending'||gcashStatus(r)==='reserved'),unclaimed=selected.filter(r=>gcashStatus(r)==='unclaimed');
  container.innerHTML='<h3>Needs attention</h3>'+(pending.length?pending.map(r=>'<div class="gc-row"><div><b>'+esc(r.reference)+'</b><small>'+esc(statusLabels[gcashStatus(r)])+' · '+esc(r.source)+'</small></div><strong>'+peso(r.amount_cents)+'</strong>'+(!r.verified?'<button class="btn light" data-confirm-ref="'+esc(r.reference)+'" data-confirm-amt="'+esc(r.amount_cents)+'">Upload history</button>':'')+'</div>').join(''):'<p class="muted">No pending confirmations or reserved claims.</p>')+'<div class="gc-toolbar gc-outstanding-head"><h3>Verified · awaiting claim</h3><span class="muted">'+unclaimed.length+' recent records</span></div>'+(unclaimed.length?'<div class="gc-outstanding-list">'+unclaimed.map(r=>'<div class="gc-row"><div><b>'+esc(r.reference)+'</b><small>'+esc(dateLabel(r.occurred_at))+' · '+(n&&Date.parse(r.occurred_at)<Date.parse(n.cycle_start)?'Previous cycle':'Current cycle')+'</small></div><strong>'+peso(r.amount_cents)+'</strong></div>').join('')+'</div>':'<p class="muted">No verified unclaimed payments in the recent records.</p>');
  const reportContainer=get('gcReports'),openReports=reports.filter(r=>Boolean(r.is_test)===test&&!r.reviewed_at);
  const reasons={recipient_mismatch:'Recipient mismatch',amount_mismatch:'Amount mismatch',not_confirmed:'Payment not confirmed',other:'Staff reported concern'};
  reportContainer.innerHTML='<h3>Suspected fraud · '+openReports.length+'</h3>'+(openReports.length?openReports.map(r=>'<div class="gc-row"><div><b>'+esc(r.reference)+'</b><small>'+esc(reasons[r.reason]||'Review')+' · '+esc(dateLabel(r.reported_at))+'</small></div><strong>'+peso(r.amount_cents)+'</strong><button type="button" class="btn light" data-review-report="'+esc(r.id)+'">Mark reviewed</button></div>').join(''):'<p class="muted">No unresolved reports.</p>');
  reportContainer.querySelectorAll('[data-review-report]').forEach(b=>b.onclick=()=>busy(b,async()=>{await rpc('gcash_review_report',{p_id:b.dataset.reviewReport});await refresh()}));
  container.querySelectorAll('[data-confirm-ref]').forEach(b=>b.onclick=()=>{get('gcRecordPanel').open=true;get('gcRecordPanel').scrollIntoView({block:'nearest',behavior:'smooth'});get('gcImportNotice').textContent='Upload your incoming history containing reference '+b.dataset.confirmRef+'.';});
 }
 function renderHistory(){
  if(!root.isConnected||!isOwner)return;
  const test=false,filter=get('gcHistoryFilter').value,term=get('gcSearchHistory').value.trim();
  const seen=new Set(rows.map(r=>r.id)),history=[...rows,...localRows.filter(r=>!seen.has(r.key.slice(userId.length+1))).map(r=>({...r,verified:true,claim_state:'claimed',local:true}))].filter(r=>Boolean(r.is_test)===test&&(filter==='all'||gcashStatus(r)===filter)&&(!term||[r.reference,r.receipt_backup_ref,r.receipt_trace_id].some(v=>String(v||'').toUpperCase().includes(term.toUpperCase())))).sort((a,b)=>Date.parse(b.occurred_at||b.claim_at||b.created_at||0)-Date.parse(a.occurred_at||a.claim_at||a.created_at||0));
  get('gcHistory').innerHTML=history.length?history.map(r=>'<article class="gc-history-row"><div><b>'+esc(r.reference)+'</b><small>'+esc(dateLabel(r.occurred_at||r.claim_at))+' · '+esc(r.local?'Local archive':r.source||'Incoming')+'</small>'+((r.receipt_contact_name||r.receipt_contact_number)?'<small>Receipt contact (unverified): '+esc([r.receipt_contact_name,r.receipt_contact_number].filter(Boolean).join(' · '))+'</small>':'')+(r.receipt_bank?'<small>'+esc(r.receipt_bank)+' · '+esc([r.receipt_backup_ref&&'Bank ref '+r.receipt_backup_ref,r.receipt_trace_id&&'Trace '+r.receipt_trace_id,r.receipt_destination].filter(Boolean).join(' · '))+'</small>':'')+'<span class="gc-state" data-state="'+esc(gcashStatus(r))+'">'+esc(statusLabels[gcashStatus(r)])+'</span></div><strong>'+peso(r.amount_cents)+'</strong></article>').join(''):'<p class="muted">No matching transactions.</p>';
 }
 async function refreshCycle(){
  if(!isOwner||!root.isConnected||cycleLoading)return;
  if(!navigator.onLine){cycleSummary=null;renderStatus();return;}
  cycleLoading=true;
  try{const data=await rpc('gcash_cycle_summary',{});if(root.isConnected){cycleSummary=data;renderStatus();}}
  catch(e){if(root.isConnected){cycleSummary=null;renderStatus();status('Unable to load five-day totals. '+e.message);}}
  finally{cycleLoading=false;}
 }
 async function refreshReceiptLog(){
  if(!isOwner||!root.isConnected||!navigator.onLine)return;
  const log=await rpc('gcash_receipt_log_summary',{});if(!root.isConnected)return;saveReceiptSnapshot(userId,log);
  const entries=log.records||[],signals=receiptEvidenceAlerts(entries);
  try{const security=await rpc('gcash_security_summary_v168',{});if(!root.isConnected)return;get('gcSecurityLog').innerHTML='<details class="gc-owner"><summary>Suspicious activity ('+esc(security.count)+')</summary><p class="muted">Duplicate attempts: '+esc(security.duplicate_attempts)+' · Conflicts: '+esc(security.suspicious)+' · Similar-image warnings: '+esc(security.visual_warnings)+'</p><div class="gc-receipt-log">'+(security.incidents||[]).map(r=>'<div class="gc-row"><div><b>'+esc(r.reference)+'</b><small>'+esc(r.reason)+'</small><small>'+esc(receiptDate(r.happened_at))+' · '+esc(r.actor_name)+'</small></div><strong>'+peso(r.amount_cents)+'</strong></div>').join('')+'</div></details>';}catch{get('gcSecurityLog').textContent='Security activity unavailable. Refresh to retry.';}
  get('gcReceiptStats').innerHTML='<div class="gc-metrics"><div class="gc-metric"><small>Scanned receipts</small><strong>'+esc(log.scanned)+'</strong></div><div class="gc-metric"><small>Not yet claimed</small><strong>'+esc(log.unclaimed)+'</strong></div><div class="gc-metric"><small>Recorded claims</small><strong>'+esc(log.claimed)+'</strong></div><div class="gc-metric"><small>Recorded claim amount</small><strong>'+peso(log.claim_amount)+'</strong></div></div><p class="muted">Receipt-only claims are not verified incoming money.</p>'+((signals.unverifiedClaims||signals.verifiedUnclaimed||signals.conflicts.length)?'<section class="j450-gcash-attention"><h3>Review attention</h3><div><span>Recorded claims without verified funds</span><b>'+signals.unverifiedClaims+'</b></div><div><span>Verified receipts without recorded claim</span><b>'+signals.verifiedUnclaimed+'</b></div><div><span>Reference amount conflicts in loaded history</span><b>'+signals.conflicts.length+'</b></div><small>Advisory only · recheck server verification before releasing cash.</small></section>':'');
  get('gcReceiptLog').innerHTML='<h3>Receipt &amp; claim history</h3><div class="gc-receipt-log">'+(entries.length?entries.map(r=>'<article class="gc-history-row" data-gc410-status="'+(r.claim_at?'claimed':'unclaimed')+'" data-gc410-verified="'+String(r.verified_payment===true)+'"><div><b>'+esc(r.reference)+'</b><small>Receipt: '+esc(receiptDate(r.receipt_at))+'</small><small>Saved: '+esc(receiptDate(r.first_scan_at))+'</small><small>Claimed: '+esc(receiptDate(r.claim_at))+'</small><small>'+esc([r.contact_name,r.contact_number,r.bank,r.wallet,r.backup_ref,r.trace_id].filter(Boolean).join(' · '))+'</small><span class="gc-state" data-state="'+(r.claim_at?'claimed':'pending')+'">'+(r.claim_at?'Claim recorded':'Not yet claimed')+'</span><small>'+ (r.verified_payment?'Matched verified payment':'Receipt only · funds not verified')+'</small></div><strong>'+peso(r.amount_cents)+'</strong></article>').join(''):'<p class="muted">No new scanned receipts yet.</p>')+'</div>';
 }
 function renderCachedReceiptLog(){
  if(!isOwner||!root.isConnected)return;
  const saved=readReceiptSnapshot(userId),note='<p class="notice">Offline history · Read-only. Cannot confirm payment or claim status. Reconnect before releasing cash.</p>';
  get('gcSecurityLog').textContent='Live security checks require internet.';
  if(!saved){get('gcReceiptStats').innerHTML=note+'<p>No saved history on this device.</p>';get('gcReceiptLog').innerHTML=note;return;}
  const stamp='<p class="muted">Last synchronized '+esc(receiptDate(saved.savedAt))+'</p>';
  get('gcReceiptStats').innerHTML=note+stamp+'<div class="gc-metrics"><div class="gc-metric"><small>Scanned receipts</small><strong>'+esc(saved.scanned)+'</strong></div><div class="gc-metric"><small>Last saved unclaimed</small><strong>'+esc(saved.unclaimed)+'</strong></div><div class="gc-metric"><small>Last saved recorded claims</small><strong>'+esc(saved.claimed)+'</strong></div><div class="gc-metric"><small>Recorded claim amount</small><strong>'+peso(saved.claim_amount)+'</strong></div></div>';
  get('gcReceiptLog').innerHTML=note+stamp+'<div class="gc-receipt-log">'+saved.records.map(r=>'<div class="gc-row" data-gc410-status="'+(r.claim_at?'claimed':'unclaimed')+'" data-gc410-verified="'+String(r.verified_payment===true)+'"><div><b>'+esc(r.reference)+'</b><small>'+esc(receiptDate(r.receipt_at))+'</small><small>'+ (r.claim_at?'Claim was recorded at last sync':'Not claimed at last sync')+'</small></div><strong>'+peso(r.amount_cents)+'</strong></div>').join('')+'</div>';
 }
 async function refreshVerifiedTotals(){const host=get('gc410VerifiedTotals');if(!host||!root.isConnected)return;if(offline||!navigator.onLine){host.textContent='Verified payment totals unavailable offline.';return}host.textContent='Loading verified payments…';try{const result=await rpc('gcash_cycle_summary',{}),n=result?.actual;if(!root.isConnected)return;if(!n)throw Error('No verified totals');host.innerHTML='<div class="j410-money-grid">'+gcashStatusTiles(n).slice(0,2).map(([label,value])=>'<div><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>').join('')+'</div><small class="muted">Verified incoming records only · not receipt screenshots</small>'}catch{if(root.isConnected)host.textContent='Verified payment totals unavailable. Refresh to retry.'}}
 async function refresh(){
  if(!isOwner||!root.isConnected)return;if(activeTab==='status')void refreshVerifiedTotals();
  if(offline||!navigator.onLine){renderCachedReceiptLog();return;}
  try{await refreshReceiptLog();}catch(e){renderCachedReceiptLog();status('Live history unavailable. Showing last saved history, if available.');}
  return;
  const {data,error}=await db.from('gcash_transactions').select('id,reference,amount_cents,occurred_at,sender_label,receipt_contact_name,receipt_contact_number,receipt_bank,receipt_backup_ref,receipt_trace_id,receipt_destination,source,is_test,verified,claim_state,claim_at,fee_cents,archive_at,created_at').eq('is_test',false).order('created_at',{ascending:false}).limit(500);
  if(error)throw Error(error.message);if(!root.isConnected)return;
  rows=data||[];renderStatus();renderHistory();await refreshCycle();
  const flagged=await db.from('gcash_fraud_reports').select('id,reference,amount_cents,is_test,reason,reported_at,reviewed_at').eq('is_test',false).is('reviewed_at',null).order('reported_at',{ascending:false}).limit(500);
  if(!root.isConnected)return;if(!flagged.error){reports=flagged.data||[];renderStatus()}else get('gcReports').textContent='Unable to load suspected fraud reports.';
  const archived=await archiveRows(userId,rows.filter(r=>r.claim_state==='claimed'&&!r.archive_at)).catch(()=>[]);
  if(archived.length)await rpc('gcash_archive_ack',{p_ids:archived});
  localRows=await readLocalArchive(userId).catch(()=>[]);renderHistory();
 }
 async function loadReceivingAccount(){
  const {data,error}=await db.from('gcash_settings').select('recipient_label,receiving_number,recipient_masked_label').single();
  if(!root.isConnected)return;
  if(error){get('gcReceivingAccount').textContent='Receiving account unavailable';return;}
  
  receivingAccount=data||null;
  validateDestination();
  const label=[...new Set([data?.recipient_label,data?.receiving_number].filter(Boolean))].join(' · ');
  get('gcReceivingAccount').textContent=label?'Receiving account: '+label:'Receiving account not configured';

 }
 if(!offline)receivingAccountReady=loadReceivingAccount().catch(()=>{});
 function clearConnectionKey(){if(!isOwner)return;const k=get('gcConnectionKey'),g=get('gcGeneratedKey'),n=get('gcNewKey');if(k)k.value='';if(g)g.value='';if(n)n.hidden=true;}
 async function loadConnection(){
  const h=get('gcImportHealth');if(!h||!root.isConnected)return;
  try{const data=await rpc('gcash_import_health',{});if(!root.isConnected)return;h.innerHTML='<p><b>'+(data.configured?'Key configured':'No integration key')+'</b> · '+(data.last_accepted?'Incoming delivery recorded':'No successful incoming delivery recorded')+'</p><p class="muted">SMS records: '+esc(data.sms_count)+' · Gmail records: '+esc(data.email_count)+'</p><p class="muted">Last accepted: '+esc(data.last_accepted?dateLabel(data.last_accepted):'None')+' · Last rejected: '+esc(data.last_rejected?dateLabel(data.last_rejected)+' ('+data.last_reason+')':'None')+'</p>';}
  catch(e){h.textContent='Connection status unavailable: '+e.message;}
 }
 if(isOwner){
  const feedback=m=>{if(root.isConnected)get('gcKeyFeedback').textContent=m};
  get('gcConnectionRefresh').onclick=()=>busy(get('gcConnectionRefresh'),loadConnection);
  get('gcCheckConnectionKey').onclick=()=>busy(get('gcCheckConnectionKey'),async()=>{const k=get('gcConnectionKey');try{const valid=await rpc('gcash_check_import_key',{p_key:k.value.trim()});feedback(valid?'Key is valid. Incoming delivery still depends on your phone or Gmail.':'Key does not match. Generate a replacement and update your automation.');}catch(e){feedback(e.message)}finally{k.value='';}});
  get('gcReconnect').onclick=()=>busy(get('gcReconnect'),async()=>{if(!confirm('Replace the integration key? Every existing iPhone and Gmail automation must be updated. No payment records will change.'))return;try{const key=await rpc('gcash_rotate_import_key',{});if(!root.isConnected||activeTab!=='settings')return;get('gcGeneratedKey').value=key;get('gcNewKey').hidden=false;feedback('Replacement key created. Update your automations before receiving messages.');await loadConnection();}catch(e){feedback(e.message);}});
  get('gcCopyKey').onclick=async()=>{try{await navigator.clipboard.writeText(get('gcGeneratedKey').value);feedback('Key copied. Keep it private.');}catch{get('gcGeneratedKey').select();feedback('Select and copy the key manually.');}};
  get('gcHideKey').onclick=clearConnectionKey;
 mountHistoryImporter({root,get,rpc,refresh,status});
 const cycleTimer=setInterval(()=>{if(!root.isConnected){clearInterval(cycleTimer);return;}if(activeTab==='status'&&!document.hidden)void refreshReceiptLog().catch(()=>{});},60000);


 get('gcRefresh').onclick=()=>busy(get('gcRefresh'),refresh);
 get('gcHistoryFilter').onchange=renderHistory;get('gcSearchHistory').oninput=renderHistory;
 get('gcExport').onclick=()=>busy(get('gcExport'),()=>exportArchive(userId));
 activateTab('verify');
 if(offline||workspace!=='owner')refresh().catch(e=>status(e.message));
 }
}
