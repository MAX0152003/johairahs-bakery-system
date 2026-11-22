/* V62: deterministic, evidence-led retail operations. AI-style assistance:
 * interpret → identify missing evidence → ask clarification → calculate →
 * recheck against receipt → Owner approval. Never guess a pack multiplier.
 * This module contains no paid model calls and never writes selling prices.
 */
import {duplicateIdentity,packageIdentity,normalizedTitle} from './catalog-identity-v65.mjs';
const str=v=>String(v??'').trim();
export const normal=v=>str(v).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'')
 .replace(/[^a-z0-9]+/g,' ').trim();
export const peso=n=>'₱'+Number(n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
export function packagingMath(input){
 const outerQty=Number(input.outerQty),perOuter=Number(input.perOuter),
  perInner=Number(input.perInner),lineCost=Number(input.lineCost);
 const innerName=str(input.innerName)||'inner pack';
 const outerName=str(input.outerName)||'case';
 const unitName=str(input.unitName)||'piece';
 const issues=[];
 if(!Number.isSafeInteger(outerQty)||outerQty<1||outerQty>100000)issues.push('Enter the number of '+outerName+'s on the receipt.');
 if(!Number.isSafeInteger(perOuter)||perOuter<1||perOuter>10000)issues.push('How many '+innerName+'s are inside each '+outerName+'?');
 if(!Number.isSafeInteger(perInner)||perInner<1||perInner>10000)issues.push('How many '+unitName+'s are inside each '+innerName+'?');
 if(!Number.isFinite(lineCost)||lineCost<=0||lineCost>100000000)issues.push('Confirm the actual total amount for this receipt line.');
 const units=outerQty*perOuter*perInner;
 if(!Number.isSafeInteger(units)||units<1||units>1000000)issues.push('Converted quantity exceeds the supported inventory limit.');
 const complete=!issues.length;
 return {complete,issues,outerQty,perOuter,perInner,lineCost,units:complete?units:null,
  costPerUnit:complete?Math.round((lineCost/units)*10000)/10000:null,
  equation:complete?outerQty+' '+outerName+' × '+perOuter+' '+innerName+'/'+outerName+
   ' × '+perInner+' '+unitName+'/'+innerName+' = '+units+' '+unitName+'s':'',
  breakdown:{outerName,innerName,unitName},requiresConfirmation:true};
}
/* OCR quantity and price are evidence, not assumptions about packaging. */
export function interpretReceiptLine(line){
 const raw=str(line).slice(0,240);
 const outer=raw.match(/\b(\d{1,5})\s*(cases?|box(?:es)?|cartons?|packs?|reams?|trays?|bundles?|sacks?|bags?|bottles?|pieces?|pcs?)\b/i);
 const nested=[...raw.matchAll(/\b(\d{1,5})\s*(?:bottles?|pieces?|pcs?|packs?|reams?|sachets?)\s*(?:\/|per|in each)\s*(?:case|box|carton|tray|pack|ream)\b/gi)];
 const single=raw.match(/\b(\d{1,5})\s*[x×]\s*(?:₱|php\s*)?(\d+(?:[.,]\d{2})?)\b/i);
 const amount=raw.match(/(?:₱|php\s*)(\d{1,8}(?:[.,]\d{2})?)/gi)||[];
 const last=amount.at(-1)||'';
 const money=last?Number(last.replace(/[^\d.,]/g,'').replace(',','.')):null;
 const unitPrice=/\b(?:\/|per)\s*(?:piece|pc|case|box|bottle|ream|pack)\b/i.test(raw);
 return {raw,outerQty:outer?Number(outer[1]):single?Number(single[1]):null,
  outerName:outer?.[2]?.toLowerCase().replace(/^boxes$/,'box').replace(/s$/,'')||null,
  explicitMultipliers:nested.map(x=>Number(x[1])),
  printedPrice:money,
  priceBasis:unitPrice?'ambiguous_unit':amount.length?'possible_line_total':'unknown',
  mathHint:single?{count:Number(single[1]),price:Number(single[2])}:null,
  missing:['Sellable units per outer package','Is printed price per outer package or line total?'],
  confidence:'needs_confirmation'};
}
export function duplicateAudit(products=[]){
 const rows=products.filter(p=>p&&p.active!==false&&!p.merged_into),pairs=[];
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
  const a=rows[i],b=rows[j],match=duplicateIdentity(a,b);
  if(!match)continue;
  const priceConflict=Number(a.selling_price)!==Number(b.selling_price);
  const packSpellingDiff=normal(a.pack_size)!==normal(b.pack_size);
  const brandDiff=normal(a.brand)!==normal(b.brand);
  const unitDiff=normal(a.unit)!==normal(b.unit);
  const bothBarcodes=Boolean(a.barcode)&&Boolean(b.barcode);
  const sameCode=bothBarcodes&&normal(a.barcode)===normal(b.barcode);
  const missingOneCode=Boolean(a.barcode)!==Boolean(b.barcode);
  const nameSame=normalizedTitle(a.name)===normalizedTitle(b.name);
  const needReview=priceConflict||packSpellingDiff||brandDiff||unitDiff||
   missingOneCode||match.barcodeConflict||!nameSame;
  const reason=match.barcodeConflict?'Different barcodes · check variant':
   priceConflict?'Approved prices differ':packSpellingDiff?'Packaging notation differs':
   brandDiff?'Brand needs review':unitDiff?'Sellable unit differs':
   !nameSame?'Similar name · verify exact label':'Likely duplicate · check stock and history';
  pairs.push({a,b,confidence:match.confidence,priceConflict,needReview,
   barcodeConflict:Boolean(match.barcodeConflict),reason,pack:packageIdentity(a)});
  if(pairs.length>=100)return pairs;
 }
 return pairs;
}
export function dailyDemand(products=[],sales=[],saleItems=[],stock=[],days=30,leadDays=7){
 const today=Date.now(),cutoff=today-days*86400000;
 const bySale=new Map(sales.filter(s=>Number.isFinite(Date.parse(s.created_at))&&Date.parse(s.created_at)>=cutoff)
  .map(s=>[s.id,s]));
 const used=new Map();
 for(const row of saleItems)if(bySale.has(row.sale_id)){
  const qty=Number(row.quantity);
  if(Number.isSafeInteger(qty)&&qty>0)used.set(row.product_id,(used.get(row.product_id)||0)+qty);
 }
 const balance=new Map(stock.map(r=>[r.product_id,Number(r.on_hand)]));
 return products.filter(p=>p.active!==false&&!p.merged_into).map(product=>{
  const sold=used.get(product.id)||0,daily=sold/days;
  const available=Math.max(0,balance.get(product.id)||0);
  const forecast=Math.ceil(daily*leadDays*1.25);
  const reorder=Math.max(0,forecast-available);
  const cover=daily>0?Math.round(available/daily*10)/10:null;
  const urgency=available<=0?'out':daily>0&&cover<=leadDays?'reorder':available<5?'low':'ok';
  return {product,sold,available,daily,reorder,cover,urgency,leadDays};
 }).sort((a,b)=>({out:0,reorder:1,low:2,ok:3})[a.urgency]-({out:0,reorder:1,low:2,ok:3})[b.urgency]||b.reorder-a.reorder);
}
export function storeInsights(products=[],sales=[],saleItems=[],stock=[],costs=[],days=30){
 const data=dailyDemand(products,sales,saleItems,stock,days);
 const sold=data.reduce((a,b)=>a+b.sold,0);
 const salesIds=new Set(sales.filter(s=>Date.parse(s.created_at)>=Date.now()-days*86400000).map(s=>s.id));
 const revenue=sales.filter(s=>salesIds.has(s.id)).reduce((n,s)=>n+Number(s.total||0),0);
 const costMap=new Map(costs.map(x=>[x.product_id,Number(x.avg_unit_cost)]));
 const lostMargin=data.filter(x=>{
  const cost=costMap.get(x.product.id),price=Number(x.product.selling_price);
  return cost>0&&price>0&&(price-cost)/price<.15;
 });
 return {data,sold,revenue,low:data.filter(x=>x.urgency!=='ok'),slow:data.filter(x=>x.sold===0&&x.available>0),
  top:[...data].sort((a,b)=>b.sold-a.sold).slice(0,5),lostMargin};
}
export function parseCSV(text){
 const raw=str(text).replace(/^\uFEFF/,'');const rows=[];let cell='',line=[],quoted=false;
 for(let i=0;i<raw.length;i++){
  const c=raw[i];if(c==='"'){
   if(quoted&&raw[i+1]==='"'){cell+='"';i++}else quoted=!quoted;
  }else if(c===','&&!quoted){line.push(cell);cell='';}
  else if((c==='\n'||c==='\r')&&!quoted){if(c==='\r'&&raw[i+1]==='\n')i++;line.push(cell);rows.push(line);line=[];cell='';}
  else cell+=c;
 }
 if(quoted)throw Error('CSV contains an unclosed quotation mark.');
 if(cell||line.length){line.push(cell);rows.push(line);}
 if(rows.length>501)throw Error('Upload at most 500 rows per batch.');
 if(!rows.length)return [];
 const head=rows.shift().map(x=>normal(x).replace(/\s/g,'_'));
 if(!head.includes('sku')&&!head.includes('barcode'))throw Error('CSV must include SKU or barcode to identify exact catalog items.');
 const allowed=new Set(['sku','barcode','brand','pack_size','description','category','name','image_url']);
 if(head.some(x=>!allowed.has(x)))throw Error('Unsupported CSV column. Pricing and inventory are never imported through this editor.');
 return rows.filter(row=>row.some(str)).map(row=>Object.fromEntries(head.map((h,i)=>[h,str(row[i])]))); 
}
export function previewBulkRows(rows,products=[]){
 const allowed=['brand','pack_size','description','category','name','image_url'];
 return rows.map((row,index)=>{
  const matches=products.filter(p=>p.active!==false&&(
   (row.sku&&p.sku===row.sku)||(row.barcode&&p.barcode===row.barcode)));
  if(matches.length!==1)return {index,status:'unmatched',row};
  const product=matches[0],changes={};
  for(const key of allowed)if(str(row[key])&&str(row[key])!==str(product[key])){
   if(key==='name'&&row.name.length<3||key==='image_url'&&!/^https:\/\/[^\s]+$/.test(row.image_url))continue;
   changes[key]=str(row[key]).slice(0,key==='description'?400:180);
  }
  return {index,status:Object.keys(changes).length?'ready':'unchanged',product,changes,row};
 });
}
export function printLabelHtml(products=[]){
 const escape=s=>str(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 return '<!doctype html><html><head><meta charset="utf-8"><title>Shelf labels</title>'+
  '<style>body{font:14px Arial;display:flex;flex-wrap:wrap;gap:8px;padding:10mm}.label{border:1px solid #444;width:55mm;height:30mm;box-sizing:border-box;padding:3mm;break-inside:avoid}.price{font-size:24px;font-weight:800}.sku{font-size:9px}@media print{button{display:none}}</style></head>'+
  '<body>'+products.map(p=>'<article class="label"><strong>'+escape(p.name)+'</strong><p class="price">'+
  peso(p.selling_price)+'</p><span class="sku">'+escape(p.sku||'')+(p.barcode?' · '+escape(p.barcode):'')+'</span></article>').join('')+
  '<script>window.addEventListener("load",()=>window.print())<\/script></body></html>';
}
