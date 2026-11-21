'use strict';
const {FREE_AI_ONLY}=require('./free-ai-policy.js');
// Optional server-side image recognition. Never expose model keys in app.js or config.js.
const reply=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
const clean=s=>String(s||'').replace(/[\x00-\x1F\x7F]/g,'').trim().slice(0,100);
const safeJSON=text=>{try{const t=String(text||'').replace(/```(?:json)?/g,'').trim();return JSON.parse(t)}catch{return null}};
const NORMALIZE=x=>{
 if(!x||typeof x!=='object')return null;
 const name=clean(x.name),brand=clean(x.brand),size=clean(x.size),query=clean(x.search_query||[brand,name,size].filter(Boolean).join(' '));
 if(query.length<3||query.length>90)return null;
 return {name,brand,size,search_query:query,confidence:['high','medium','low'].includes(x.confidence)?x.confidence:'low'};
};
async function geminiVision(bytes,mime){
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},body:JSON.stringify({contents:[{parts:[{text:'Identify the visible retail product package in this image for a Philippine mini store. Return ONLY JSON {"name":"exact product or product type","brand":"brand if readable","size":"grams/ml/pcs if visible","search_query":"brand name pack size as written","confidence":"high|medium|low"}. Do not hallucinate unreadable text, exact variant, weight or prices. If unsure identify generic type with low confidence.'},{inline_data:{mime_type:mime,data:bytes}}]}],generationConfig:{temperature:0.1,responseMimeType:'application/json',maxOutputTokens:280}}),signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('Gemini image service unavailable');const data=await r.json();return NORMALIZE(safeJSON(data.candidates?.[0]?.content?.parts?.[0]?.text));
}
async function openAIVision(bytes,mime){
 const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+process.env.OPENAI_API_KEY},body:JSON.stringify({model:process.env.OPENAI_VISION_MODEL||'gpt-4.1-mini',input:[{role:'user',content:[{type:'input_text',text:'Identify this Philippine grocery product package; return ONLY a JSON object with keys name,brand,size,search_query,confidence (high|medium|low). Do not invent details or prices.'},{type:'input_image',image_url:`data:${mime};base64,${bytes}` }]}],max_output_tokens:250}),signal:AbortSignal.timeout(15000)});
 if(!r.ok)throw Error('OpenAI image service unavailable');const data=await r.json();const text=data.output?.flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n')||'';return NORMALIZE(safeJSON(text));
}
module.exports=async(req,res)=>{
 if(req.method!=='POST'){res.setHeader('Allow','POST');return reply(res,405,{error:'Method not allowed'})}
 if(FREE_AI_ONLY)return reply(res,503,{error:'Cloud OpenAI/Gemini vision is disabled in no-billing mode. Use free camera barcode recognition and on-device OCR.',free_ai_only:true});
 if(!process.env.GEMINI_API_KEY&&!process.env.OPENAI_API_KEY)return reply(res,501,{error:'Cloud AI camera is not configured. Using on-device label recognition.'});
 const token=String(req.headers?.authorization||'').match(/^Bearer\s+([^\s]+)$/i)?.[1];
 const publicKey=process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY;
 if(!token||!publicKey)return reply(res,401,{error:'Please sign in to use online AI camera'});
 try{
  const check=await fetch((process.env.SUPABASE_URL||'https://zeofwszebbvfiemrafjp.supabase.co')+'/auth/v1/user',{headers:{apikey:publicKey,Authorization:'Bearer '+token},signal:AbortSignal.timeout(3700)});
  if(!check.ok)return reply(res,401,{error:'Session expired; please sign in again'});
  const user=await check.json();if(!user.id)return reply(res,401,{error:'Invalid account'});
  const profile=await fetch((process.env.SUPABASE_URL||'https://zeofwszebbvfiemrafjp.supabase.co')+'/rest/v1/profiles?select=role,active&user_id=eq.'+encodeURIComponent(user.id),{headers:{apikey:publicKey,Authorization:'Bearer '+token},signal:AbortSignal.timeout(3600)});
  if(!profile.ok)return reply(res,403,{error:'Active team membership required'});
  const records=await profile.json();if(!Array.isArray(records)||!records.some(x=>x.active&&['owner','staff'].includes(x.role)))return reply(res,403,{error:'Active team membership required'});
 }catch{return reply(res,503,{error:'Could not validate account'});}
 const body=typeof req.body==='string'?(()=>{try{return JSON.parse(req.body)}catch{return null}})():req.body;
 const image=body?.image;const mime=body?.mime_type;
 if(!['image/jpeg','image/png','image/webp'].includes(mime)||typeof image!=='string'||image.length>7_000_000||image.length<30||!/^[a-zA-Z0-9+/]+={0,2}$/.test(image))return reply(res,400,{error:'Please use a JPG, PNG, or WebP image under 5 MB.'});
 const attempts=[process.env.GEMINI_API_KEY?()=>geminiVision(image,mime):null,process.env.OPENAI_API_KEY?()=>openAIVision(image,mime):null].filter(Boolean);
 for(let i=0;i<attempts.length;i++)try{const result=await attempts[i]();if(result)return reply(res,200,{...result,provider:i===0&&process.env.GEMINI_API_KEY?'Gemini':'OpenAI',requires_verification:true});}catch{}
 return reply(res,502,{error:'AI could not identify this picture. Try a clearer photo or enter the name.'});
};