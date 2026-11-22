/* V65: conservative identity checks shared by scans, staff estimates and catalog UI.
 * Never merge price or inventory. A unique verified barcode wins. Name-based
 * cleanup needs exact product identity, brand compatibility and package size.
 */
import {validGtin,barcodeEquivalent,canonicalPack,stripProductPack} from './product-tools.js';
export const normalizedIdentity=value=>String(value??'').toLowerCase().normalize('NFKD')
 .replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
export const normalizedTitle=value=>normalizedIdentity(stripProductPack(value));
export const packageIdentity=item=>canonicalPack(item?.pack_size||item?.quantity||item?.name||item?.product_name||'');
export const normalizedBrand=item=>normalizedIdentity(String(item?.brand||item?.brands||'').split(',')[0]);
const active=product=>product&&product.active!==false&&!product.merged_into;
export function approvedCatalogMatch(ref,catalog=[]){
 if(!ref||!Array.isArray(catalog))return null;
 const code=String(ref.barcode||ref.code||'').trim();
 const items=catalog.filter(active);
 const psize=packageIdentity(ref);
 if(validGtin(code)){
  const exact=items.filter(p=>validGtin(p.barcode)&&barcodeEquivalent(code,p.barcode)&&
   (!psize||!packageIdentity(p)||packageIdentity(p)===psize));
  if(exact.length===1)return exact[0];
  if(exact.length>1)return null;
 }
 const name=normalizedTitle(ref.product_name||ref.name);
 const brand=normalizedBrand(ref);
 if(name.length<5||!psize)return null;
 const choices=items.filter(p=>{
  const actualPack=packageIdentity(p);
  if(!actualPack||actualPack!==psize)return false;
  if(normalizedTitle(p.name)!==name)return false;
  if(validGtin(code)&&validGtin(p.barcode)&&!barcodeEquivalent(code,p.barcode))return false;
  const pb=normalizedBrand(p);
  if(brand&&pb&&brand!==pb)return false;
  // A name missing the recorded brand is not enough to infer identity.
  if(!brand&&pb&&name!==pb&&!name.startsWith(pb+' '))return false;
  return true;
 });
 return choices.length===1?choices[0]:null;
}
export function approvedScanMatch(scan,catalog=[]){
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
export function duplicateIdentity(a,b){
 const p1=packageIdentity(a),p2=packageIdentity(b);
 if(p1&&p2&&p1!==p2)return null; // different variants are not duplicates
 const n1=normalizedTitle(a?.name),n2=normalizedTitle(b?.name);
 const b1=normalizedBrand(a),b2=normalizedBrand(b);
 if(b1&&b2&&b1!==b2)return null;
 const c1=String(a?.barcode||''),c2=String(b?.barcode||'');
 const bothCodes=validGtin(c1)&&validGtin(c2);
 const codeMatch=bothCodes&&barcodeEquivalent(c1,c2);
 const exactName=n1&&n1===n2;
 if(codeMatch)return {confidence:'exact barcode',canMerge:Boolean(p1&&p2&&exactName)};
 if(!p1||!p2||!exactName)return null;
 return {confidence:bothCodes?'same label · different barcodes':'same label · same pack',
  canMerge:!bothCodes||barcodeEquivalent(c1,c2),barcodeConflict:bothCodes&&!barcodeEquivalent(c1,c2)};
}
