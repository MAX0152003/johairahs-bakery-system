/** V68: non-destructive Saved Scan -> approved catalog barcode copy.
 * A source barcode is NEVER enough by itself. Require a valid GTIN, identical
 * sellable package, strong product-label agreement and one unique target.
 * Names and approved prices are never overwritten from unreviewed scan data.
 */
import {barcodeEquivalent,canonicalPack,stripProductPack,validGtin,tokens} from './product-tools.js';
const normal=value=>tokens(value).join(' ');
const significant=value=>[...new Set(tokens(stripProductPack(value)).filter(x=>x.length>=3))];
const factsSources=new Set(['Open Food Facts','Open Products Facts','Open Beauty Facts','Open Pet Food Facts']);
export function candidateFusionMatch(job,ref,product){
 const barcode=String(job?.barcode||'').trim();
 if(!validGtin(barcode)||!validGtin(ref?.code)||!barcodeEquivalent(barcode,ref.code)||
   !factsSources.has(String(ref.source||''))||!product||product.active===false||product.merged_into||
   String(product.barcode||'').trim())return null;
 const sourcePack=canonicalPack(ref.quantity||ref.product_name||job.hint);
 const approvedPack=canonicalPack(product.pack_size||product.name);
 if(!sourcePack||!approvedPack||sourcePack!==approvedPack)return null;
 const knownBrand=normal(product.brand),sourceBrand=normal(String(ref.brands||'').split(',')[0]);
 if(knownBrand&&sourceBrand&&knownBrand!==sourceBrand)return null;
 const approvedName=significant(product.name);
 const refName=significant(ref.product_name);
 if(refName.length<2||approvedName.length<2)return null;
 const approvedWords=new Set(approvedName),refWords=new Set(refName);
 const common=refName.filter(x=>approvedWords.has(x)).length;
 const forward=common/refName.length,reverse=common/approvedName.length;
 // A truncated internet entry may omit descriptive words but cannot disagree
 // on flavor or variant tokens. At least 3 shared words required.
 if(common<3||forward<.84||reverse<.66)return null;
 if(knownBrand&&!sourceBrand&&!refWords.includes(knownBrand)&&!approvedWords.includes(knownBrand))
  return null;
 return {product,barcode,source:'exact_gtin_name_pack',score:Math.round((forward+reverse)*50),
  evidence:{source:String(ref.source||''),source_url:String(ref.source_url||''),
    product_name:String(ref.product_name||''),quantity:String(ref.quantity||'')}};
}
export function uniqueCatalogFusion(job,references,products){
 const hits=[];
 for(const reference of Array.isArray(references)?references:[])
  for(const product of Array.isArray(products)?products:[]){
   const match=candidateFusionMatch(job,reference,product);
   if(match)hits.push(match);
  }
 const byId=new Map();
 for(const hit of hits)if(!byId.has(hit.product.id)||byId.get(hit.product.id).score<hit.score)
  byId.set(hit.product.id,hit);
 return byId.size===1?[...byId.values()][0]:null;
}
