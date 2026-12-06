/* V65: conservative identity checks shared by scans, staff estimates and catalog UI.
 * Never merge price or inventory. A unique verified barcode wins. Name-based
 * cleanup needs exact product identity, brand compatibility and package size.
 */
import {validGtin,barcodeEquivalent,canonicalPack,stripProductPack} from './product-tools.js';
import {barcodePackConflict,knownPackBarcode} from './catalog-reconcile-v260.mjs';
export const normalizedIdentity=value=>String(value??'').toLowerCase().normalize('NFKD')
 .replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export const normalizedTitle=value=>normalizedIdentity(stripProductPack(value));
export const packageIdentity=item=>[item?.pack_size,item?.quantity,item?.name,item?.product_name].map(canonicalPack).find(Boolean)||'';
export const normalizedBrand=item=>normalizedIdentity(String(item?.brand||item?.brands||'').split(',')[0]);
const active=product=>product&&product.active!==false&&!product.merged_into;
export function approvedCatalogMatch(ref,catalog=[]){
 if(!ref||!Array.isArray(catalog))return null;
 const code=String(ref.barcode||ref.code||'').trim();
 const items=catalog.filter(active).filter(p=>!barcodePackConflict(p));
 if(knownPackBarcode(code)&&packageIdentity(ref)&&packageIdentity(ref)!==knownPackBarcode(code))return null;
 const psize=packageIdentity(ref);
 if(validGtin(code)){
  const exact=items.filter(p=>validGtin(p.barcode)&&barcodeEquivalent(code,p.barcode)&&
   (!psize||!packageIdentity(p)||packageIdentity(p)===psize));
  if(exact.length===1)return exact[0];
  if(exact.length>1)return null;
 }
 const name=normalizedTitle(ref.product_name||ref.name);
 const brand=normalizedBrand(ref);
 if(name.length<5)return null;
 if(!psize){const exact=items.filter(p=>normalizedTitle(p.name)===name&&brand&&normalizedBrand(p)===brand&&(!code||!p.barcode||barcodeEquivalent(code,p.barcode)));return exact.length===1&&validGtin(code)&&barcodeEquivalent(code,exact[0].barcode)?exact[0]:null;}
 const choices=items.filter(p=>{
  const actualPack=packageIdentity(p);
  if(!actualPack||actualPack!==psize)return false;
  const approvedNames=[p.name,...(Array.isArray(p.aliases)?p.aliases:[])];
  const sameApprovedName=approvedNames.some(label=>normalizedTitle(label)===name);
  // Only treat Royal Mismo as Royal Tru-Orange when the photographed/verified
  // scanned barcode belongs to the same 290 mL retail variant.
  const royalMismo=normalizedIdentity(p.name)==='royal mismo' &&
   normalizedIdentity(p.brand||'royal')==='royal' &&
   actualPack===canonicalPack('290 ml') &&
   /^royal\b/.test(name) && /\b(?:tru orange|orange)\b/.test(name) &&
   !/\b(?:zero|diet|sugar free|lemon|swakto)\b/.test(name);
  if(!sameApprovedName&&!royalMismo)return false;
  if(validGtin(code)&&validGtin(p.barcode)&&!barcodeEquivalent(code,p.barcode))return false;
  const pb=normalizedBrand(p);
  if(brand&&pb&&brand!==pb)return false;
  // A name missing the recorded brand is not enough to infer identity.
  if(!brand&&pb&&name!==pb&&!name.startsWith(pb+' ')&&!royalMismo)return false;
  return true;
 });
 return choices.length===1?choices[0]:null;
}
export function approvedScanMatch(scan,catalog=[]){
 const linked=scan?.product_id&&catalog.find(p=>active(p)&&p.id===scan.product_id);
 if(linked)return linked;
 const known=approvedCatalogMatch({code:scan?.barcode},catalog);
 if(known)return known;
 const candidates=Array.isArray(scan?.candidates)?scan.candidates:[];
 const found=new Map();
 for(const ref of candidates){
  // Never infer an approved item from an unrelated online barcode result.
  if(!validGtin(ref?.code)||!barcodeEquivalent(ref.code,scan?.barcode))continue;
  const item=approvedCatalogMatch(ref,catalog);
  if(item)found.set(item.id,item);
 }
 return found.size===1?[...found.values()][0]:null;
}
const coreTitle=(name,brand)=>{
 let title=normalizedTitle(name).split(' ');
 const prefixes=normalizedBrand({brand}).split(' ');
 if(prefixes.length&&prefixes.every((part,index)=>title[index]===part)){
  const trimmed=title.slice(prefixes.length);
  if(trimmed.some(word=>!['sachet','sachets','powder','powdered','pack','single','piece','pieces','pcs','pouch'].includes(word)))title=trimmed;
 }
 return title.filter(word=>!['sachet','sachets','powder','powdered','pack','single','piece','pieces','pcs','pouch'].includes(word)).join(' ');
};
export function duplicateIdentity(a,b){
 const p1=packageIdentity(a),p2=packageIdentity(b);
 if(p1&&p2&&p1!==p2)return null; // Never flag different package sizes as duplicates
 const n1=normalizedTitle(a?.name),n2=normalizedTitle(b?.name);
 const b1=normalizedBrand(a),b2=normalizedBrand(b);
 const c1=String(a?.barcode||''),c2=String(b?.barcode||'');
 const bothCodes=Boolean(c1&&c2);
 const codeMatch=bothCodes&&validGtin(c1)&&validGtin(c2)&&barcodeEquivalent(c1,c2);
 const exactName=n1&&n1===n2;
 const relatedBrands=!b1||!b2||b1===b2||
  ((n1.includes(b2)||n2.includes(b1))&&
   (n1.includes(b1)||n2.includes(b2)));
 if(codeMatch)return {confidence:'exact barcode',
  canMerge:Boolean(p1&&p2&&exactName&&relatedBrands)};
 if(!relatedBrands)return null;
 if(!p1||!p2){const sameImage=Boolean(a?.image_url&&a.image_url===b?.image_url),samePrice=Number(a?.selling_price)===Number(b?.selling_price);if(exactName&&b1&&b1===b2&&samePrice){const conflict=barcodePackConflict(a)||barcodePackConflict(b)||Boolean(c1&&c2&&!codeMatch);return {confidence:conflict?'Barcode packaging conflict':'Same label · missing package evidence',canMerge:false,barcodeConflict:conflict,automaticEligible:!conflict&&sameImage&&Boolean(p1)!==Boolean(p2)&&Boolean(c1)!==Boolean(c2)};}return null;}
 if(exactName)return {confidence:bothCodes?'same label · different barcodes':'same label · same pack',
  canMerge:!bothCodes,barcodeConflict:bothCodes};
 const core1=coreTitle(a?.name,b1),core2=coreTitle(b?.name,b2);
 if(!core1||core1!==core2||core1.length<4)return null;
 // Same core title and size can reveal missed duplicates such as MILO
 // sachets, but conflicting or incomplete evidence must be reviewed before
 // stock/price/history are ever merged.
 return {confidence:'related label · same pack',canMerge:false,
  barcodeConflict:bothCodes,
  needsVariantReview:true};
}
