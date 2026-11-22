/** V61 offline-safe catalog metadata inference, grounded in the Owner-provided brand directory.
 * No fabricated barcode, name, selling price, stock, or guessed package size.
 * Official product names require a validated public structured barcode reference.
 */
export const textNorm=value=>String(value??'').normalize('NFKD').toLowerCase()
 .replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const value=v=>String(v??'').trim();
const common=new Set(['tawas','katol','winner','holiday','smart','master','extra','absolute','summit','magic','pride','tender','jolly']);
const normalizePackUnit=unit=>({
 grams:'g',gram:'g',kilogram:'kg',kilograms:'kg',milliliter:'ml',milliliters:'ml',
 millilitre:'ml',millilitres:'ml',liter:'l',liters:'l',litre:'l',litres:'l',
 piece:'pcs',pieces:'pcs',pc:'pcs',sachet:'sachets'
 })[unit]||unit;
export function packFromProductName(name){
 const raw=value(name);
 if(!raw)return '';
 const r=/\b(?:(\d{1,3})\s*[x×]\s*)?(\d{1,5}(?:[.,]\d{1,3})?)\s*(kg|kilograms?|g|grams?|mg|ml|milliliters?|millilitres?|l|liters?|litres?|pcs?|pieces?|sachets?)\b/gi;
 const found=[...raw.matchAll(r)];
 if(found.length!==1)return '';
 const x=found[0];
 const unit=normalizePackUnit(x[3].toLowerCase());
 const size=x[2].replace(',','.');
 const count=x[1]===undefined?1:Number(x[1]);
 if(!Number.isFinite(Number(size))||Number(size)<=0||count<1||count>100)return '';
 if((unit==='kg'&&Number(size)>200)||(unit==='g'&&Number(size)>300000)||
  (unit==='l'&&Number(size)>500)||(unit==='ml'&&Number(size)>500000))return '';
 return count===1?size+unit:count+' x '+size+unit;
}
export function curatedBrandCandidate(product,references=[]){
 const name=textNorm(product?.name),known=textNorm(product?.brand);
 if(!name||!Array.isArray(references))return null;
 const matches=[];
 for(const row of references){
  const brand=value(row?.brand),line=value(row?.product_line);
  const normalized=textNorm(brand),productLine=textNorm(line);
  if(!normalized||common.has(normalized)||normalized.length<4)continue;
  // Only exact product-name prefixes; a substring in a flavour or ingredient
  // is not enough evidence to set a brand.
  const branded=name===normalized||name.startsWith(normalized+' ');
  // Product-line-only inference requires a distinctive registered line and
  // at least 5 normalized characters; prevents "Original", "Adult", etc.
  const byLine=productLine.length>=5&&!common.has(productLine)&&
   (name===productLine||name.startsWith(productLine+' '));
  if(!branded&&!byLine)continue;
  matches.push({brand,match:branded?'brand':'line',strength:(branded?200:100)+(branded?normalized:productLine).length});
 }
 if(!matches.length)return null;
 matches.sort((a,b)=>b.strength-a.strength||a.brand.localeCompare(b.brand));
 const first=matches[0];
 if(matches.some(x=>x.strength===first.strength&&textNorm(x.brand)!==textNorm(first.brand)))return null;
 if(!known)return first;
 const currentCanonical=textNorm(first.brand);
 // Correct recognized legal-entity manufacturer text only if the item name
 // itself clearly shows the consumer-facing brand.
 if(known!==currentCanonical&&first.match==='brand'&&
  known.startsWith(currentCanonical+' ')&&
  /\b(?:services|corporation|company|inc|ltd|limited|sa nv|s a)\b/.test(known))return first;
 return null;
}
export function inferredCatalogPatch(product,references=[]){
 const patch={},evidence=[];
 if(!product||product.active===false||product.merged_into)return {patch,evidence};
 const candidate=curatedBrandCandidate(product,references);
 if(candidate){
  patch.brand=candidate.brand;
  evidence.push('Owner-provided brand directory · '+candidate.match);
 }
 if(!value(product.pack_size)){
  const size=packFromProductName(product.name);
  if(size){
   patch.pack_size=size;
   evidence.push('Explicit single size on product label');
  }
 }
 return {patch,evidence};
}
export function needsCatalogAudit(product){
 if(!product||product.active===false||product.merged_into)return false;
 return !value(product.brand)||!value(product.pack_size)||!value(product.barcode)||
  !value(product.image_url)||!value(product.description)||
  !value(product.metadata_source)||(!product.category_manual&&
    (product.category==='Other'||!value(product.category)));
}
