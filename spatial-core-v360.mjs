// Deterministic, local-only catalog intent and visual utilities.
export function parseCatalogIntent(value){
 const q=String(value||'').trim().replace(/\s+/g,' ');
 if(/^(?:(?:show|find|list)\s+(?:all\s+)?)?(?:products|items)\s+(?:without|missing|with no)\s+(?:an?\s+)?(?:images?|photos?|pictures?)$/i.test(q))return {kind:'missing_photo',term:''};
 const m=q.match(/^(?:(?:find|show|list)\s+(?:all\s+)?)?(.*?)\s*(under|below|less than|at most|up to|above|over|more than|at least)\s*(?:₱|PHP\s*|P\s*)?(\d{1,6}(?:\.\d{1,2})?)(?:\s*(?:pesos|php))?$/i);
 if(!m)return null;const amount=Number(m[3]);if(!Number.isFinite(amount)||amount>200000)return null;
 const term=m[1].trim().replace(/\s*(?:products|items)$/i,'').replace(/^(?:all|products|items)$/i,'').trim();
 const op=m[2].toLowerCase();return {kind:'price',term,amount,op:['under','below','less than'].includes(op)?'lt':['at most','up to'].includes(op)?'lte':op==='at least'?'gte':'gt'};
}
export function matchesPrice(price,intent){if(price===null||price===undefined||price==='')return false;const p=Number(price);if(!Number.isFinite(p)||p<0)return false;return intent.op==='lt'?p<intent.amount:intent.op==='lte'?p<=intent.amount:intent.op==='gte'?p>=intent.amount:p>intent.amount}
export function unitMargin(price,cost){if(price===''||price===null||!Number.isFinite(Number(price))||Number(price)<0||!Number.isFinite(Number(cost))||Number(cost)<=0)return null;const p=Number(price),c=Number(cost);return {profit:p-c,margin:p>0?(p-c)/p*100:null}}
export function recordedSalesDays(sales,now=Date.now(),length=7){
 const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Manila',year:'numeric',month:'2-digit',day:'2-digit'});const key=date=>{const p=Object.fromEntries(formatter.formatToParts(date).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day};
 const days=Array.from({length},(_,i)=>({date:key(new Date(now-(length-1-i)*86400000)),amount:0,count:0}));const index=new Map(days.map(d=>[d.date,d]));
 for(const s of sales||[]){const t=Date.parse(s.created_at);const v=Number(s.total);if(!Number.isFinite(t)||s.total==null||!Number.isFinite(v)||v<0)continue;const day=index.get(key(new Date(t)));if(day){day.amount+=v;day.count++}}
 return days;
}
export function horizontalGesture(start,end,min=65){if(!start||!end)return 0;const x=end.x-start.x,y=end.y-start.y;return Math.abs(x)>=min&&Math.abs(x)>Math.abs(y)*1.6?Math.sign(x):0}
