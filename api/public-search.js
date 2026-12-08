'use strict';
const {FREE_AI_ONLY}=require('./free-ai-policy.js');
const {clean,codePattern,firstSize,packKey,productSize,stripSize,sameBarcode,
 matchIdentity,score,httpsUrl,publicImageUrl}=require('../lib/public-product-match.js');
const {retailerSearch}=require('../lib/retailer-sources.js');
const {citimartSearch,gtinValid}=require('../lib/citimart-photos.js');
const {staLuciaSearch}=require('../lib/stalucia-search.js');
const {lazadaSearch}=require('../lib/lazada-search.js');
const {manufacturerReferences}=require('../lib/manufacturer-references.js');
const {freePhilippineRetailerSearch}=require('../lib/ph-retailer-search.js');

const {mergeCooperativeEvidence}=require('../lib/cooperative-product-evidence.js');
const discovery599=require('../lib/product-discovery-v599.js');
// Third-party references only. No result from this endpoint is an approved store price.
const cache = new Map();
const pending = new Map();
const priceCache = new Map();
const retailerPages = new Map();
const keywordSearchTimes=[];
const pinoyDocument={markup:'',expires:0};
const PINOY_URL = 'https://pinoynegosyo.net/sari-sari-store-price-list-1632.html';
const DAILY_URL = 'https://www.daily.com.ph';
const DAILY = 'Daily Supermarket';
const groceryExclusions = new Map([
 ['rice',/\b(?:bars?|beverages?|cats?|crackers?|dogs?|drinks?|flour|kittens?|milk|noodles?|pets?|pupp(?:y|ies)|puffed|rolls?|sauce|smart\s*heart|snacks?|syrup|vermicelli|whiskas|pedigree)\b/i],
 ['flour',/\b(?:sifters?|sieves?)\b/i],
 ['ice cream',/\b(?:makers?|playsets?|scoops?|toys?|trips?)\b/i]
]);
const groceryExclusion=query=>groceryExclusions.get(stripSize(query).toLowerCase());
const barcodeTools = import('../supabase/functions/_shared/barcode-references.mjs');
const DATE_PINOY = ''; // Publication date not independently verified; never invent freshness.
const HEADERS = {Accept: 'application/json', 'User-Agent': 'JohairahsBakery/1.0 (https://johairahs-bakery-system.vercel.app; product reference search)'};
const money = v => {const n=Number(v);return Number.isFinite(n)&&n>0&&n<200000 ? Math.round(n*100)/100:null;};
const getJSON = async (url,ms=6500,headers=HEADERS) => {const r=await fetch(url,{headers,signal:AbortSignal.timeout(ms)});if(r.status===404)return {};if(!r.ok)throw Error('source_'+r.status);return r.json()};
const getHTML = async (url,ms=4800,redirect='follow')=>{const r=await fetch(url,{redirect,headers:{'User-Agent':HEADERS['User-Agent'],Accept:'text/html'},signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error('html_'+r.status);return r.text()};
function decodeHTML(s){return String(s||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#039;|&#39;/gi,"'").replace(/&#8369;/g,'₱').replace(/&[a-z]+;/gi,' ').replace(/\s+/g,' ').trim();}
const matchesQuery = (product,q)=>codePattern.test(q)?sameBarcode(product.code,q):
 Math.max(score([product.product_name,productSize(product)].join(' '),q),
  score([product.brands,product.product_name,productSize(product)].join(' '),q));
function remember(cache,key,load,{max=200,ttl=600000,emptyTtl=40000}={}){
 const current=cache.get(key);
 if(current&&current.expires>Date.now())return current.value;
 if(cache.size>=max)cache.delete(cache.keys().next().value);
 const entry={expires:Infinity,value:null};
 entry.value=load().then(value=>{entry.expires=Date.now()+(value?ttl:emptyTtl);return value;},error=>{
  cache.delete(key);throw error;
 });
 cache.set(key,entry);
 return entry.value;
}
function parsePinoyPriceList(markup,q){
 const records=[];const rows=String(markup||'').match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)||[];
 for(const row of rows){
  const cells=[...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(m=>decodeHTML(m[1]));
  if(cells.length<4||!score(cells[0],q))continue;
  // Published list: Product | Pack Qty | Wholesale Cost | Suggested SRP | Notes.
  const raw=cells[3].replace(/[₱,\s]/g,'');const p=money(raw);
  if(!p)continue;
  const size=firstSize(cells[0])||(/\bper kilo(?:gram)?\b/i.test(cells[0])?'1 kg':'');
  records.push({code:'',product_name:clean(cells[0]),brands:'',quantity:size,image_url:'',image_front_small_url:'',source:'PinoyNegosyo',source_url:PINOY_URL,country_ph:true,public_price:{price:p,currency:'PHP',date:DATE_PINOY,kind:'suggested',source:'PinoyNegosyo',source_url:PINOY_URL,price_per:'UNIT'}});
 }
 return records.sort((a,b)=>score(b.product_name,q)-score(a.product_name,q)).slice(0,8);
}
let pinoyLoad;
async function pinoy(q){
 if(pinoyDocument.expires<Date.now()){
  pinoyLoad??=getHTML(PINOY_URL,5200).then(markup=>{
   pinoyDocument.markup=markup;pinoyDocument.expires=Date.now()+900000;
  }).finally(()=>{pinoyLoad=null;});
  await pinoyLoad;
 }
 return parsePinoyPriceList(pinoyDocument.markup,q);
}
function dailySearchLinks(markup,query){
 const links=new Map();
 const exclusions=groceryExclusion(query);
 for(const match of markup.matchAll(/<div\s+class="result-title">[\s\S]*?<a\s+href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)){
  const path=match[1].replace(/^https:\/\/www\.daily\.com\.ph/i,'');
  if(!/^\/categories\/p\/\d+-[a-z0-9-]+\.html$/i.test(path))continue;
  const name=decodeHTML(match[2]),rank=score(name,query);
  if(rank&&!exclusions?.test(name))links.set(DAILY_URL+path,rank);
 }
 return [...links].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([url])=>url);
}
function parseDailyProduct(markup,url){
 const content=prop=>decodeHTML(markup.match(new RegExp(`<[^>]+itemprop=["']${prop}["'][^>]*?content=["']([^"']*)["']`,'i'))?.[1]);
 const name=clean(decodeHTML(markup.match(/<span[^>]*id="hikashop_product_name_main"[^>]*>([\s\S]*?)<\/span>/i)?.[1]));
 if(!name)return null;
 const image=publicImageUrl(content('image'));
 const amount=content('priceCurrency')==='PHP'?money(content('price')):null;
 const retrieved=new Date().toISOString();
 const label=name.replace(/\b(\d+(?:[.,/]\d+)?\s*(?:kg|g|ml|l))(\d+['’]?s)\b/gi,'$1 $2');
 return {code:'',product_name:name,brands:'',quantity:firstSize(label),image_url:image,image_front_small_url:'',
  source:DAILY,source_url:url,image_source:image?DAILY:'',image_source_url:image?url:'',country_ph:true,retrieved_at:retrieved,
  public_price:amount?{price:amount,currency:'PHP',kind:'retailer',source:DAILY,source_url:url,price_per:'UNIT',retrieved_at:retrieved}:null};
}
async function daily(query){
 const term=stripSize(query);
 if(term.length<3||codePattern.test(query))return [];
 const params=new URLSearchParams({option:'com_search',view:'search',Itemid:'102',searchword:term.replace(/[^\p{L}\p{N} ]/gu,' ').replace(/\s+/g,' ').trim(),searchphrase:'all'});
 const markup=await remember(retailerPages,'search:'+term.toLowerCase(),()=>getHTML(DAILY_URL+'/categories.html?'+params,4300,'error'),{ttl:900000});
 const results=await Promise.allSettled(dailySearchLinks(markup,query).map(url=>remember(retailerPages,url,async()=>parseDailyProduct(await getHTML(url,3800,'error'),url),{ttl:900000})));
 if(results.length&&results.every(result=>result.status==='rejected'))throw Error('retailer_unavailable');
 return results.flatMap(r=>r.status==='fulfilled'&&r.value&&(!packKey(query)||packKey(productSize(r.value))===packKey(query))?[r.value]:[]);
}

// Iloilo Supermart is a retailer reference, not an authoritative manufacturer catalog.
// Fetch only public product pages, with tight timeouts and no bulk crawling.
const ILOILO='https://store.iloilosupermart.com';
// WooCommerce product slugs can contain OLD pack sizes. A search-result
// card's actual <h2> title, followed by the product-page <h1>, is authoritative.
// Never reject a listing because its URL slug says 25g while its title says 20g.
function iloiloLinks(markup,query){
 const links=new Map();
 for(const m of String(markup||'').matchAll(/<a\b[^>]*href\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi)){
  let url;try{url=new URL(m[2].replace(/&amp;/g,'&'),ILOILO)}catch{continue}
  if(url.origin!==ILOILO||!/^\/product\/[a-z0-9-]+\/?$/i.test(url.pathname)||url.search)continue;
  const title=decodeHTML(m[3].match(/<h2\b[^>]*class=["'][^"']*woocommerce-loop-product__title[^"']*["'][^>]*>([\s\S]*?)<\/h2>/i)?.[1]||'');
  const slug=url.pathname.split('/').filter(Boolean).pop().replace(/-/g,' ');
  const rank=score(title||slug,query);
  if(rank>0)links.set(url.origin+url.pathname,Math.max(rank,links.get(url.origin+url.pathname)||0));
 }
 return [...links].sort((a,b)=>b[1]-a[1]).slice(0,10).map(([url])=>url);
}
function iloiloProduct(markup,url){
 const heading=markup.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]||'';
 const name=clean(decodeHTML(heading),150);
 if(!name)return null;
 const meta=(key)=>{for(const tag of markup.match(/<meta\b[^>]*>/gi)||[]){
  if(new RegExp('(?:property|itemprop|name)=["\\x27]'+key+'["\\x27]','i').test(tag))
   return tag.match(/content=["']([^"']+)["']/i)?.[1]||'';
 }return ''};
 const start=Math.max(0,markup.search(/<h1\b/i)),stage=markup.slice(start,start+12000);
 const priceArea=stage.match(/<p\b[^>]*class=["'][^"']*\bprice\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i)?.[1]||'';
 const candidates=[...decodeHTML(priceArea).matchAll(/₱\s*([\d,]+(?:\.\d{1,2})?)/g)];
 const raw=candidates.length?candidates[candidates.length-1][1]:meta('product:price:amount')||meta('price');
 const amount=money(String(raw||'').replace(/,/g,''));
 const imageTag=stage.match(/<img\b[^>]*(?:wp-post-image|data-large_image)[^>]*>/i)?.[0]||'';
 const galleryImage=imageTag.match(/\bdata-large_image=["']([^"']+)["']/i)?.[1]||
  imageTag.match(/\bdata-src=["']([^"']+)["']/i)?.[1]||
  imageTag.match(/\bsrc=["']([^"']+)["']/i)?.[1]||'';
 const image=publicImageUrl(meta('og:image'))||publicImageUrl(meta('twitter:image'))||
  publicImageUrl(galleryImage);
 const sku=decodeHTML(stage.match(/class=["'][^"']*\bsku\b[^"']*["'][^>]*>([\s\S]*?)<\/span>/i)?.[1]||'');
 // WooCommerce SKUs may be private vendor codes. Verify the GTIN check digit.
 const barcode=codePattern.test(sku)&&gtinValid(sku)?sku:'';
 const retrieved=new Date().toISOString();
 return {code:barcode,product_name:name,brands:'',quantity:firstSize(name),image_url:image,image_front_small_url:'',
  source:'Iloilo Supermart',source_url:url,image_source:image?'Iloilo Supermart':'',
  image_source_url:image?url:'',country_ph:true,retrieved_at:retrieved,
  public_price:amount?{price:amount,currency:'PHP',kind:'retailer',source:'Iloilo Supermart',
   source_url:url,price_per:'UNIT',retrieved_at:retrieved}:null};
}
// Actual categories as observed on the live Iloilo Supermart WordPress store.
const categoryRules = [
 {match:/\b(?:milo|chocolate|choco|cocoa|malt)\b/i,paths:['/product-category/beverage/choco-powder/']},
 {match:/\b(?:coffee|kape|tea|nescafe|kopiko)\b/i,paths:['/product-category/beverage/bottled-juices/']},
 {match:/\b(?:milk|creamer|dairy)\b/i,paths:['/product-category/dairy-eggs/milk-cream/']},
 {match:/\b(?:rice|bigas|sinandomeng|dinorado|japonica|milagrosa|jasmine)\b/i,paths:['/product-category/rice-grains/rice-rice-grains/','/product-category/rice-grains/']},
 {match:/\b(?:flour|harina|sugar|asukal|oil|mantika|vinegar|toyo|condiment|baking|sardines|canned|noodles|pancit|pasta)\b/i,paths:['/product-category/pantry/']},
 {match:/\b(?:water|juice|softdrink|beverage|cola|sprite|royal|mountain dew)\b/i,paths:['/product-category/beverage/']},
 {match:/\b(?:ice cream|sorbetes)\b/i,paths:['/product-category/ice-cream-and-desserts/']},
 {match:/\b(?:chips|snack|crisps|cracker|biscuit|wafer)\b/i,paths:['/product-category/snacks/']}
];
function iloiloCategoryPaths(query){return categoryRules.find(x=>x.match.test(query))?.paths.slice(0,2)||[]}
async function iloiloSearch(query){
 const numeric=codePattern.test(query);
 const term=(numeric?query:stripSize(query)).trim();
 if(term.length<3)return [];
 const searchParams=new URLSearchParams({s:term,post_type:'product'});
 const base=ILOILO+'/?'+searchParams;
 const requests=[
  remember(retailerPages,'iloilo-search:'+base,()=>getHTML(base,4600,'error'),{ttl:900000}),
  ...(!numeric?iloiloCategoryPaths(query).map(path=>remember(retailerPages,'iloilo-cat:'+path,
    ()=>getHTML(ILOILO+path,4600,'error'),{ttl:900000})):[])
 ];
 const pages=await Promise.allSettled(requests);
 let links=[...new Set(pages.flatMap(page=>page.status==='fulfilled'?iloiloLinks(page.value,query):[]))].slice(0,9);
 // Search older pages only after the first search/category failed, rather
 // than opening 3 search pages and 15 detail pages for every single query.
 if(!links.length&&!numeric){
  const next=ILOILO+'/page/2/?'+searchParams;
  try{
   const html=await remember(retailerPages,'iloilo-search:'+next,()=>getHTML(next,4300,'error'),{ttl:900000});
   links=iloiloLinks(html,query).slice(0,7);
  }catch{/* Other retailer references still work. */}
 }
 const items=await Promise.allSettled(links.map(url=>remember(retailerPages,'iloilo-page:'+url,
  async()=>iloiloProduct(await getHTML(url,4500,'error'),url),{ttl:900000})));
 return items.flatMap(p=>p.status==='fulfilled'&&p.value&&matchesQuery(p.value,query)&&
  (!packKey(query)||!packKey(productSize(p.value))||packKey(productSize(p.value))===packKey(query))?[p.value]:[]);
}

async function foodFacts(q, original){
 const numeric=codePattern.test(q);
 const exclusions=groceryExclusion(q);
 const fields='code,product_name,product_name_en,generic_name,brands,quantity,categories,ingredients_text,allergens,labels,last_modified_t,countries_tags,image_url,image_front_url,image_front_small_url';
 const sources=[
  {source:'Open Food Facts',host:'https://world.openfoodfacts.org'},
  {source:'Open Beauty Facts',host:'https://world.openbeautyfacts.org'},
  {source:'Open Pet Food Facts',host:'https://world.openpetfoodfacts.org'},
  {source:'Open Products Facts',host:'https://world.openproductsfacts.org'}
 ];
 const forms=numeric?discovery599.forms(q):[];
 if(numeric&&!forms.length)return {items:[],checked:0};
 const applicable=exclusions?sources.slice(0,1):sources;
 const results=await Promise.allSettled(applicable.map(async source=>{
  let data;
  if(numeric){
   for(const code of forms){
    data=await getJSON(source.host+'/api/v2/product/'+code+'.json?fields='+fields,2800);
    if(data.product&&forms.includes(String(data.product.code))&&clean(data.product.product_name_en||data.product.product_name))break;
    data={};
   }
  }else{
   const keyword=value=>stripSize(value).replace(/[&/+_-]+/g,' ').replace(/\s+/g,' ').trim();
   const term=keyword(q),originalTerm=keyword(original);
   if(source.source==='Open Food Facts'){
    const terms=exclusions?[term+' countries_tags:"en:philippines"',term]:
     [...new Set([term,originalTerm].filter(Boolean))];
    const lookups=await Promise.allSettled(terms.map(search=>getJSON('https://search.openfoodfacts.org/search?'+
     new URLSearchParams({q:search,page_size:'60',fields}),3600)));
    const hits=lookups.flatMap(row=>row.status==='fulfilled'&&Array.isArray(row.value?.hits)?row.value.hits:[]);
    if(hits.length)data={hits};
   }
   if(!data)data=await getJSON(source.host+'/cgi/search.pl?action=process&search_simple=1&json=1&search_terms='+
    encodeURIComponent(term||q)+'&page_size=35&fields='+fields,2600);
  }
  const products=numeric?(data?.product?[data.product]:[]):(data?.hits||data?.products||[]);
  return products.filter(p=>p?.product_name||p?.product_name_en).map(p=>{
   const item={code:clean(p.code,20),product_name:clean(p.product_name||p.product_name_en),brands:clean(Array.isArray(p.brands)?p.brands.join(', '):p.brands,100),quantity:clean(p.quantity,48)};
   if(exclusions&&!matchesQuery(item,q)&&p.product_name_en)item.product_name=clean(p.product_name_en);
   const quantity=productSize(item)||item.quantity;
   // Community facts supply metadata, never image URLs.
   const productUrl=codePattern.test(item.code)?source.host+'/product/'+item.code:'';
   return {...item,quantity,description:clean(p.generic_name,300),categories:clean(p.categories,150),image_url:publicImageUrl(p.image_front_url||p.image_url),
    image_front_small_url:publicImageUrl(p.image_front_small_url),source:source.source,source_url:productUrl,
    image_source:p.image_front_url||p.image_url?source.source:'',image_source_url:p.image_front_url||p.image_url?productUrl:'',public_price:null,
    country_ph:Array.isArray(p.countries_tags)&&p.countries_tags.includes('en:philippines'),
    source_facts:{ingredients:clean(p.ingredients_text,340),allergens:clean(p.allergens,170),labels:clean(p.labels,140),source_updated_at:Number(p.last_modified_t)>0&&Number(p.last_modified_t)<4102444800?new Date(Number(p.last_modified_t)*1000).toISOString():null},
    information_quality:'Community-supplied data · check original package',retrieved_at:new Date().toISOString()};
  }).filter(p=>!exclusions?.test([p.product_name,p.categories].join(' '))&&
   (matchesQuery(p,q)||matchesQuery(p,original))&&(!packKey(q)||packKey(productSize(p))===packKey(q)));
 }));
 const raw=results.flatMap(result=>result.status==='fulfilled'?result.value:[]);
 return {items:raw.sort((a,b)=>productRank(b,q)-productRank(a,q)).slice(0,45),
  checked:results.filter(result=>result.status==='fulfilled').length};
}
function openPrice(code){
 if(!codePattern.test(code))return Promise.resolve(null);
 return remember(priceCache,code,async()=>{
  try{
   const params=new URLSearchParams({product_code:code,currency:'PHP',size:'6',order_by:'-date'});
   const data=await getJSON('https://prices.openfoodfacts.org/api/v1/prices?'+params,5700);
   const today=new Date().toISOString().slice(0,10);
   const rows=(Array.isArray(data.items)?data.items:[]).filter(x=>x?.currency==='PHP'&&sameBarcode(x.product_code??x.product?.code,code)&&
    (!x.price_per||x.price_per==='UNIT')&&money(x.price)&&!x.duplicate_of&&/^\d{4}-\d\d-\d\d$/.test(String(x.date||''))&&x.date<=today)
    .sort((a,b)=>b.date.localeCompare(a.date));
   if(!rows.length)return null;
   const r=rows[0];
   return {price:money(r.price),currency:'PHP',date:r.date,kind:'observed',source:'Open Prices',
    source_url:r.id?`https://prices.openfoodfacts.org/app/prices/${encodeURIComponent(r.id)}`:`https://prices.openfoodfacts.org/app/prices?product_code=${code}`,
    price_per:'UNIT',location:clean(r.location?.osm_display_name||r.location?.osm_name||'',90)};
  }catch{return null}
 });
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
const reply=(res,status,body,maxage=0)=>{res.setHeader('Access-Control-Allow-Origin','*');res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control',maxage?`public, s-maxage=${maxage}, stale-while-revalidate=300`:'no-store');res.end(JSON.stringify(body));};
const priceRank={retailer:6,wholesale_case:5,observed:4,suggested:3,snippet:2,ai_reference:1};
function productRank(product,query){
 const match=Number(matchesQuery(product,query));
 const grocery=Boolean(groceryExclusion(query));
 const store=new Set(['Sta. Lucia Grocers','Citimart Delivery','Iloilo Supermart',
  'Emmaflor Drugstore','MerryMart Wholesale','Daily Supermarket','Lazada PH']);
 return (grocery?Math.min(match,90):match*2)+(product.country_ph?(grocery?180:45):0)+
  (productSize(product)?38:0)+(product.public_price?34:0)+(product.image_url?32:0)+
  (product.code&&gtinValid(product.code)?55:0)+(store.has(product.source)?90:0)+
  (product.verified_product_page?45:0)+(grocery&&product.brands?15:0);
}
const retailerPhotoPreference={
 'Nestlé MILO':8,'Selecta Philippines':7,'Sta. Lucia Grocers':6,'Citimart Delivery':5,
 'Iloilo Supermart':4,'Emmaflor Drugstore':3,'MerryMart Wholesale':2,'Lazada PH':1
};
function photoPreference(record){
 const image=publicImageUrl(record?.image_url||record?.image_front_small_url);
 return image?(retailerPhotoPreference[record?.image_source||record?.source]||0):0;
}
function photoEvidence(from,match){
 const image=publicImageUrl(from.image_url||from.image_front_small_url);
 return image?{image_url:image,image_front_small_url:publicImageUrl(from.image_front_small_url),
  image_source:from.image_source||from.source,image_source_url:from.image_source_url||from.source_url,
  image_match_basis:from.image_match_basis||match}:{};
}
// One retailer may omit the generic word "bleach" without changing the variant.
// Only this narrow, exact-brand + exact-pack normalization is allowed.
function equivalentBleachVariant(a,b){
 const pa=packKey(productSize(a)),pb=packKey(productSize(b));
 if(!pa||!pb||pa!==pb)return '';
 if(a.code&&b.code&&!sameBarcode(a.code,b.code))return '';
 const normName=value=>stripSize(value).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
  .replace(/^zonrox bleach\b/,'zonrox').replace(/\s+/g,' ');
 const na=normName(a.product_name),nb=normName(b.product_name);
 return na.startsWith('zonrox ')&&na.length>=12&&na===nb?'name_and_pack_size':'';
}
function photoCandidate(product){
 const image=publicImageUrl(product.image_url||product.image_front_small_url);
 return image?{image_url:image,image_source:product.image_source||product.source,
  image_source_url:product.image_source_url||product.source_url}:null;
}
function merge(products,q,original=q){
 const unique=[];
 for(const product of products){
  const candidates=unique.map(row=>({row,basis:matchIdentity(row,product)||equivalentBleachVariant(row,product)})).filter(x=>x.basis);
  const matched=candidates.find(x=>x.basis==='barcode')||(candidates.length===1?candidates[0]:null);
  if(!matched){
   unique.push({...product,
    price_references:product.price_references?.length?[...product.price_references]:
     product.public_price?[product.public_price]:[],
    photo_candidates:product.photo_candidates?.length?[...product.photo_candidates]:
     photoCandidate(product)?[photoCandidate(product)]:[],
    source_evidence:[...(product.source_evidence||[])],
    field_sources:{...(product.field_sources||{})}
   });continue;
  }
  const {row,basis}=matched;
  row.source_evidence??=[];
  row.field_sources??={};
  for(const entry of product.source_evidence||[]){
   if(!row.source_evidence.some(e=>e.source===entry.source&&e.source_url===entry.source_url))
    row.source_evidence.push(entry);
  }
  for(const [key,source] of Object.entries(product.field_sources||{}))
   if(!row.field_sources[key])row.field_sources[key]=source;
  row.photo_candidates??=[];
  for(const photo of product.photo_candidates||[]){
   if(photo.image_url&&!row.photo_candidates.some(x=>x.image_url===photo.image_url))
    row.photo_candidates.push(photo);
  }
  row.price_references??=[];
  for(const price of product.price_references||[]){
   if(price.currency==='PHP'&&Number(price.price)>0&&
     !row.price_references.some(p=>p.source_url===price.source_url&&p.kind===price.kind&&Number(p.price)===Number(price.price)))
    row.price_references.push(price);
  }
  const candidate=photoCandidate(product);
  if(candidate){
   row.photo_candidates??=[];
   if(!row.photo_candidates.some(x=>x.image_url===candidate.image_url))row.photo_candidates.push(candidate);
  }
  if(candidate&&(!publicImageUrl(row.image_url||row.image_front_small_url)||photoPreference(product)>photoPreference(row)))Object.assign(row,photoEvidence(product,basis));
  // A fully verified retailer page is stronger product identity evidence than
  // community metadata. Keep the community-provided ingredients as auxiliary
  // facts, but label the public reference with the actual retailer source.
  if(product.verified_product_page&&basis==='barcode'&&row.source!==product.source){
   if(product.product_name)row.product_name=product.product_name;
   if(product.brands)row.brands=product.brands;
   if(product.quantity)row.quantity=product.quantity;
   row.source=product.source;row.source_url=product.source_url;
   row.verified_product_page=true;
  }
  for(const field of ['description','categories','quantity','brands'])if(!row[field]&&product[field])row[field]=product[field];
  const price=product.public_price;
  if(price&&price.currency==='PHP'&&Number(price.price)>0){
   row.price_references??=[];
   if(!row.price_references.some(p=>p.source_url===price.source_url&&p.kind===price.kind))
    row.price_references.push(price);
  }
  if(price&&(!row.public_price||(priceRank[price.kind]||0)>(priceRank[row.public_price.kind]||0))){
   row.public_price={...price,match_basis:price.match_basis||basis};
  }
  if(product.country_ph)row.country_ph=true;
 }
 for(const item of unique){
  if(item.source_evidence?.length)
   item.evidence_sources=[...new Set(item.source_evidence.map(p=>p.source).filter(Boolean))];
  item.evidence_completeness={
   barcode:Boolean(item.code),name:Boolean(item.product_name),brand:Boolean(item.brands),
   pack:Boolean(productSize(item)),image:Boolean(publicImageUrl(item.image_url||item.image_front_small_url)),
   price:Boolean(item.public_price?.currency==='PHP'&&Number(item.public_price.price)>0),
   source_count:item.evidence_sources?.length||1
  };
 }
 const rank=p=>Math.max(productRank(p,q),productRank(p,original))+
  (publicImageUrl(p.image_url||p.image_front_small_url)?24:0)+
  (p.public_price?.currency==='PHP'&&Number(p.public_price.price)>0?22:0)+
  (p.image_url&&p.public_price?.currency==='PHP'&&Number(p.public_price.price)>0?12:0);
 const requestedPack=packKey(q);
 const exclusions=groceryExclusion(q);
 // Disallow known different variants. Unknown pack sizes can still appear as labeled references.
 return unique.filter(p=>!exclusions?.test(p.product_name)&&(matchesQuery(p,q)||matchesQuery(p,original))&&
  (!requestedPack||!packKey(productSize(p))||packKey(productSize(p))===requestedPack))
  .sort((a,b)=>rank(b)-rank(a)).slice(0,36);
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
// Alias expansion never creates products or prices: it only improves real source lookups.
function canonicalSearch(q){
 let s=String(q||'').trim().replace(/\bicecream\b/gi,'ice cream');
 for(const [pattern,replacement] of [
  [/\bbigas\b/gi,'rice'],[/\bharina\b/gi,'flour'],[/\bsorbetes\b/gi,'ice cream'],
  [/\bitlog\b/gi,'eggs'],[/\bgatas na pulbos\b/gi,'powdered milk'],[/\bgatas\b/gi,'milk'],[/\basukal\b/gi,'sugar'],
  [/\bmantika\b/gi,'cooking oil'],[/\bmalagkit\b/gi,'glutinous rice'],
  [/\bsaging\b/gi,'banana'],[/\bmanok\b/gi,'chicken'],[/\bbaboy\b/gi,'pork'],
  [/\btinapay\b/gi,'bread'],
  [/\bkape\b/gi,'coffee'],[/\btoyo\b/gi,'soy sauce'],[/\bsuka\b/gi,'vinegar'],
  [/\bkamatis\b/gi,'tomato'],[/\bcoke\b/gi,'coca cola'],
  [/\b(?:allpurpose|all-purpose)\b/gi,'all purpose'],[/\bsardinas\b/gi,'sardines'],[/\bbiskwit\b/gi,'biscuit'],[/\bpatis\b/gi,'fish sauce'],[/\bsabon\b/gi,'soap'],[/\btubig\b/gi,'water'],[/\bkendi\b/gi,'candy'],[/\btsaa\b/gi,'tea'],[/\bkeso\b/gi,'cheese'],[/\bgata\b/gi,'coconut milk'],[/\basin\b/gi,'salt'],[/\bpaminta\b/gi,'pepper'],[/\bmais\b/gi,'corn']
 ])s=s.replace(pattern,replacement);
 return s.replace(/\s+/g,' ').trim().slice(0,90);
}
// UPCitemdb's public trial endpoint: barcode-only fallback, no paid credentials.
// Conservative in-process budget; never send requests when a free quota is exhausted.
const upcTrialCache=new Map();
const upcTrialMinute=[];
let upcTrialDay='',upcTrialCalls=0,upcKeywordCalls=0;
// Free UPCitemdb trial is a last-resort identity lookup, never a price source.
// Per-instance daily budget is deliberately below published free-tier ceilings.
async function freeUpcitemdbFallback(q){
 const numeric=codePattern.test(q);
 if(numeric&&!gtinValid(q))return [];
 const term=numeric?q:stripSize(q).replace(/[^\p{L}\p{N} .-]/gu,' ').trim();
 if(!numeric&&(term.length<4||term.length>70))return [];
 const key=(numeric?'barcode:':'keyword:')+term.toLowerCase();
 const day=new Date().toISOString().slice(0,10);
 if(upcTrialDay!==day){upcTrialDay=day;upcTrialCalls=0;upcKeywordCalls=0;upcTrialCache.clear();upcTrialMinute.length=0;}
 if(upcTrialCache.has(key))return upcTrialCache.get(key);
 const now=Date.now();
 while(upcTrialMinute.length&&upcTrialMinute[0]<now-60000)upcTrialMinute.shift();
 // UPCitemdb documents 100 free requests/day and six per minute. Reserve
 // capacity for scanned GTINs instead of exhausting it on keyword searches.
 if(upcTrialCalls>=90||(!numeric&&upcKeywordCalls>=20)||upcTrialMinute.length>=5)return [];
 upcTrialCalls++;if(!numeric)upcKeywordCalls++;upcTrialMinute.push(now);
 try{
  const path=numeric?'lookup?upc=':'search?s=';
  const data=await getJSON('https://api.upcitemdb.com/prod/trial/'+path+encodeURIComponent(term),3000);
  const items=(Array.isArray(data.items)?data.items:[]).filter(item=>
   numeric?sameBarcode(String(item.ean||item.upc||''),term):
   score([item.brand,item.title].filter(Boolean).join(' '),term)>0);
  const mapped=items.slice(0,6).map(item=>{
   const title=clean(item.title||'',160),code=String(item.ean||item.upc||'');
   const url=/^\d{8,14}$/.test(code)?'https://www.upcitemdb.com/upc/'+code:'https://www.upcitemdb.com/';
   return {code,product_name:title,brands:clean(item.brand||'',90),
    quantity:firstSize(title),description:clean(item.description||'',180),
    categories:clean(item.category||'',100),
    image_url:(Array.isArray(item.images)?item.images:[]).slice(0,10).map(publicImageUrl).find(Boolean)||'',
    source:'UPCitemdb',source_url:url,country_ph:false,public_price:null};
  }).filter(item=>item.product_name);
  upcTrialCache.set(key,mapped);return mapped;
 }catch{return [];}
}
// First resolve a scanned GTIN, then look up its IDENTIFIED NAME at Philippine
// retailers. Searching a barcode directly on name-only retailer sites was the
// regression: it skipped nearly every source able to supply a PHP price.
async function collectBarcodeProducts(q){
 if(!discovery599.forms(q).length)return {products:[],sources:[],source_status:'no_match',evidence_status:'invalid_gtin_checksum',checked_sources:0,provider_checks:{},search_mode:'invalid_barcode'};
 const cacheHTML=(key,loader)=>remember(retailerPages,key,loader,{ttl:12*60*1000});
 const [factsResult,upcResult,priceResult,citimartBarcode,iloiloBarcode,staLuciaBarcode,universalResult,wikiResult]=await Promise.allSettled([
  deadline(foodFacts(q,q),6100,{items:[],checked:0}),
  deadline(freeUpcitemdbFallback(q),3200,[]),
  deadline(openPrice(q),3600,null),
  deadline(citimartSearch(q,{getHTML,remember:cacheHTML}),5400,[]),
  deadline(iloiloSearch(q),5400,[]),
  deadline(staLuciaSearch(q,{getHTML,remember:cacheHTML}),5400,[]),
  deadline(discovery599.universalFacts(q),3000,[]),
  deadline(discovery599.wikidataReferences(q),3500,[])
 ]);
 const facts=factsResult.status==='fulfilled'?factsResult.value?.items||[]:[];
 const upc=upcResult.status==='fulfilled'?upcResult.value||[]:[];
 const barcodeRetail=[citimartBarcode,iloiloBarcode,staLuciaBarcode].flatMap(outcome=>
  outcome.status==='fulfilled'&&Array.isArray(outcome.value)?outcome.value:[]);
 const universal=universalResult.status==='fulfilled'?universalResult.value||[]:[];
 const wiki=wikiResult.status==='fulfilled'?wikiResult.value||[]:[];
 const exactRows=[...barcodeRetail,...facts,...universal,...upc].filter(item=>discovery599.same(q,String(item.code||'')));
 const conflict=discovery599.identityConflict(exactRows);
 // Identity-only Wikidata evidence never enriches or changes an existing rich record.
 let identified=conflict?discovery599.markReview(exactRows):mergeCooperativeEvidence(exactRows,{query:q,onlyBarcode:q});
 if(!identified.length)identified=wiki.map(p=>({...p,match_basis:'barcode_identity_only',catalog_approved:false}));
 const observed=priceResult.status==='fulfilled'?priceResult.value:null;
 const provider_checks={
  'Open Facts':facts.length?'matched':factsResult.status==='rejected'?'unavailable':'no_match',
  'Open Facts universal v3':universal.length?'matched':universalResult.status==='rejected'?'unavailable':'no_match_or_unavailable',
  'Wikidata GTIN':wiki.length?'matched':wikiResult.status==='rejected'?'unavailable':'no_match_or_unavailable',
  'UPCitemdb barcode':upc.length?'matched':upcResult.status==='rejected'?'unavailable':'no_match_or_quota',
  'Open Prices PHP':observed?'matched':'no_matching_PHP_observation',
  'Citimart barcode':barcodeRetail.some(p=>p.source==='Citimart Delivery'&&sameBarcode(p.code,q))?'matched':'no_match_or_unavailable',
  'Iloilo barcode':barcodeRetail.some(p=>p.source==='Iloilo Supermart'&&sameBarcode(p.code,q))?'matched':'no_match_or_unavailable',
  'Sta. Lucia barcode':barcodeRetail.some(p=>p.source==='Sta. Lucia Grocers'&&sameBarcode(p.code,q))?'matched':'no_match_or_unavailable'
 };
 if(!identified.length)return {
  products:[],sources:[],source_status:'no_match',evidence_status:'no_products_found',
  checked_sources:8,provider_checks,search_mode:'barcode_identity_not_found'
 };
 if(conflict||identified.every(p=>p.identity_only))return {products:identified.slice(0,12),sources:[...new Set(identified.map(p=>p.source))],source_status:'ok',evidence_status:conflict?'barcode_source_conflict':'barcode_identity_only',checked_sources:8,provider_checks,search_mode:conflict?'barcode_conflict_review':'barcode_identity_reference'};
 const best=[...identified].sort((a,b)=>
  Number(Boolean(productSize(b)))-Number(Boolean(productSize(a)))||
  (b.product_name?.length||0)-(a.product_name?.length||0))[0];
 const name=clean(best.product_name,125),pack=productSize(best);
 const brand=clean(best.brands,80);
 const keyword=clean([name.toLowerCase().includes(brand.toLowerCase())?'':brand,name,
  pack&&!name.includes(pack)?pack:''].filter(Boolean).join(' '),90);
 let retail=[],phRetail={items:[],checks:{}};
 if(keyword.length>=4){
  const localRemember=(key,loader)=>remember(retailerPages,key,loader,{ttl:12*60*1000});
  const searchTasks=[
   ['Iloilo Supermart',deadline(iloiloSearch(keyword),6000,[])],
   ['Citimart Delivery',deadline(citimartSearch(keyword,{getHTML,remember:localRemember}),6000,[])],
   ['Sta. Lucia Grocers',deadline(staLuciaSearch(keyword,{getHTML,remember:localRemember}),6000,[])],
   ['Emmaflor Drugstore / MerryMart Wholesale',deadline(retailerSearch(keyword,{getHTML,remember:localRemember}),6000,[])],
   ['Daily Supermarket',deadline(daily(keyword),5800,[])],
   ['Lazada PH',deadline(lazadaSearch(keyword,{getJSON,remember:localRemember}),6000,[])],
   ['PinoyNegosyo',deadline(pinoy(keyword),5800,[])],
   ['Additional PH retailers',deadline(freePhilippineRetailerSearch(keyword,{getHTML,remember:localRemember}),6000,{items:[],checks:{}})]
  ];
  const results=await Promise.allSettled(searchTasks.map(x=>x[1]));
  for(let i=0;i<searchTasks.length;i++){
   const value=results[i].status==='fulfilled'?results[i].value:null;
   if(i===searchTasks.length-1){
    phRetail=value||{items:[],checks:{}};
    provider_checks[searchTasks[i][0]]=phRetail.items.length?'matched':'no_match_or_unavailable';
   }else{
    if(Array.isArray(value))retail.push(...value);
    provider_checks[searchTasks[i][0]]=Array.isArray(value)?
     value.length?'matched':'no_match_or_unavailable':'unavailable';
   }
  }
 }
 if(observed&&observed.currency==='PHP'){
  for(const item of identified){
   const exact={...observed,match_basis:'barcode'};
   item.price_references??=[];
   if(!item.price_references.some(p=>p.source_url===exact.source_url))item.price_references.push(exact);
   item.public_price=exact;
  }
 }
 // Join every supplier's independently sourced fields into the exact scanned
 // GTIN; unmatched flavors/packs remain separate and cannot contaminate it.
 identified=mergeCooperativeEvidence([...identified,...retail,...(phRetail.items||[])],
  {query:keyword,onlyBarcode:q});
 for(const p of identified){
  p.match_basis='exact_barcode';
  p.match_confidence='Barcode verified · retail images/prices additionally matched by product name and pack';
  p.product_source_url=p.source_url||'';
  p.catalog_approved=false;
 }
 identified.sort((a,b)=>(
  Number(Boolean(publicImageUrl(b.image_url||b.image_front_small_url)))+
  Number(Boolean(b.public_price?.currency==='PHP'&&Number(b.public_price.price)>0))
 )-(
  Number(Boolean(publicImageUrl(a.image_url||a.image_front_small_url)))+
  Number(Boolean(a.public_price?.currency==='PHP'&&Number(a.public_price.price)>0))
 ));
 const sources=[...new Set(identified.flatMap(p=>[p.source,p.image_source,p.public_price?.source]).filter(Boolean))];
 const evidence_status=identified.some(p=>publicImageUrl(p.image_url||p.image_front_small_url))?
  'products_with_photos':'products_without_photos';
 return {products:identified,sources,source_status:'ok',evidence_status,
  checked_sources:8+(keyword.length>=4?8:0),provider_checks:{...provider_checks,...phRetail.checks},
  search_mode:'barcode_to_verified_product_retail_enrichment'};
}
async function collectPublicProducts(q,req){
 if(codePattern.test(q))return collectBarcodeProducts(q);
 const lookup=canonicalSearch(q);
 const now=Date.now();
 while(keywordSearchTimes.length&&keywordSearchTimes[0]<now-60000)keywordSearchTimes.shift();
 const limited=keywordSearchTimes.length>=60;
 if(!limited)keywordSearchTimes.push(now);
 const localRemember=(key,loader)=>remember(retailerPages,key,loader,{ttl:12*60*1000});
 // All enabled free sources work together during ONE bounded request.
 // Previously UPC and five PH retailers ran only after an 11.5 s first batch,
 // exceeding the endpoint's 13.5 s deadline and losing useful evidence.
 const [factsResult,marketResult,retailResult,iloiloResult,retailerResult,
   citimartResult,staLuciaResult,lazadaResult,phRetailResult,upcResult]=
  await Promise.allSettled([
   limited?null:deadline(foodFacts(lookup,q),6800,null),
   deadline(pinoy(lookup),6100,[]),
   limited?null:deadline(daily(lookup),6300,[]),
   deadline(iloiloSearch(lookup),7800,[]),
   limited?null:deadline(retailerSearch(lookup,{getHTML,remember:localRemember}),7400,[]),
   limited?null:deadline(citimartSearch(lookup,{getHTML,remember:localRemember}),7400,[]),
   deadline(staLuciaSearch(lookup,{getHTML,remember:localRemember}),7400,[]),
   limited?null:deadline(lazadaSearch(lookup,{getJSON,remember:localRemember}),7200,[]),
   limited?{items:[],checks:{}}:deadline(freePhilippineRetailerSearch(lookup,{
    getHTML,remember:localRemember
   }),5200,{items:[],checks:{}}),
   limited?[]:deadline(freeUpcitemdbFallback(q),3300,[])
  ]);
 const value=result=>result.status==='fulfilled'?result.value:null;
 const food=value(factsResult)?.items||[];
 const benchmark=value(marketResult)||[];
 const retail=[...(value(retailResult)||[]),...(value(iloiloResult)||[]),
  ...(value(retailerResult)||[]),...(value(citimartResult)||[]),
  ...(value(staLuciaResult)||[]),...(value(lazadaResult)||[])];
 const phRetail=value(phRetailResult)||{items:[],checks:{}};
 const upcFallback=value(upcResult)||[];
 const checked=(value(factsResult)?.checked||0)+
  [marketResult,retailResult,iloiloResult,retailerResult,citimartResult,
   staLuciaResult,lazadaResult].filter(result=>Array.isArray(value(result))).length;
 const hasPublicResults=food.length>0||benchmark.length>0||retail.length>0||
  phRetail.items.length>0||upcFallback.length>0;
 let extra=[];
 if(!FREE_AI_ONLY&&process.env.ENABLE_PAID_SEARCH==='true'&&q.length>=6&&
   (process.env.BRAVE_SEARCH_API_KEY||process.env.GEMINI_API_KEY||process.env.OPENAI_API_KEY)&&
   await premiumAllowed(req)){
  const parts=await Promise.all([
   process.env.BRAVE_SEARCH_API_KEY?brave(q):[],
   process.env.ENABLE_GEMINI_WEB_SEARCH==='true'&&!hasPublicResults&&process.env.GEMINI_API_KEY?geminiSearch(q):[],
   !hasPublicResults&&process.env.OPENAI_API_KEY?openAISearch(q):[]
  ]);
  extra=parts.flat();
 }
 const manufacturer=manufacturerReferences(q);
 const contributions=[...manufacturer,...food,...retail,...benchmark,
  ...(phRetail.items||[]),...upcFallback,...extra];
 const products=merge(mergeCooperativeEvidence(contributions,{query:lookup}),lookup,q);
 const withCodes=products.filter(p=>p.code&&!p.public_price).slice(0,4);
 await Promise.all(withCodes.map(async product=>{
  const catalogCodePrice=openPrice(product.code);
  const priceLoads=[catalogCodePrice];
  const prices=await Promise.all(priceLoads.map(load=>deadline(load,1200,null)));
  const price=prices.filter(Boolean).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')))[0];
  if(price)product.public_price={...price,match_basis:'barcode'};
 }));
 for(const p of products){
  if(p.public_price?.kind==='observed'&&!p.public_price.match_basis)p.public_price={...p.public_price,match_basis:'barcode'};
  const exact=codePattern.test(q)&&sameBarcode(p.code,q);
  const searchedPack=packKey(lookup),listedPack=packKey(productSize(p));
  const packMatches=Boolean(searchedPack&&searchedPack===listedPack);
  p.match_basis=exact?'exact_barcode':packMatches?'name_and_pack':'name_only';
  p.match_confidence=exact?'Barcode matches the search':packMatches?'Matched name and pack size · check variant':'Name match · check brand and pack size';
  p.product_source_url=p.source_url||'';
  p.catalog_approved=false;
 }
 // Display the strongest verified image+price evidence first; do not manufacture either.
 products.sort((a,b)=>{
  const quality=p=>(publicImageUrl(p.image_url||p.image_front_small_url)?2:0)+
   (p.public_price?.currency==='PHP'&&Number(p.public_price.price)>0?2:0)+
   (p.country_ph?0.5:0);
  // Keep exact requested names ahead of merely related products.
  const exact=p=>stripSize(p.product_name).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()===stripSize(lookup).toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()?1:0;
  return exact(b)-exact(a)||quality(b)-quality(a);
 });
 for(const p of products)if(!p.public_price)p.public_price=null;
 const sources=[...new Set(products.flatMap(p=>[p.source,p.image_source,p.public_price?.source]).filter(Boolean))];
 const source_status=products.length?'ok':limited?'rate_limited':checked?'no_match':'source_unavailable';
 const evidence_status=products.length?(products.some(p=>p.image_url||p.image_front_small_url)?'products_with_photos':'products_without_photos'):'no_products_found';
 // Internal per-source diagnostics make missing product evidence debuggable
 // without adding more buttons or noise to the Staff search interface.
 const providerStatus=result=>result.status==='rejected'?'unavailable':
  result.value===null?'not_checked':Array.isArray(result.value)?
   (result.value.length?'matched':'no_match'):'unavailable';
 const provider_checks={
  'Sta. Lucia Grocers':providerStatus(staLuciaResult),
  'Lazada PH':lazadaResult.status==='rejected'?
   'unavailable:'+clean(lazadaResult.reason?.message||'connection failed',80):providerStatus(lazadaResult),
  'Citimart Delivery':providerStatus(citimartResult),
  'Iloilo Supermart':providerStatus(iloiloResult),
  'Emmaflor Drugstore / MerryMart Wholesale':providerStatus(retailerResult),
  'Daily Supermarket':providerStatus(retailResult),
  'UPCitemdb free trial':limited?'rate_limited':upcFallback.length?'matched':'no_match_or_quota',
  'Open Facts':value(factsResult)?.checked?
    (food.length?'matched':'no_match'):'unavailable'
 };
 Object.assign(provider_checks,phRetail.checks);
 return {products,sources,source_status,evidence_status,
  checked_sources:checked+Object.keys(phRetail.checks).length+Number(Array.isArray(value(upcResult))),
  provider_checks,search_mode:'parallel_cooperative_evidence'};
}
// Do not let an unresponsive third-party directory stall the entire search.
// The underlying lookup can still warm its normal cache for the next query.
function deadline(promise,ms,fallback){
 let timer;
 return Promise.race([
  Promise.resolve(promise),
  new Promise(resolve=>{timer=setTimeout(()=>resolve(fallback),ms);})
 ]).finally(()=>clearTimeout(timer));
}
async function findPublicProducts(q,req={}){
 // Preserve decimal and multipack distinctions in the cache key.
 const key=q.toLowerCase().replace(/\s+/g,' ').trim();
 const record=cache.get(key);
 if(record&&record.exp>Date.now())return record.data;
 if(pending.has(key))return pending.get(key);
 const job=collectPublicProducts(q,req).then(data=>{
  if(['ok','no_match'].includes(data.source_status)){
   if(cache.size>=100)cache.delete(cache.keys().next().value);
   cache.set(key,{data,exp:Date.now()+(data.source_status==='ok'?10*60*1000:30*1000)});
  }
  return data;
 }).finally(()=>pending.delete(key));
 pending.set(key,job);
 return job;
}
async function lookupReferenceDetails(target,{image=true,price=true,exclude='',fast=false}={}){
 const verifiedBarcode=codePattern.test(target.code);
 const size=productSize(target);
 const name=stripSize(target.product_name);
 const keyword=[name,size].filter(Boolean).join(' ').slice(0,90);
 const [initial,exactPrice]=verifiedBarcode?await Promise.all([image?findPublicProducts(target.code):null,price?openPrice(target.code):null]):[null,null];
 let referencePrice=exactPrice?{...exactPrice,match_basis:'barcode'}:null;
 let photo;
 const select=(records,identity)=>{
  const hits=records.map(row=>({row,basis:matchIdentity(identity,row)||equivalentBleachVariant(identity,row)})).filter(x=>x.basis);
  const exact=hits.filter(x=>x.basis==='barcode');
  if(exact.length)return exact;
  // More than one variant with its own barcode requires a choice.
  if(new Set(hits.map(x=>x.row.code).filter(Boolean)).size>1)return [];
  return hits;
 };
 const apply=matches=>{
  for(const {row,basis} of [...matches].sort((a,b)=>photoPreference(b.row)-photoPreference(a.row))){
   const url=[row.image_url,row.image_front_small_url].map(publicImageUrl).find(src=>src&&src!==exclude);
   if(image&&!photo&&url)photo={
    ...photoEvidence({...row,image_url:url},basis),
    reference_name:row.product_name||'',
    reference_brand:row.brands||'',
    reference_pack:row.quantity||'',
    reference_source:row.source||''
   };
   if(price&&!referencePrice&&row.public_price)referencePrice={...row.public_price,match_basis:row.public_price.match_basis||basis};
  }
 };
 // A fast, bounded photo path for scheduled catalog recovery. The normal
 // interactive public search still retains the full multi-provider lookup.
 if(fast){
  const localCache=(key,loader)=>remember(retailerPages,key,loader,{ttl:900000});
  const jobs=[
   ...(verifiedBarcode?[deadline(foodFacts(target.code,target.code).then(r=>r.items),5200,[])]:[]),
   deadline(citimartSearch(verifiedBarcode?target.code:keyword,{
    getHTML,remember:localCache
   }),8400,[]),
   ...(!verifiedBarcode?[]:[deadline(citimartSearch(keyword,{
    getHTML,remember:localCache
   }),8400,[])]),
   deadline(iloiloSearch(keyword),9400,[]),
   deadline(staLuciaSearch(keyword,{
    getHTML,remember:localCache
   }),9500,[]),
   deadline(lazadaSearch(keyword,{
    getJSON,remember:localCache
   }),8200,[]),
   ...(!verifiedBarcode?[deadline(retailerSearch(keyword,{
    getHTML,remember:localCache
   }),8700,[])]:[]),
   Promise.resolve(manufacturerReferences(keyword))
  ];
  const answers=await Promise.allSettled(jobs);
  const evidence=answers.flatMap(x=>x.status==='fulfilled'&&Array.isArray(x.value)?x.value:[]);
  apply(select(evidence,target));
  return {...photo,match_confidence:photo?.image_match_basis||'none',
   image_url:photo?.image_url||null,public_price:referencePrice||null};
 }
 if(initial)apply(select(initial.products,target));
 if((image&&!photo||price&&!referencePrice)&&keyword.length>=4&&size){
  const result=await findPublicProducts(keyword);
  apply(select(result.products,target));
 }
 return {...photo,match_confidence:photo?.image_match_basis||'none',
  image_url:photo?.image_url||null,public_price:referencePrice||null};
}
module.exports=async(req,res)=>{
 if(req.method!=='GET'){res.setHeader('Allow','GET');return reply(res,405,{error:'Method not allowed'})}
 const q=clean(req.query?.q,100);
 if(q.length<3||q.length>90||!/^[\p{L}\p{N} .+&'’()×,\-_/]+$/u.test(q))return reply(res,400,{error:'Enter a product name or barcode.'});
 try{
  const data=await deadline(findPublicProducts(q,req),13500,{
   products:[],sources:[],source_status:'source_timeout',
   note:'Public directories are slow. Approved store products remain available.'
  });
  return reply(res,200,data,data.source_status==='ok'?180:0);
 }catch{return reply(res,502,{error:'Public product sources are temporarily unavailable.'});}
};
module.exports.lookupReferenceDetails=lookupReferenceDetails;
module.exports._test={collectBarcodeProducts,parsePinoyPriceList,score,merge,firstSize,parseSnippetPrice,sameBarcode,parseDailyProduct,dailySearchLinks,iloiloLinks,iloiloProduct,iloiloCategoryPaths,canonicalSearch,deadline};
