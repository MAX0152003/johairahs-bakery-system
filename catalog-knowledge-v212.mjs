// Read-only quality check of the current approved catalog. Never modifies a record.
import {validGtin,canonicalPack} from './product-tools.js';
const text=v=>String(v??'').trim();
const https=v=>{try{return new URL(text(v)).protocol==='https:'}catch{return false}};
export const KNOWLEDGE_FIELDS=Object.freeze([
 {key:'identity',label:'Name / SKU',required:true},
 {key:'barcode',label:'Valid barcode',required:false},
 {key:'brand',label:'Brand',required:false},
 {key:'pack',label:'Package size / unit',required:false},
 {key:'category',label:'Category',required:true},
 {key:'image',label:'Product photo',required:false},
 {key:'source',label:'Photo source',required:false},
 {key:'metadata',label:'Metadata evidence',required:false}
]);
export function inspectProductKnowledge(p){
 const issues=[];
 if(!text(p.name)||!text(p.sku))issues.push('identity');
 // Bulk goods, bakery items and internal SKUs may legitimately have no GTIN.
 if(!text(p.barcode))issues.push('barcode_missing');
 else if(!validGtin(p.barcode))issues.push('barcode_unverified');
 if(!text(p.brand))issues.push('brand');
 if(!canonicalPack(p.pack_size||p.name)&&!text(p.pack_size))issues.push('pack');
 if(!text(p.category)||/^(other|others|uncategorized|unknown)$/i.test(text(p.category)))issues.push('category');
 if(!https(p.image_url))issues.push('image');
 else if(!p.image_url_locked&&!https(p.image_source_url))issues.push('source');
 if(!text(p.metadata_source)&&!https(p.metadata_source_url))issues.push('metadata');
 return issues;
}
export function catalogKnowledgeAudit(products=[]){
 const rows=products.filter(p=>p&&p.id&&p.active!==false&&!p.merged_into).map(p=>({id:String(p.id),name:text(p.name)||'Unnamed product',issues:inspectProductKnowledge(p)}));
 const counts={identity:0,barcode_missing:0,barcode_unverified:0,brand:0,pack:0,category:0,image:0,source:0,metadata:0};
 for(const row of rows)for(const issue of row.issues)counts[issue]++;
 const focus=['identity','category','image','source','barcode_unverified'];
 const priority=rows.filter(r=>r.issues.some(i=>focus.includes(i))).sort((a,b)=>b.issues.filter(i=>focus.includes(i)).length-a.issues.filter(i=>focus.includes(i)).length||b.issues.length-a.issues.length||a.name.localeCompare(b.name));
 return {total:rows.length,priorityCount:priority.length,counts,priority:priority.slice(0,10)};
}
export const knowledgeIssueLabel=Object.freeze({identity:'Name / SKU',barcode_missing:'No barcode',barcode_unverified:'Non-GTIN barcode',brand:'Brand',pack:'Pack size',category:'Category',image:'Photo',source:'Photo source',metadata:'Metadata evidence'});
