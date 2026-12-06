export function printedTotals(text){
 const totals=new Set();for(const line of String(text||'').split(/\r?\n/).slice(0,250)){
 const m=line.trim().match(/^(?:grand\s+total|invoice\s+total|total\s+amount|amount\s+due|total\s+due|total)\s*[:=]?\s*(?:PHP|₱|P\s*)?\s*([\d,]+\.\d{2})\s*$/i);
 if(m){const n=Math.round(Number(m[1].replace(/,/g,''))*100);if(Number.isSafeInteger(n)&&n>0&&n<10000000000)totals.add(n)}
 }return [...totals];
}
export function receiptReconciliation(text,items=[]){
 if(/\[PDF incomplete:/i.test(String(text||'')))return {status:'unavailable',candidates:[]};
 const candidates=printedTotals(text),sum=items.reduce((n,r)=>{const v=Number(r.line_cost);return r.line_cost!==null&&r.line_cost!==undefined&&r.line_cost!==''&&Number.isFinite(v)&&v>=0&&Number.isSafeInteger(n+Math.round(v*100))?n+Math.round(v*100):NaN},0);
 if(candidates.length!==1||!items.length||!Number.isFinite(sum))return {status:candidates.length>1?'conflicting_totals':'unavailable',candidates};
 const total=candidates[0];return {status:Math.abs(sum-total)<=1?'matches':'difference',total,sum,difference:total-sum};
}
