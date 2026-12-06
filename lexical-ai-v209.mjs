// Local-only typo and prefix search. The existing catalog remains the authority.
export const LEXICAL_URLS=Object.freeze(['https://esm.sh/minisearch@7.2.0?bundle','https://esm.sh/fuse.js@7.1.0?bundle']);
let loaded=null;
export async function loadLexical(){
 if(!loaded)loaded=Promise.allSettled(LEXICAL_URLS.map(url=>import(url))).then(([m,f])=>({MiniSearch:m.status==='fulfilled'?m.value.default:null,Fuse:f.status==='fulfilled'?f.value.default:null}));
 return loaded;
}
const norm=s=>String(s||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function explicitPack(s){
 return (String(s||'').match(/\b\d+(?:\.\d+)?\s*(?:kg|g|ml|l|pcs?|packs?|pieces?)\b/gi)||[]).map(x=>x.toLowerCase().replace(/\s/g,''));
}
export function safeLexicalCandidates(query,items){
 const q=String(query||'').trim();
 if(q.length<3||!/[\p{L}]{2}/u.test(q)||/^\d[\d\s-]*$/.test(q)||/\d{5,}/.test(q))return [];
 const pack=explicitPack(q);
 return items.filter(x=>x?.id&&typeof x.label==='string'&&pack.every(p=>explicitPack(x.label).includes(p)));
}
function grams(s){const q=' '+norm(s)+' ',out=new Set();for(let i=0;i+2<q.length;i++)out.add(q.slice(i,i+3));return out}
function dice(a,b){let n=0;for(const x of a)if(b.has(x))n++;return 2*n/Math.max(1,a.size+b.size)}
export function builtInLexical(q,items){
 const target=grams(q);return safeLexicalCandidates(q,items).map(x=>({id:x.id,score:dice(target,grams(x.label))})).filter(x=>x.score>=.48).sort((a,b)=>b.score-a.score).slice(0,5);
}
export async function lexicalSuggestions(q,items,engines=null){
 const safe=safeLexicalCandidates(q,items);if(!safe.length)return [];
 const libs=engines||await loadLexical(),scores=new Map();
 const add=(id,score)=>{if(safe.some(x=>x.id===id)&&Number.isFinite(score))scores.set(id,Math.max(scores.get(id)||0,score))};
 try{if(libs.MiniSearch){const ix=new libs.MiniSearch({fields:['label'],storeFields:['label']});ix.addAll(safe);const hits=ix.search(q,{prefix:true,fuzzy:0.2,combineWith:'AND'});for(let i=0;i<Math.min(5,hits.length);i++)add(hits[i].id,.9-i*.07);}}catch{}
 try{if(libs.Fuse){const ix=new libs.Fuse(safe,{keys:['label'],threshold:.32,ignoreLocation:true,includeScore:true,minMatchCharLength:3});for(const hit of ix.search(q,{limit:5}))add(hit.item.id,1-hit.score);}}catch{}
 for(const hit of builtInLexical(q,safe))add(hit.id,hit.score);
 return [...scores].map(([id,score])=>({id,score})).sort((a,b)=>b.score-a.score).slice(0,5);
}
