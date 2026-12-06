import {validGtin,barcodeEquivalent,canonicalPack} from './product-tools.js';
const active=p=>p&&p.active!==false&&!p.merged_into;
const aliases=Object.freeze({kape:'coffee',asukal:'sugar',bigas:'rice',harina:'flour',gatas:'milk',itlog:'egg',toyo:'soy sauce',suka:'vinegar',sabon:'soap',tubig:'water',tinapay:'bread',mantika:'cooking oil',patis:'fish sauce'});
export function contextualQuery(q){return String(q||'').normalize('NFKC').trim().replace(/\s+/g,' ').replace(/\b(?:kape|asukal|bigas|harina|gatas|itlog|toyo|suka|sabon|tubig|tinapay|mantika|patis)\b/gi,x=>aliases[x.toLowerCase()]).slice(0,90)}
export function evidenceDecision({barcode='',labelPack='',signals=[]}={},products=[]){
 const list=products.filter(active),byId=new Map(list.map(p=>[String(p.id),p]));
 if(validGtin(barcode)){const exact=list.filter(p=>validGtin(p.barcode)&&barcodeEquivalent(p.barcode,barcode));if(exact.length===1)return {status:'exact_barcode',ids:[String(exact[0].id)]};if(exact.length>1)return {status:'ambiguous',ids:exact.map(p=>String(p.id))};return {status:'unresolved_barcode',ids:[]};}
 const pack=canonicalPack(labelPack),votes=new Map();
 for(const s of signals){const p=byId.get(String(s.id));if(!p||!['ocr','photo','semantic','shared','lexical'].includes(s.kind)||!Number.isFinite(s.score)||s.score<0||s.score>1)continue;const actual=canonicalPack(p.pack_size||p.name);if(pack&&actual&&pack!==actual)continue;const row=votes.get(String(p.id))||new Map();row.set(s.kind,Math.max(row.get(s.kind)||0,s.score));votes.set(String(p.id),row);}
 const ranked=[...votes].map(([id,v])=>({id,score:Math.max(...v.values()),sources:v.size})).sort((a,b)=>b.sources-a.sources||b.score-a.score);
 if(!ranked.length)return {status:'unresolved',ids:[]};
 return {status:ranked[0].sources>=2?'corroborated_suggestion':'review_suggestion',ids:ranked.slice(0,5).map(x=>x.id)};
}
export function validFingerprint(v){return Boolean(v&&/^[01]{128}$/.test(v.hash||'')&&Array.isArray(v.rgb)&&v.rgb.length===3&&v.rgb.every(n=>Number.isFinite(n)&&n>=0&&n<=255))}
export function currentVisualRow(row,p){return Boolean(row&&active(p)&&String(row.product_id)===String(p.id)&&Number.isFinite(Date.parse(p.updated_at))&&Date.parse(row.product_updated_at)===Date.parse(p.updated_at)&&validFingerprint({hash:row.fingerprint,rgb:[row.red,row.green,row.blue]}))}
