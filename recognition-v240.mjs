import {validGtin,barcodeEquivalent,canonicalPack} from './product-tools.js';
import {barcodePackConflict,knownPackBarcode} from './catalog-reconcile-v260.mjs';
const active=p=>p&&p.active!==false&&!p.merged_into;
const aliases=Object.freeze({kape:'coffee',asukal:'sugar',bigas:'rice',harina:'flour',gatas:'milk',itlog:'egg',toyo:'soy sauce',suka:'vinegar',sabon:'soap',tubig:'water',tinapay:'bread',mantika:'cooking oil',patis:'fish sauce',sardinas:'sardines',kendi:'candy',biskwit:'biscuit',tsaa:'tea',keso:'cheese',gata:'coconut milk',paminta:'pepper',asin:'salt',tuyo:'dried fish',sibuyas:'onion',bawang:'garlic',mais:'corn',kutsara:'spoon'});
export function contextualQuery(q){return String(q||'').normalize('NFKC').trim().replace(/\s+/g,' ').replace(/\b(?:kape|asukal|bigas|harina|gatas|itlog|toyo|suka|sabon|tubig|tinapay|mantika|patis|sardinas|kendi|biskwit|tsaa|keso|gata|paminta|asin|tuyo|sibuyas|bawang|mais|kutsara)\b/gi,x=>aliases[x.toLowerCase()]).slice(0,90)}
export function evidenceDecision({barcode='',labelPack='',signals=[]}={},products=[]){
 const list=products.filter(active),byId=new Map(list.map(p=>[String(p.id),p]));
 if(validGtin(barcode)){const exact=list.filter(p=>validGtin(p.barcode)&&barcodeEquivalent(p.barcode,barcode));const expected=canonicalPack(labelPack);if(exact.length===1){const p=exact[0],actual=canonicalPack(p.pack_size||p.name);if(barcodePackConflict(p)||expected&&actual&&expected!==actual)return {status:'package_conflict',ids:[]};return {status:'exact_barcode',ids:[String(p.id)]}};if(exact.length>1)return {status:'ambiguous',ids:exact.map(p=>String(p.id))};return {status:'unresolved_barcode',ids:[]};}
 const pack=canonicalPack(labelPack),votes=new Map();
 for(const s of signals){const p=byId.get(String(s.id));if(!p||!['ocr','photo','semantic','shared','lexical'].includes(s.kind)||!Number.isFinite(s.score)||s.score<0||s.score>1)continue;const actual=canonicalPack(p.pack_size||p.name);if(pack&&actual&&pack!==actual)continue;const row=votes.get(String(p.id))||new Map();row.set(s.kind,Math.max(row.get(s.kind)||0,s.score));votes.set(String(p.id),row);}
 const ranked=[...votes].map(([id,v])=>{const scores=[...v.values()];return {id,score:scores.reduce((a,b)=>a+b,0)/scores.length,sources:scores.filter(x=>x>=.65).length};}).sort((a,b)=>b.sources-a.sources||b.score-a.score||a.id.localeCompare(b.id));
 if(!ranked.length)return {status:'unresolved',ids:[]};
 const best=ranked[0],next=ranked[1];const corroborated=best.sources>=2&&best.score>=.7&&(!next||best.sources>next.sources||best.score-next.score>=.12);return {status:corroborated?'corroborated_suggestion':'review_suggestion',ids:ranked.slice(0,5).map(x=>x.id)};
}
export function validFingerprint(v){return Boolean(v&&/^[01]{128}$/.test(v.hash||'')&&Array.isArray(v.rgb)&&v.rgb.length===3&&v.rgb.every(n=>Number.isFinite(n)&&n>=0&&n<=255))}
export function currentVisualRow(row,p){return Boolean(row&&active(p)&&String(row.product_id)===String(p.id)&&Number.isFinite(Date.parse(p.updated_at))&&Date.parse(row.product_updated_at)===Date.parse(p.updated_at)&&validFingerprint({hash:row.fingerprint,rgb:[row.red,row.green,row.blue]}))}

/* V501: Exact barcode takes priority over a colliding SKU. A known outer
   package cannot be silently sold at the individual item's price. */
export function exactLookupCandidates(code,products=[]){
 const raw=String(code||'').trim(),key=raw.toLowerCase();if(!key)return [];
 const rows=products.filter(p=>active(p)&&!barcodePackConflict(p));
 const exact=rows.filter(p=>validGtin(raw)&&validGtin(p.barcode)&&barcodeEquivalent(p.barcode,raw));
 if(exact.length||knownPackBarcode(raw))return exact;
 return rows.filter(p=>(!validGtin(raw)||!validGtin(p.barcode))&&[p.sku,...(p.merged_skus||[])].some(x=>String(x||'').toLowerCase()===key));
}
