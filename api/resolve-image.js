'use strict';
/** Resolve image-sharing and retailer product-page links into an actual
 * image URL. The server fetches only known storefronts and Google Images
 * share pages. Direct public HTTPS images can come from any website.
 */
const PAGE_ORIGINS=new Set([
 'https://share.google','https://www.google.com','https://google.com',
 'https://store.iloilosupermart.com','https://www.citimartdelivery.com.ph','https://staluciagrocers.com',
]);
const clean=s=>String(s||'').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"')
 .replace(/&#39;|&#x27;|&apos;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>');
function validPublicUrl(raw){
 try{
  const url=new URL(String(raw||'').trim());
  const h=url.hostname.toLowerCase();
  if(url.protocol!=='https:'||url.username||url.password||url.port||url.href.length>1000)return '';
  if(h==='localhost'||h.endsWith('.localhost')||h.endsWith('.local')||
     h.endsWith('.internal')||h.endsWith('.test')||h.endsWith('.invalid')||
     h==='0.0.0.0'||/^\d{1,3}(?:\.\d{1,3}){3}$/.test(h)||h.includes(':'))return '';
  return url.href;
 }catch{return ''}
}
const knownImagePage=value=>{
 try{
  const u=new URL(value);
  if(!PAGE_ORIGINS.has(u.origin))return false;
  if(u.hostname==='share.google')return /^\/images\/[A-Za-z0-9_-]+\/?$/.test(u.pathname);
  if(u.hostname.includes('google.com'))return /^\/(?:imgres|url|search|share\.google)(?:\/|$)/.test(u.pathname);
  if(u.hostname==='store.iloilosupermart.com')return /^\/product\/[a-z0-9-]+\/?$/i.test(u.pathname);
  if(u.hostname==='www.citimartdelivery.com.ph')return /^\/products\/\d+\/?$/.test(u.pathname);
  if(u.hostname==='staluciagrocers.com')return /^\/products\/[a-z0-9-]+\/?$/i.test(u.pathname);
  return false;
 }catch{return false}
};
function meta(html,name){
 for(const t of String(html||'').match(/<meta\b[^>]*>/gi)||[]){
  const property=t.match(/\b(?:name|property|itemprop)\s*=\s*(["'])(.*?)\1/i)?.[2];
  if(property?.toLowerCase()!==name.toLowerCase())continue;
  return clean(t.match(/\bcontent\s*=\s*(["'])([\s\S]*?)\1/i)?.[2]||'');
 }
 return '';
}
function googleImageParams(raw){
 const decoded=clean(String(raw||'')).replace(/&amp;/gi,'&');
 for(const m of decoded.matchAll(/(?:\?|&)(?:imgurl|img_url)=([^&"'<> ]+)/gi)){
  try{const url=validPublicUrl(decodeURIComponent(m[1]));if(url)return url}catch{}
 }
 return '';
}
function extractSharedImage(markup){
 const title=clean(markup.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]||'');
 const titleLink=title.match(/Google Image Result for (https:\/\/\S+)/i)?.[1];
 const candidates=[googleImageParams(markup),validPublicUrl(titleLink)];
 for(const candidate of candidates){
  if(!candidate)continue;
  const host=new URL(candidate).hostname;
  if(host!=='share.google'&&!host.endsWith('.google.com'))return candidate;
 }
 return '';
}
function extractProductImage(markup){
 const og=meta(markup,'og:image:secure_url')||meta(markup,'og:image')||meta(markup,'twitter:image');
 if(validPublicUrl(og))return validPublicUrl(og);
 const img=markup.match(/<img\b[^>]*(?:\b(?:data-large_image|data-src|src))\s*=\s*(["'])(https:\/\/[^"'<>]+)\1[^>]*>/i)?.[2];
 if(validPublicUrl(img))return validPublicUrl(img);
 return '';
}
async function pageMarkup(page,fetcher=fetch){
 let next=page;
 for(let n=0;n<3;n++){
  if(!knownImagePage(next)){const target=new URL(next);throw Error('unsupported_page:'+target.hostname+target.pathname.slice(0,60));}
  const response=await fetcher(next,{
   redirect:'manual',signal:AbortSignal.timeout(6500),
   headers:{Accept:'text/html,application/xhtml+xml','User-Agent':'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'}
  });
  if([301,302,303,307,308].includes(response.status)){
   const dest=response.headers.get('location');if(!dest)throw Error('redirect_missing');
   const nextUrl=new URL(dest,next).href;
   // A Google imgres redirect already includes the original image URL.
   const embedded=googleImageParams(nextUrl);
   if(embedded&&new URL(next).hostname.includes('google'))return {markup:'<title>Google Image Result for '+embedded+'</title>',page:next};
   next=nextUrl;continue;
  }
  if(!response.ok)throw Error('unavailable_page');
  const type=response.headers.get('content-type')||'';
  if(!/^text\/html|^application\/xhtml\+xml/i.test(type))throw Error('not_html');
  if(Number(response.headers.get('content-length')||0)>800000)throw Error('oversize_page');
  const reader=response.body?.getReader();
  if(!reader)throw Error('empty_page');
  const parts=[];let nbytes=0;
  try{
   while(nbytes<800000){
    const chunk=await reader.read();if(chunk.done)break;
    nbytes+=chunk.value.length;if(nbytes>800000)throw Error('oversize_page');
    parts.push(chunk.value);
   }
  }finally{await reader.cancel().catch(()=>{})}
  return {markup:Buffer.concat(parts.map(x=>Buffer.from(x))).toString('utf8'),page:next};
 }
 throw Error('too_many_redirects');
}
async function resolveImageAddress(value,{fetcher=fetch}={}){
 const candidate=validPublicUrl(value);if(!candidate)return {error:'Please use a public HTTPS image or product-page link.'};
 // The browser verifies the actual media, so no server-side arbitrary
 // outbound HTTP request is needed for direct image URLs.
 if(!knownImagePage(candidate))return {image_url:candidate,source_url:'',kind:'direct'};
 try{
  const {markup,page}=await pageMarkup(candidate,fetcher);
  const isGoogle=new URL(page).hostname.includes('google');
  const image=isGoogle?extractSharedImage(markup):extractProductImage(markup);
  if(!image)return {error:'This page did not expose a usable product picture.',error_code:'no_image_found'};
  const imageUrl=validPublicUrl(image);
  if(!imageUrl)return {error:'The extracted image address is not public HTTPS.'};
  return {image_url:imageUrl,source_url:isGoogle?'':page,kind:isGoogle?'google_share':'retailer_page'};
 }catch(error){
  const reason=String(error?.message||'');
  return {error:'The source page is unavailable or does not expose a public image.',
   error_code:reason.startsWith('unsupported_page:')?reason.slice(0,100):['unsupported_page','redirect_missing','unavailable_page','not_html','oversize_page','empty_page','too_many_redirects'].includes(reason)?reason:'source_request_failed'};
 }
}
module.exports=async(req,res)=>{
 const send=(code,body)=>{res.statusCode=code;res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.end(JSON.stringify(body))};
 if(req.method!=='GET'){res.setHeader('Allow','GET');return send(405,{error:'Only GET supported'});}
 const input=String(req.query?.url||'').trim();
 if(input.length>1000)return send(400,{error:'Link is too long'});
 const result=await resolveImageAddress(input);
 return send(result.error?422:200,result);
};
module.exports._test={validPublicUrl,knownImagePage,meta,googleImageParams,extractSharedImage,extractProductImage,resolveImageAddress};
