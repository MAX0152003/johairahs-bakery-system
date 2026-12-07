// Advisory UI calculations only; server checkout remains authoritative.
export function checkoutBalance(total,received){if(received===''||received===null||received===undefined)return null;const a=Math.round(Number(total)*100),b=Math.round(Number(received)*100);if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<0||b<0)return null;return {change:Math.max(0,b-a)/100,short:Math.max(0,a-b)/100}}
export function scannerOutcome(before,after){return after>before?'added':'not_added'}

export function scannerModes(isOwner,current){return [{page:'lookup',label:'Products',icon:'lookup'},{page:'receipts',label:'Supplier receipts',icon:'receipts',owner:true},{page:'gcash',label:'GCash receipts',icon:'gcash'}].filter(x=>!x.owner||isOwner).map(x=>({...x,active:x.page===current}));}

// Client preflight, not a substitute for server authorization.
export function validateCheckoutItems(cart=[],products=[]){
 const byId=new Map(products.map(p=>[String(p.id),p])),seen=new Set();let cents=0;
 if(!cart.length)return {ok:false,error:'Add a product first.'};
 for(const row of cart){const id=String(row.id),p=byId.get(id),qty=Number(row.qty);if(!p||p.active===false||p.merged_into)return {ok:false,error:'A product is no longer available. Review your cart.'};if(seen.has(id)||!Number.isSafeInteger(qty)||qty<1||qty>9999)return {ok:false,error:'Invalid cart quantity. Review your cart.'};seen.add(id);
 const price=p.selling_price,unit=Math.round(Number(price)*100);if(price==null||String(price).trim()===''||!Number.isSafeInteger(unit)||unit<0||Number(price)<0)return {ok:false,error:'An approved selling price is missing or invalid.'};cents+=unit*qty;if(!Number.isSafeInteger(cents))return {ok:false,error:'Cart total is too large.'};}
 return {ok:true,total:cents/100};
}
