/* V59: Verified comparison helpers. No price is invented or adopted as an approved selling price. */
const clean=v=>String(v??'').trim();
export const normalized=v=>clean(v).normalize('NFKD').toLowerCase()
 .replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export const sameBarcode=(a,b)=>{
 const x=clean(a),y=clean(b);
 return /^(?:\d{8}|\d{12,14})$/.test(x)&&/^(?:\d{8}|\d{12,14})$/.test(y)&&
   (x===y||(x.length!==8&&y.length!==8&&x.padStart(14,'0')===y.padStart(14,'0')));
};
export function packKey(s){
 const input=clean(s).toLowerCase().replace(/,/g,'.');
 // Mixed multipacks cannot safely be benchmarked against a single packet.
 if(/\d+\s*[x×]\s*\d/.test(input)||/\b(?:pack|box)\s*of\s*\d/.test(input))return '';
 const m=input.match(/(\d+(?:\.\d+)?)\s*(kg|grams?|g|milliliters?|millilitres?|ml|liters?|litres?|l|pcs?|pieces?)\b/);
 if(!m)return '';
 let n=Number(m[1]),unit=m[2];
 if(unit==='kg'){n*=1000;unit='g';}
 else if(unit==='l'||unit.startsWith('liter')||unit.startsWith('litre')){n*=1000;unit='ml';}
 else if(unit.startsWith('gram'))unit='g';
 else if(unit.startsWith('millil'))unit='ml';
 else if(unit.startsWith('pc')||unit.startsWith('piece'))unit='pcs';
 if(!Number.isFinite(n)||n<=0)return '';
 return n+unit;
}
export function sameReferenceProduct(item,ref){
 if(!item||!ref)return false;
 const a=clean(item.barcode),b=clean(ref.code);
 const refName=clean(ref.product_name);
 const wantSize=packKey(item.pack_size||item.product_name);
 const refSize=packKey(ref.quantity||refName);
 if(wantSize&&refSize&&wantSize!==refSize)return false;
 if(a&&b)return sameBarcode(a,b);
 if(a||b){
  // A missing code cannot establish identity from only a generic name.
  if(!wantSize||!refSize||wantSize!==refSize)return false;
 }
 if(!wantSize||!refSize||wantSize!==refSize)return false;
 const name=v=>normalized(clean(v).replace(/\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l|pcs?|pieces?)\b/gi,'')).replace(/\s/g,'');
 if(name(item.product_name).length<6||name(item.product_name)!==name(refName))return false;
 const brand=normalized(item.brand),other=normalized(ref.brands);
 if(brand&&(!other||!(other===brand||other.split(',').includes(brand))))return false;
 return true;
}
const kindRank={observed:5,retailer:4,suggested:2,snippet:1,ai_reference:1};
export function selectOnlineReferences(item,products,max=3){
 const seen=new Set(),matched=[];
 for(const ref of Array.isArray(products)?products:[]){
  const price=ref?.public_price;
  if(!price||String(price.currency||'PHP').toUpperCase()!=='PHP'||!sameReferenceProduct(item,ref))continue;
  const value=Number(price.price);
  if(!Number.isFinite(value)||value<=0||value>200000)continue;
  const url=clean(price.source_url||ref.source_url);
  if(!/^https:\/\//i.test(url))continue;
  const id=normalized(price.source||ref.source)+'|'+url+'|'+value;
  if(seen.has(id))continue;
  seen.add(id);
  matched.push({
   price:Math.round(value*100)/100,
   kind:clean(price.kind||'reference'),
   source:clean(price.source||ref.source||'Public reference').slice(0,75),
   url:url.slice(0,1000),
   date:clean(price.date||price.retrieved_at||'').slice(0,25),
   barcodeMatch:sameBarcode(item.barcode,ref.code),
   product_name:clean(ref.product_name).slice(0,180),
   quantity:clean(ref.quantity).slice(0,65)
  });
 }
 return matched.sort((a,b)=>Number(b.barcodeMatch)-Number(a.barcodeMatch)||
  (kindRank[b.kind]||0)-(kindRank[a.kind]||0)||
  b.date.localeCompare(a.date)).slice(0,Math.max(0,Math.min(5,max)));
}
export function postedReceiptEvidence(items,purchases,suppliers={}){
 const orders=new Map((purchases||[]).filter(p=>p.status==='posted').map(p=>[p.id,p]));
 const costs=[];
 for(const item of items||[]){
  const bill=orders.get(item.purchase_id);
  const qty=Number(item.quantity),total=Number(item.line_cost);
  if(!bill||!Number.isSafeInteger(qty)||qty<1||!Number.isFinite(total)||total<=0)continue;
  costs.push({
   unitCost:Math.round(total/qty*100)/100,
   qty,total,
   date:String(bill.purchased_on||'').slice(0,10),
   invoice:String(bill.invoice_no||'').slice(0,80),
   supplier:String(suppliers[bill.supplier_id]||'Supplier')
  });
 }
 costs.sort((a,b)=>b.date.localeCompare(a.date));
 const units=costs.reduce((a,b)=>a+b.qty,0),total=costs.reduce((a,b)=>a+b.total,0);
 return {latest:costs[0]||null,weighted:units?Math.round(total/units*100)/100:null,count:costs.length};
}
export function difference(ownerValue,comparisonValue){
 const a=Number(ownerValue),b=Number(comparisonValue);
 if(!Number.isFinite(a)||a<=0||!Number.isFinite(b)||b<=0)return null;
 return Math.round((a-b)*100)/100;
}
