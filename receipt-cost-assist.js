/* V49: no-billing receipt-cost assistant.
   Posted supplier receipt line items are the only verified cost evidence.
   OCR suggests draft inputs and never posts stock or sets a selling price.
*/
const round=n=>Math.round(n*100)/100;
const valid=n=>Number.isFinite(Number(n))&&Number(n)>0&&Number(n)<=10000000;
const normalized=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
 .replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim();
const date=s=>String(s||'').slice(0,10);
export function postedUnitEvidence(productId,purchases=[],purchaseItems=[],suppliers=[]){
 const byPurchase=new Map(purchases.filter(p=>p.status==='posted').map(p=>[p.id,p]));
 const supplierNames=new Map(suppliers.map(s=>[s.id,s.name]));
 const history=[];
 for(const item of purchaseItems){
  if(item.product_id!==productId)continue;
  const receipt=byPurchase.get(item.purchase_id);
  if(!receipt)continue;
  const quantity=Number(item.quantity),lineCost=Number(item.line_cost);
  if(!Number.isSafeInteger(quantity)||quantity<=0||!valid(lineCost))continue;
  history.push({
   purchaseId:receipt.id,date:date(receipt.purchased_on),
   supplier:String(supplierNames.get(receipt.supplier_id)||'Supplier not named'),
   quantity,lineCost:round(lineCost),unitCost:round(lineCost/quantity),
   ocrSupported:Boolean(receipt.ocr_text),
   invoice:String(receipt.invoice_no||'')
  });
 }
 history.sort((a,b)=>b.date.localeCompare(a.date));
 if(!history.length)return {count:0,history:[],latest:null,lowest:null,highest:null,weightedUnitCost:null,totalUnits:0,totalCost:0};
 const low=[...history].sort((a,b)=>a.unitCost-b.unitCost)[0];
 const high=[...history].sort((a,b)=>b.unitCost-a.unitCost)[0];
 const totalCost=round(history.reduce((sum,x)=>sum+x.lineCost,0));
 const totalUnits=history.reduce((sum,x)=>sum+x.quantity,0);
 return {count:history.length,history,latest:history[0],lowest:low,highest:high,
  weightedUnitCost:round(totalCost/totalUnits),totalUnits,totalCost};
}
const PACK_PATTERN=/\d+(?:\.\d+)?\s*(?:kg|g|ml|l|pcs?|pieces)\b/gi;
const stripPack=t=>normalized(String(t||'').replace(PACK_PATTERN,' '));
const skipLine=/^\s*(?:subtotal|grand\s*total|amount\s*due|change|vat|discount|tender|cash|balance)\b/i;
function candidateScore(line,name){
 const cleaned=normalized(line),title=normalized(name);
 if(!title||title.length<4)return 0;
 // Never select a similarly named product when the receipt lists another pack size.
 const requestedPack=String(name).match(PACK_PATTERN)?.[0];
 const linePacks=String(line).match(PACK_PATTERN)||[];
 if(requestedPack&&!linePacks.some(p=>normalized(p)===normalized(requestedPack)))return 0;
 if(cleaned.includes(title))return 100;
 const wanted=stripPack(name),candidate=stripPack(line);
 const words=wanted.split(' ').filter(x=>x.length>2);
 if(words.length<2)return 0;
 const found=words.filter(w=>candidate.includes(w)).length;
 return found===words.length?70:0;
}
export function receiptSuggestions(ocrText,products=[]){
 const lines=String(ocrText||'').split(/\r?\n/).map(x=>x.trim()).filter(x=>x.length>5).slice(0,160);
 const suggestions=[],seen=new Set();
 for(const line of lines){
  if(skipLine.test(line)||!/[\d]/.test(line))continue;
  const choices=products.map(p=>({product:p,score:candidateScore(line,p.name||'')})).filter(x=>x.score>=70).sort((a,b)=>b.score-a.score);
  if(!choices.length||choices.length>1&&choices[0].score===choices[1].score)continue;
  const selected=choices[0].product,id=selected.id;
  if(!id||seen.has(id))continue;
  // OCR might confuse package weight or size with quantity. Never infer from bare numbers.
  const tail=normalized(line).replace(normalized(selected.name),' ').trim();
  const qtyMatch=tail.match(/(?:^|\s)(\d{1,4})\s*(?:pcs?|pieces|units?|x|@)\b/i)||
   tail.match(/(?:^|\s)(?:x)\s*(\d{1,4})(?:\s|$)/i);
  const quantity=qtyMatch?Number(qtyMatch[1]):null;
  const moneyNumbers=[...line.matchAll(/(?:₱|php\s*)?(\d{1,6}(?:[.,]\d{2}))/gi)]
   .map(match=>Number(match[1].replace(',','.'))).filter(valid);
  const lineCost=moneyNumbers.length?round(moneyNumbers[moneyNumbers.length-1]):null;
  suggestions.push({
   productId:id,productName:selected.name,rawLine:line.slice(0,180),
   quantity:quantity&&quantity<=10000?quantity:null,
   lineCost:lineCost||null,
   source:'OCR suggestion · verify quantity and total',
   match:'Possible text match',canPrefill:Boolean(quantity&&lineCost)
  });
  seen.add(id);
 }
 return suggestions.slice(0,10);
}
export function costComparison(evidence,currentAverage){
 const avg=Number(currentAverage),recorded=evidence?.weightedUnitCost;
 if(!valid(recorded))return {status:'no-posted-receipts',difference:null,percent:null};
 if(!Number.isFinite(avg)||avg<=0)return {status:'recorded-only',difference:null,percent:null};
 const difference=round(avg-recorded);
 return {status:'compare',difference,percent:round(100*difference/recorded)};
}

/** Unmatched receipt arithmetic (e.g. 10 x 200.00).
 * This can help a person verify a purchase line without guessing a product.
 * It never creates supplier cost evidence until an Owner posts a verified receipt.
 */
export function receiptArithmeticHints(ocrText){
 const lines=String(ocrText||'').split(/\r?\n/).map(s=>s.trim()).slice(0,160);
 const hints=[],seen=new Set();
 for(const line of lines){
  if(skipLine.test(line))continue;
  // OCR might print 10.0 x #200.00; accept only a clearly integer quantity.
  const match=line.match(/(?:^|[\s|])(\d{1,4})(?:[.,]0)?\s*[x×]\s*[#₱$~]?\s*(\d{1,6}(?:[.,]\s*\d{2})?)/i);
  if(!match)continue;
  const quantity=Number(match[1]),unitPrice=Number(match[2].replace(/\s+/g,'').replace(',','.'));
  if(!Number.isSafeInteger(quantity)||quantity<1||quantity>1000||!valid(unitPrice))continue;
  const amount=round(quantity*unitPrice);
  if(!valid(amount))continue;
  const key=quantity+'|'+unitPrice+'|'+line;
  if(seen.has(key))continue;
  seen.add(key);
  hints.push({quantity,unitPrice:round(unitPrice),suggestedTotal:amount,rawLine:line.slice(0,180),
   matchedProduct:false,source:'OCR arithmetic only · product and line total unverified'});
  if(hints.length>=8)break;
 }
 return hints;
}
