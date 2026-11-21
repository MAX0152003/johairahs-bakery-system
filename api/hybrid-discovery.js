'use strict';
/* No-billing hybrid web discovery. Licensed/public data references are searched
 * in api/public-search.js. This route provides optional operator-controlled
 * SearXNG web links plus Wikimedia context, never verified product records.
 * No search snippet is turned into a product, image, price, or DB record.
 */
const cache=new Map();
const USER_AGENT='JohairahsBakery/0.8 (https://johairahs-bakery-ai-preview.onrender.com; source-attributed product reference research)';
const text=v=>String(v??'').replace(/[\x00-\x1f\x7f]/g,'').trim().slice(0,380);
const esc=q=>encodeURIComponent(String(q).slice(0,125));
const validHttp=url=>{try{
 const u=new URL(url);
 if(u.protocol!=='https:'||u.username||u.password||u.port)return '';
 const hostname=u.hostname.replace(/^\[|\]$/g,'');
 if(/^(?:localhost(?:\.|$)|127\.|0\.|10\.|192\.168\.|169\.254\.|172\.(?:1[6-9]|2\d|3[01])\.|::1$|fc[0-9a-f]{2}:|fd[0-9a-f]{2}:|fe80:)/i.test(hostname))return '';
 return u.href.slice(0,700);
}catch{return ''}};
const stripMarkup=v=>text(String(v||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;|&#160;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&#039;/gi,"'").replace(/\s+/g,' '));
const cleanQuery=v=>text(v).slice(0,90);
const searchLinks=q=>{
 const phrase=String(q).slice(0,90),query=esc(phrase+' Philippines product');
 return [
  {name:'Google Web',icon:'search',url:'https://www.google.com/search?q='+query,description:'Search public websites'},
  {name:'Google Images',icon:'image',url:'https://www.google.com/search?tbm=isch&q='+query,description:'Inspect packaging photos'},
  {name:'Bing Web',icon:'globe',url:'https://www.bing.com/search?q='+query,description:'Additional web results'},
  {name:'DuckDuckGo',icon:'globe',url:'https://duckduckgo.com/?q='+query,description:'Alternative search engine'},
  {name:'Shopee PH',icon:'shopping-bag',url:'https://shopee.ph/search?keyword='+esc(phrase),description:'Check seller listings manually'},
  {name:'Lazada PH',icon:'shopping-bag',url:'https://www.lazada.com.ph/catalog/?q='+esc(phrase),description:'Check seller listings manually'}
 ];
};
async function wikipedia(q){
 if(/^\d{8,14}$/.test(q))return [];
 // Wikipedia is general product or brand context, NOT a pack, price, image
 // or catalog match. Any returned text is explicitly source-attributed.
 const terms=q.replace(/\b\d+(?:[.,]\d+)?\s?(?:kg|g|ml|l|pcs?|pieces?|sachets?)\b/gi,' ').trim();
 if(terms.length<3)return [];
 const url='https://en.wikipedia.org/w/rest.php/v1/search/page?q='+esc(terms)+'&limit=3';
 try{
  const response=await fetch(url,{headers:{Accept:'application/json','User-Agent':USER_AGENT},signal:AbortSignal.timeout(5000)});
  if(!response.ok)return [];
  const data=await response.json();
  return (Array.isArray(data.pages)?data.pages:[]).slice(0,3).map(item=>{
   const title=text(item.title||'');
   const slug=String(item.key||'').slice(0,180);
   const href=validHttp('https://en.wikipedia.org/wiki/'+encodeURIComponent(slug).replace(/%2F/gi,'/'));
   if(!title||!slug||!href)return null;
   return {title,url:href,snippet:stripMarkup(item.excerpt||item.description||'').slice(0,240),
    publisher:'Wikipedia',kind:'general_context',confidence:'Context only · not exact SKU',
    eligibility:'not_for_catalog'};
  }).filter(Boolean);
 }catch{return []}
}
function configuredSearx(){
 const src=process.env.SEARCH_METASEARCH_URL||'';
 const url=validHttp(src);
 if(!url)return null;
 const u=new URL(url);
 if(!u.hostname.includes('.')||u.pathname!=='/'||u.search||u.hash)return null;
 return u;
}
async function searx(q){
 const base=configuredSearx();
 if(!base)return {status:'not_configured',results:[]};
 try{
  const u=new URL('/search',base);
  u.searchParams.set('q',q+' Philippines product');
  u.searchParams.set('format','json');
  u.searchParams.set('language','en');
  u.searchParams.set('categories','general');
  const response=await fetch(u,{headers:{Accept:'application/json','User-Agent':USER_AGENT},signal:AbortSignal.timeout(5200),redirect:'error'});
  if(!response.ok)return {status:'unavailable',results:[]};
  const data=await response.json();
  if(!Array.isArray(data.results))return {status:'unavailable',results:[]};
  const matches=[],known=new Set();
  for(const result of data.results){
   const url=validHttp(result.url);
   const title=text(result.title||'');
   if(!url||!title||known.has(url))continue;
   const queryTerms=q.toLowerCase().split(/\s+/).filter(s=>s.length>=3);
   const hay=(title+' '+text(result.content||'')).toLowerCase();
   if(queryTerms.length && queryTerms.filter(t=>hay.includes(t)).length<Math.max(1,Math.ceil(queryTerms.length*.5)))continue;
   known.add(url);
   matches.push({title,url,snippet:stripMarkup(result.content).slice(0,245),
    publisher:new URL(url).hostname.replace(/^www\./,''),kind:'web_discovery',
    confidence:'Web listing · unverified',eligibility:'not_for_catalog'});
   if(matches.length>=6)break;
  }
  return {status:'available',results:matches};
 }catch{return {status:'unavailable',results:[]}}
}
function reply(res,status,data){
 res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 res.end(JSON.stringify(data));
}
module.exports=async(req,res)=>{
 if(req.method!=='GET'){res.setHeader('Allow','GET');return reply(res,405,{error:'Method not allowed'})}
 const q=cleanQuery(req.query?.q||'');
 if(q.length<3||q.length>90||!/^[\p{L}\p{N} .+&'()\-_/]+$/u.test(q))
  return reply(res,400,{error:'Enter a product name or barcode'});
 const key=q.toLowerCase(),prior=cache.get(key);
 if(prior&&prior.expires>Date.now())return reply(res,200,prior.data);
 const [context,web]=await Promise.all([wikipedia(q),searx(q)]);
 const data={
  mode:'hybrid_free',
  context_results:context,
  web_results:web.results,
  web_status:web.status,
  search_links:searchLinks(q),
  automatic_web_results:web.status==='available',
  caution:'Search results are discovery links only. Do not treat snippets, prices or photos as verified product facts. Owner approval is required for catalog changes.',
  saved_to_database:false,
  paid_api_used:false
 };
 if(cache.size>110)cache.delete(cache.keys().next().value);
 cache.set(key,{data,expires:Date.now()+4*60*1000});
 return reply(res,200,data);
};
module.exports._test={cleanQuery,searchLinks,configuredSearx,validHttp,searx,wikipedia};
