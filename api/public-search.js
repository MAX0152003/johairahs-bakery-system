'use strict';
const {FREE_AI_ONLY}=require('./free-ai-policy.js');
// Third-party references only. No result from this endpoint is an approved store price.
const cache = new Map();
const keywordSearchTimes=[];
const pinoyDocument={markup:'',expires:0};
const PINOY_URL = 'https://pinoynegosyo.net/sari-sari-store-price-list-1632.html';
const DATE_PINOY = ''; // Publication date not independently verified; never invent freshness.
const HEADERS = {Accept: 'application/json', 'User-Agent': 'JohairahsBakery/0.6 (https://johairahs-bakery-system.vercel.app; price reference search)'};
const clean = (v,max=180) => String(v??'').replace(/[\x00-\x1F\x7F]/g,'').trim().slice(0,max);
const norm = s => clean(s,500).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const httpsUrl = s => /^https:\/\/[^\s]+$/i.test(String(s||'')) ? String(s).slice(0,600) : '';
const money = v => {const n=Number(v);return Number.isFinite(n)&&n>0&&n<200000 ? Math.round(n*100)/100:null;};
const sameBarcode=(a,b)=>{const x=String(a||''),y=String(b||'');if(x===y&&/^\d{8,14}$/.test(x))return true;if(!/^(?:\d{12}|\d{13}|\d{14})$/.test(x)||!/^(?:\d{12}|\d{13}|\d{14})$/.test(y))return false;return x.padStart(14,'0')===y.padStart(14,'0')};
const firstSize = s => clean(String(s||'').match(/\b\d+(?:[.,]\d+)?\s?(?:kg|g|grams?|mg|ml|l|liters?|oz|pcs?|pieces?|sachets?)\b/i)?.[0]||'',40);
const packKey=s=>{const m=String(s||'').match(/(\d+(?:\.\d+)?)\s*(kg|ml|l|g|pcs|pc|pieces)\b/i);if(!m)return '';let n=Number(m[1]),unit=m[2].toLowerCase();if(unit==='kg'){n*=1000;unit='g'}else if(unit==='l'){n*=1000;unit='ml'}else if(unit==='pc'||unit==='pieces')unit='pcs';return String(n)+unit};
const getJSON = async (url,ms=6500,headers=HEADERS) => {const r=await fetch(url,{headers,signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error('source_'+r.status);return r.json()};
const getHTML = async (url,ms=4800)=>{const r=await fetch(url,{headers:{'User-Agent':HEADERS['User-Agent'],Accept:'text/html'},signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error('html_'+r.status);return r.text()};
function score(name,q){const n=norm(name),s=norm(q);if(!n||!s)return 0;if(packKey(q)&&packKey(name)&&packKey(q)!==packKey(name))return 0;const terms=s.split(' ').filter(t=>t.length>=2);if(!terms.length)return 0;const words=n.split(' ');const matched=terms.filter(t=>words.some(w=>w===t||(t.length>=4&&w.startsWith(t)))).length;if(matched<Math.max(1,Math.ceil(terms.length*.7)))return 0;return (matched===terms.length?80:0)+(n===s?100:0)+(n.startsWith(s)?60:0)+(n.includes(s)?30:0)+matched*12;}
function decodeHTML(s){return String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#039;|&#39;/gi,"'").replace(/&#8369;/g,'₱').replace(/&[a-z]+;/gi,' ').replace(/\s+/g,' ').trim();}
function parsePinoyPriceList(markup,q){
 const records=[];const rows=String(markup||'').match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)||[];
 for(const row of rows){
  const cells=[...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m=>decodeHTML(m[1]));
  if(cells.length<4||!score(cells[0],q))continue;
  // Published list: Product | Pack Qty | Wholesale Cost | Suggested SRP | Notes.
  const raw=cells[3].replace(/[₱,\s]/g,'');const p=money(raw);
  if(!p)continue;
  const size=firstSize(cells[0]);
  records.push({code:'',product_name:clean(cells[0]),brands:'',quantity:size,image_url:'',image_front_small_url:'',source:'PinoyNegosyo',source_url:PINOY_URL,public_price:{price:p,currency:'PHP',date:DATE_PINOY,kind:'suggested',source:'PinoyNegosyo',source_url:PINOY_URL,price_per:'UNIT'}});
 }
 return records.sort((a,b)=>score(b.product_name,q)-score(a.product_name,q)).slice(0,8);
}
async function pinoy(q){try{if(pinoyDocument.expires<Date.now()){pinoyDocument.markup=await getHTML(PINOY_URL);pinoyDocument.expires=Date.now()+15*60*1000}return parsePinoyPriceList(pinoyDocument.markup,q)}catch{return []}}
async function foodFacts(q){
 const numeric=/^\d{8,14}$/.test(q);
 const fields='code,product_name,generic_name,brands,quantity,categories,image_front_small_url,image_url,ingredients_text,allergens,labels,last_modified_t';
 const sources=[
  {source:'Open Food Facts',host:'https://world.openfoodfacts.org'},
  {source:'Open Beauty Facts',host:'https://world.openbeautyfacts.org'},
  {source:'Open Products Facts',host:'https://world.openproductsfacts.org'}
 ];
 const results=await Promise.allSettled(sources.map(async source=>{
  const url=numeric
   ?source.host+'/api/v2/product/'+encodeURIComponent(q)+'.json?fields='+fields
   :source.host+'/cgi/search.pl?action=process&search_simple=1&json=1&search_terms='+encodeURIComponent(q)+'&page_size=20&fields='+fields;
  const data=await getJSON(url,5200);
  const products=numeric?(data.product?[data.product]:[]):(Array.isArray(data.products)?data.products:[]);
  return products.filter(p=>p?.product_name&&(numeric?sameBarcode(p.code,q):score(p.product_name+' '+(p.brands||''),q)>0))
   .map(p=>({code:clean(p.code,20),product_name:clean(p.product_name),brands:clean(p.brands,100),quantity:clean(p.quantity,48),description:clean(p.generic_name,300),categories:clean(p.categories,150),image_url:httpsUrl(p.image_url),image_front_small_url:httpsUrl(p.image_front_small_url),source:source.source,source_url:/^\d+$/.test(p.code||'')?source.host+'/product/'+p.code:'',public_price:null,
      source_facts:{ingredients:clean(p.ingredients_text,340),allergens:clean(p.allergens,170),labels:clean(p.labels,140),source_updated_at:Number.isFinite(Number(p.last_modified_t))&&Number(p.last_modified_t)>0&&Number(p.last_modified_t)<4102444800?new Date(Number(p.last_modified_t)*1000).toISOString():null},
      information_quality:'Community-supplied data · check original package',retrieved_at:new Date().toISOString()}));
 }));
 const raw=results.flatMap(result=>result.status==='fulfilled'?result.value:[]);
 return raw.sort((a,b)=>score(b.product_name+' '+(b.brands||''),q)-score(a.product_name+' '+(a.brands||''),q)).slice(0,25);
}
async function openPrice(code){
 if(!/^\d{8,14}$/.test(code))return null;
 try{const data=await getJSON(`https://prices.openfoodfacts.org/api/v1/prices?product_code=${encodeURIComponent(code)}&currency=PHP&size=12`,3900);
 const rows=(Array.isArray(data.items)?data.items:[]).filter(x=>x?.currency==='PHP'&&money(x.price)&&!x.duplicate_of&&/^\d{4}-\d\d-\d\d$/.test(String(x.date||'')))
 .sort((a,b)=>String(b.date).localeCompare(String(a.date)));if(!rows.length)return null;
 const r=rows[0];return {price:money(r.price),currency:'PHP',date:clean(r.date,15),kind:'observed',source:'Open Prices',source_url:`https://prices.openfoodfacts.org/app/prices?product_code=${code}`,price_per:clean(r.price_per||'UNIT',20),location:clean(r.location?.osm_display_name||r.location?.osm_name||'',90)};
 }catch{return null}
}
function parseSnippetPrice(text){
 const m=String(text||'').match(/(?:₱|PHP\s*)(\d{1,5}(?:,\d{3})*(?:\.\d{1,2})?)/i);
 return m?money(m[1].replace(/,/g,'')):null;
}
async function brave(q){
 if(!process.env.BRAVE_SEARCH_API_KEY)return [];
 try{const url='https://api.search.brave.com/res/v1/web/search?'+new URLSearchParams({q:q+' price Philippines ₱ '+new Date().getFullYear()+' grocery',country:'PH',search_lang:'en',count:'6'});
 const data=await getJSON(url,5400,{'x-subscription-token':process.env.BRAVE_SEARCH_API_KEY,Accept:'application/json'});
 return (data.web?.results||[]).filter(x=>httpsUrl(x.url)&&score(x.title+' '+x.description,q)>0).slice(0,5).map(x=>{
  const price=parseSnippetPrice(x.description);
  return {code:'',product_name:clean(x.title,125),brands:'',quantity:firstSize(x.title),image_url:httpsUrl(x.thumbnail?.src),image_front_small_url:'',source:'Brave web search',source_url:httpsUrl(x.url),public_price:price?{price,currency:'PHP',date:clean(x.page_age||'',24),kind:'snippet',source:'Brave web snippet',source_url:httpsUrl(x.url),price_per:'UNIT'}:null};
 });}catch{return []}
}
async function geminiSearch(q){
 if(!process.env.GEMINI_API_KEY)return [];
 try{
  const prompt=`Search Google for Philippine retail prices of EXACT packaged product: "${q}". Prefer trustworthy 2026 seller product listings. Answer with at most 3 lines formatted as: product name | pack size | price PHP number or NA | date YYYY-MM-DD or NA | exact source URL. Do not invent or calculate a price. If source lacks pack size or price use NA. Only relevant identical variants.`;
  const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],tools:[{google_search:{}}],generationConfig:{temperature:0,maxOutputTokens:650}}),signal:AbortSignal.timeout(11000)});
  if(!r.ok)return [];const data=await r.json();const candidate=data.candidates?.[0];const grounding=(candidate?.groundingMetadata?.groundingChunks||[]).map(x=>x.web?.uri).filter(httpsUrl);
  if(!grounding.length)return []; // Only display search-grounded results when citations exist.
  const text=candidate.content?.parts?.map(x=>x.text||'').join('\n')||'';
  return text.split('\n').slice(0,10).map(line=>{const parts=line.replace(/^[-*\d.)\s]+/,'').split('|').map(x=>x.trim());if(parts.length<5||!score(parts[0],q))return null;
  const url=httpsUrl(parts[4]);if(!url)return null;
  // Never claim an AI-extracted price is independently checked; denote as AI reference.
  const p=money(parts[2]);return {code:'',product_name:clean(parts[0]),brands:'',quantity:clean(parts[1],40),image_url:'',image_front_small_url:'',source:'Google Search via Gemini',source_url:url,public_price:p?{price:p,currency:'PHP',date:/^\d{4}-\d\d-\d\d$/.test(parts[3])?parts[3]:'',kind:'ai_reference',source:'Gemini Google Search',source_url:url,price_per:'UNIT'}:null};
  }).filter(Boolean).slice(0,3);
 }catch{return []}
}
async function openAISearch(q){
 if(!process.env.OPENAI_API_KEY)return [];
 try{
  const prompt=`Use web search to find online Philippine peso retail prices for EXACT product "${q}" and its pack size. Prefer dated retailer listings within 60 days of today. Provide at most 3 rows each in the format name | pack size | numeric PHP price or NA | YYYY-MM-DD or NA | full matching source URL. Do not invent prices or weight. No discussion.`;
  const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.OPENAI_API_KEY},body:JSON.stringify({model:process.env.OPENAI_SEARCH_MODEL||'gpt-4.1-mini',tools:[{type:'web_search'}],input:prompt,max_output_tokens:500}),signal:AbortSignal.timeout(12500)});
  if(!r.ok)return [];const data=await r.json();const texts=data.output?.flatMap(x=>x.content||[]).filter(x=>x.type==='output_text')||[];
  const citations=texts.flatMap(x=>x.annotations||[]).filter(x=>x.type==='url_citation').map(x=>httpsUrl(x.url)).filter(Boolean);
  if(!citations.length)return [];
  return texts.map(x=>x.text||'').join('\n').split('\n').slice(0,10).map(line=>{
   const parts=line.replace(/^[-*\d.)\s]+/,'').split('|').map(t=>t.trim());if(parts.length<5||!score(parts[0],q))return null;
   const url=httpsUrl(parts[4]);if(!url||!citations.some(c=>c===url||c.startsWith(url)||url.startsWith(c)))return null;
   const price=money(parts[2]);return {code:'',product_name:clean(parts[0]),brands:'',quantity:clean(parts[1],40),image_url:'',image_front_small_url:'',source:'OpenAI web search',source_url:url,public_price:price?{price,currency:'PHP',date:/^\d{4}-\d\d-\d\d$/.test(parts[3])?parts[3]:'',kind:'ai_reference',source:'OpenAI web search',source_url:url,price_per:'UNIT'}:null};
  }).filter(Boolean).slice(0,3);
 }catch{return []}
}
const reply=(res,status,body,maxage=0)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control',maxage?`public, s-maxage=${maxage}, stale-while-revalidate=300`:'no-store');res.end(JSON.stringify(body));};
function merge(products,q){
 const map=new Map();for(const p of products){const key=p.code||norm(p.product_name)+'|'+packKey(p.quantity||p.product_name);const prior=map.get(key)||[...map.values()].find(x=>norm(x.product_name)===norm(p.product_name)&&(packKey(x.quantity||x.product_name)===packKey(p.quantity||p.product_name))); 
 if(!prior){map.set(key,p);continue}
 // Prefer real packaging photos and newer observed prices; keep source provenance.
 if(!prior.image_url&&!prior.image_front_small_url&&(p.image_url||p.image_front_small_url)){prior.image_url=p.image_url;prior.image_front_small_url=p.image_front_small_url}
 if(!prior.description&&p.description)prior.description=p.description;
 if(!prior.categories&&p.categories)prior.categories=p.categories;
 const rank={observed:4,suggested:3,snippet:2,ai_reference:1};const a=prior.public_price,b=p.public_price;
 if(b&&(!a||(rank[b.kind]||0)>(rank[a.kind]||0))){prior.public_price=b} // Keep product source URL distinct from the price source URL.
 }
 return [...map.values()].filter(p=>/^\d{8,14}$/.test(q)?sameBarcode(p.code,q):score(p.product_name+' '+(p.brands||''),q)>0).sort((a,b)=>(score(b.product_name+' '+(b.brands||''),q)+((b.image_url||b.image_front_small_url)?15:0)+(b.public_price?25:0))-(score(a.product_name+' '+(a.brands||''),q)+((a.image_url||a.image_front_small_url)?15:0)+(a.public_price?25:0))).slice(0,24);
}
// Auth verification gates paid-provider calls. Free public sources are available without it.
async function premiumAllowed(req){
 const token=String(req.headers?.authorization||'').match(/^Bearer\s+([^\s]+)$/i)?.[1];
 const url=process.env.SUPABASE_URL||'https://zeofwszebbvfiemrafjp.supabase.co';
 const publicKey=process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY;
 if(!token||!publicKey)return false;
 try{const r=await fetch(url+'/auth/v1/user',{headers:{Authorization:`Bearer ${token}`,apikey:publicKey},signal:AbortSignal.timeout(3200)});if(!r.ok)return false;const data=await r.json();if(!data.id)return false;
  const p=await fetch(url+'/rest/v1/profiles?select=role,active&user_id=eq.'+encodeURIComponent(data.id),{headers:{Authorization:`Bearer ${token}`,apikey:publicKey,Accept:'application/json'},signal:AbortSignal.timeout(3200)});
  if(!p.ok)return false;const records=await p.json();return Array.isArray(records)&&records.some(x=>x.active&&['staff','owner'].includes(x.role));}catch{return false}
}
module.exports=async(req,res)=>{
 if(req.method!=='GET'){res.setHeader('Allow','GET');return reply(res,405,{error:'Method not allowed'})}
 const q=clean(req.query?.q,100);if(q.length<3||q.length>90||!/^[\p{L}\p{N} .+&'()\-_/]+$/u.test(q))return reply(res,400,{error:'Enter a product name or barcode.'});
 const key=norm(q),record=cache.get(key);if(record&&record.exp>Date.now())return reply(res,200,{products:record.products,sources:record.sources,source_status:record.source_status},180);
 const barcodeSearch=/^\d{8,14}$/.test(q);
 const now=Date.now();
 while(keywordSearchTimes.length&&keywordSearchTimes[0]<now-60000)keywordSearchTimes.shift();
 // Search endpoints allow a limited number of requests per IP.
 // Keep a margin below the provider's 10 requests/minute while restoring a usable product-list search.
 const limited=!barcodeSearch&&keywordSearchTimes.length>=8;
 if(!barcodeSearch&&!limited)keywordSearchTimes.push(now);
 const [food,benchmark]=await Promise.all([limited?Promise.resolve([]):foodFacts(q),barcodeSearch?Promise.resolve([]):pinoy(q)]);
 const withPrice=await Promise.all(food.map(async(p,i)=>({...p,public_price:i<3?await openPrice(p.code):null})));
 const hasPublicResults=withPrice.length>0||benchmark.length>0;
 // Paid providers are optional: only signed-in requests and sufficiently specific queries.
 let extra=[];if(!FREE_AI_ONLY && process.env.ENABLE_PAID_SEARCH==='true' && key.length>=6 && (process.env.BRAVE_SEARCH_API_KEY||process.env.GEMINI_API_KEY||process.env.OPENAI_API_KEY)&&await premiumAllowed(req)){
  const parts=await Promise.all([process.env.BRAVE_SEARCH_API_KEY?brave(q):Promise.resolve([]),process.env.ENABLE_GEMINI_WEB_SEARCH==='true'&&!hasPublicResults&&process.env.GEMINI_API_KEY?geminiSearch(q):Promise.resolve([]),!hasPublicResults&&process.env.OPENAI_API_KEY?openAISearch(q):Promise.resolve([])]);extra=parts.flat();
 }
 const products=merge([...withPrice,...benchmark,...extra],q);
 // Match quality is an explanation, not a certification of third-party facts.
 // A page/name hit never counts as a barcode-confirmed item.
 for(const p of products){
  const code=String(p.code||'');
  const exact=/^\d{8,14}$/.test(q)&&sameBarcode(code,q);
  const searchedPack=packKey(q),listedPack=packKey(p.quantity||p.product_name);
  const packMatches=Boolean(searchedPack&&listedPack&&searchedPack===listedPack);
  p.match_basis=exact?'exact_barcode':packMatches?'name_and_pack':'name_only';
  p.match_confidence=exact?'Barcode matches searched code · verify packaging':packMatches?'Name and pack size match · verify brand':'Name match only · variant unverified';
  p.product_source_url=p.source_url||'';
  p.price_confidence=p.public_price?.kind==='observed'?'Recorded price · check date/location':
   p.public_price?.kind==='suggested'?'Suggested retail guide · undated':'No independently verified price';
  p.catalog_approved=false;
 }

 // Enrich image-less price references only when a free public product record
 // matches by exact barcode or strong name + identical package size.
 for(const p of products){
  if(p.image_url||p.image_front_small_url)continue;
  const pSize=packKey(p.quantity||p.product_name);
  const match=withPrice.find(f=>{
   if(!(f.image_url||f.image_front_small_url))return false;
   if(p.code&&f.code&&sameBarcode(p.code,f.code))return true;
   const fSize=packKey(f.quantity||f.product_name);
   if(!pSize||!fSize||pSize!==fSize)return false;
   const nameA=norm(p.product_name),nameB=norm(f.product_name);
   return nameA.length>=7&&nameB.length>=7&&(nameA===nameB||score(nameA,nameB)>=100&&score(nameB,nameA)>=100);
  });
  if(match){p.image_url=match.image_url;p.image_front_small_url=match.image_front_small_url;p.image_source='Open Food Facts · matched product record';}
 }
 const sources=[...new Set(food.map(x=>x.source).filter(Boolean)),...(benchmark.length?['PinoyNegosyo · publication date unknown']:[]),...(extra.length?[...new Set(extra.map(x=>x.source))]:[])];
 const source_status=limited?'rate_limited':products.length?'ok':'no_match_or_unavailable';
 if(cache.size>100)cache.delete(cache.keys().next().value);
 cache.set(key,{products,sources,source_status,exp:Date.now()+(limited?25*1000:10*60*1000)});
 return reply(res,200,{products,sources,source_status},180);
};
module.exports._test={parsePinoyPriceList,score,merge,firstSize,parseSnippetPrice,sameBarcode};
