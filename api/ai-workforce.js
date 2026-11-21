'use strict';
const {FREE_AI_ONLY}=require('./free-ai-policy.js');
const roster=[
 ['AI Systems Architect & Lead Developer','Architecture, API integration and search pipeline'],
 ['AI Data & Pricing Analyst','Product identity, sources, pack sizes and price quality'],
 ['AI UI/UX & Product Designer','Accessible layouts, product lists and responsive design'],
 ['AI QA Tester & Bug Fixer','Errors, timeouts, rate limits and regressions'],
 ['AI Project Manager','Priorities, action plan and risks']
];
const instruction=`You are the central AI Workforce for Johairah's Bakery product discovery and price comparison. Adopt only relevant roles from: AI Systems Architect & Lead Developer (Builder); AI Data & Pricing Analyst (Analyzer); AI UI/UX & Product Designer (Designer); AI QA Tester & Bug Fixer (Mechanic); AI Project Manager (Coordinator). Triage each task; collaborate and execute by role; provide concrete, actionable fixes, code or tests; end with one additional price-scanning risk or improvement. Use clear role labels. Never claim to have run code, modified the system, deployed, monitored, scraped, or tested unless an actual tool performed it. Never invent prices, links, citations or test results. Respect website access restrictions, CAPTCHAs, robots.txt and rate limits. Never approve store prices or modify inventory without human confirmation. You can provide advice, not autonomous operations. Do not reveal credentials. Acknowledge "AI team clocked in and ready" when greeting and ask for the first task.`;
const send=(res,status,data)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(data))};
module.exports=async(req,res)=>{
 if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
 if(FREE_AI_ONLY)return send(res,503,{error:'Hosted AI is disabled in no-billing mode. Free search and product scanning remain available.',free_ai_only:true});
 let raw='';try{for await(const chunk of req){raw+=chunk;if(raw.length>18000)throw Error('Request too large')}}catch{return send(res,413,{error:'Request too large'})}
 let data;try{data=JSON.parse(raw)}catch{return send(res,400,{error:'Invalid JSON'})}
 const message=String(data.message||'').trim().slice(0,1600);
 if(!message)return send(res,400,{error:'Enter a task or system issue'});
 const key=process.env.GEMINI_API_KEY;
 if(!key)return send(res,503,{error:'AI assistant needs a server-side Gemini API key configured in Render. No AI response was generated.',roles:roster.map(r=>r[0])});
 // Require a valid authenticated bakery account before consuming the optional AI quota.
 const token=String(req.headers.authorization||'').match(/^Bearer\s+([^\s]+)$/i)?.[1];
 const supabase=process.env.SUPABASE_URL||'https://zeofwszebbvfiemrafjp.supabase.co';
 const anon=process.env.SUPABASE_PUBLISHABLE_KEY||process.env.SUPABASE_ANON_KEY;
 if(!token||!anon)return send(res,401,{error:'Sign in to use the AI Workforce.'});
 try{const r=await fetch(supabase+'/auth/v1/user',{headers:{Authorization:'Bearer '+token,apikey:anon},signal:AbortSignal.timeout(4500)});if(!r.ok)return send(res,401,{error:'Session expired. Please sign in again.'})}catch{return send(res,503,{error:'Authentication verification unavailable.'})}
 try{
  const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:instruction}]},contents:[{role:'user',parts:[{text:message}]}],generationConfig:{temperature:0.25,maxOutputTokens:1100}}),signal:AbortSignal.timeout(18000)});
  if(!response.ok)return send(res,response.status===429?429:502,{error:response.status===429?'AI quota reached. Try again later.':'AI provider unavailable. Try again later.'});
  const body=await response.json();const answer=body.candidates?.[0]?.content?.parts?.map(x=>x.text||'').join('\n').trim();
  if(!answer)return send(res,502,{error:'AI returned no response.'});
  return send(res,200,{answer,model:'Gemini 2.5 Flash',advisory:true});
 }catch{return send(res,504,{error:'AI response timed out. Try a shorter question.'})}
};
