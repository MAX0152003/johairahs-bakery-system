import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.95.0';
import webpush from 'npm:web-push@3.6.7';
const ORIGINS=new Set(['https://johairahs-bakery-system.vercel.app','https://johairahs-bakery-ai-preview.onrender.com']);
const TABLE='native_push_subscriptions_v626';
function endpointAllowed(raw:unknown){try{if(typeof raw!=='string'||raw.length>2000)return false;const u=new URL(raw),h=u.hostname;return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&!u.hash&&(
 h==='fcm.googleapis.com'&&u.pathname.startsWith('/fcm/send/')||
 h==='updates.push.services.mozilla.com'&&u.pathname.startsWith('/wpush/')||
 h==='web.push.apple.com'||/^[a-z0-9-]+\.push\.apple\.com$/.test(h)||
 /^[a-z0-9-]+\.notify\.windows\.com$/.test(h));}catch{return false;}}
const keyOk=(s:unknown,n:number)=>typeof s==='string'&&s.length===n&&/^[A-Za-z0-9_-]+$/.test(s);
async function keys(db:any){const current=await db.rpc('native_push_keys_v626',{});if(current.error)throw Error('Keys unavailable');if(current.data)return current.data;const k=webpush.generateVAPIDKeys();const result=await db.rpc('native_push_keys_v626',{p_public:k.publicKey,p_private:k.privateKey});if(result.error||!result.data)throw Error('Keys unavailable');return result.data;}
Deno.serve(async req=>{
 const origin=req.headers.get('origin')||'',cors={'Access-Control-Allow-Origin':ORIGINS.has(origin)?origin:'https://johairahs-bakery-system.vercel.app','Access-Control-Allow-Headers':'authorization,apikey,x-client-info,content-type','Access-Control-Allow-Methods':'POST,OPTIONS','Vary':'Origin','Cache-Control':'no-store'};
 const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:cors});
 if(origin&&!ORIGINS.has(origin))return reply({error:'Origin not allowed'},403);
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return reply({error:'POST required'},405);
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
 try{
  const worker=req.headers.get('x-native-push-worker')||'';
  if(worker){
   if(!/^[a-f0-9]{64}$/.test(worker))return reply({error:'Unauthorized'},401);
   const claimed=await db.rpc('claim_native_push_v626',{p_token:worker});
   if(claimed.error)return reply({error:'Unauthorized'},401);
   const vapid=await keys(db),jobs=claimed.data||[];let sent=0,failed=0;
   const cutoff=new Date().toISOString();
   await Promise.all(jobs.map(async(row:any)=>{
    const profile=await db.from('profiles').select('role,active').eq('user_id',row.user_id).maybeSingle();
    if(profile.error){failed++;return;}
    if(!profile.data?.active||!['owner','staff'].includes(profile.data.role)||!endpointAllowed(row.endpoint)){await db.from(TABLE).delete().eq('endpoint',row.endpoint).eq('user_id',row.user_id);return;}
    const isOwner=profile.data.role==='owner',time=isOwner?'created_at':'reviewed_at';
    let query=db.from('staff_price_estimates').select('id',{count:'exact',head:true}).eq('submission_action','explicit_staff_estimate').gt(time,row.last_event_at).lte(time,cutoff);
    query=isOwner?query.eq('status','pending'):query.eq('submitted_by',row.user_id).neq('status','pending');
    const events=await query;if(events.error){failed++;return;}
    if(!events.count){await db.from(TABLE).update({last_event_at:cutoff}).eq('endpoint',row.endpoint).eq('user_id',row.user_id).eq('updated_at',row.updated_at);return;}
    let badge=0;if(isOwner){const pending=await db.from('staff_price_estimates').select('id',{count:'exact',head:true}).eq('status','pending').eq('submission_action','explicit_staff_estimate');badge=Math.min(99,pending.count||0);}
    try{await webpush.sendNotification({endpoint:row.endpoint,keys:{p256dh:row.p256dh,auth:row.auth_key}},JSON.stringify({badge}),{TTL:1800,timeout:7000,vapidDetails:{subject:'https://johairahs-bakery-system.vercel.app',publicKey:vapid.publicKey,privateKey:vapid.privateKey}});sent++;await db.from(TABLE).update({last_event_at:cutoff}).eq('endpoint',row.endpoint).eq('user_id',row.user_id).eq('updated_at',row.updated_at);}
    catch(e:any){failed++;if(e?.statusCode===404||e?.statusCode===410)await db.from(TABLE).delete().eq('endpoint',row.endpoint).eq('user_id',row.user_id).eq('updated_at',row.updated_at);}
   }));
   return reply({claimed:jobs.length,sent,failed});
  }
  const token=req.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];if(!token)return reply({error:'Sign in required'},401);
  const auth=await db.auth.getUser(token);const uid=auth.data.user?.id;if(auth.error||!uid)return reply({error:'Sign in required'},401);
  const profile=await db.from('profiles').select('active,role').eq('user_id',uid).maybeSingle();if(profile.error||!profile.data?.active||!['owner','staff'].includes(profile.data.role))return reply({error:'Store membership required'},403);
  const body=await req.json().catch(()=>({}));if(body.action==='config'){const vapid=await keys(db);const endpoint=body.endpoint;let registered=false;if(endpointAllowed(endpoint)){const row=await db.from(TABLE).select('endpoint').eq('endpoint',endpoint).eq('user_id',uid).maybeSingle();registered=Boolean(row.data&&!row.error);}return reply({publicKey:vapid.publicKey,registered});}
  if(body.action==='unsubscribe'){if(!endpointAllowed(body.endpoint))return reply({error:'Invalid endpoint'},400);const result=await db.from(TABLE).delete().eq('endpoint',body.endpoint).eq('user_id',uid);return result.error?reply({error:'Could not unsubscribe'},503):reply({ok:true});}
  if(body.action==='subscribe'){
   const s=body.subscription;if(!endpointAllowed(s?.endpoint)||!keyOk(s?.keys?.p256dh,87)||!keyOk(s?.keys?.auth,22))return reply({error:'Invalid subscription'},400);
   const existing=await db.from(TABLE).select('endpoint,user_id').eq('endpoint',s.endpoint).maybeSingle();if(existing.error)return reply({error:'Subscription unavailable'},503);
   if(existing.data&&existing.data.user_id!==uid)return reply({error:'Disable the previous account subscription first'},409);
   const count=await db.from(TABLE).select('endpoint',{count:'exact',head:true}).eq('user_id',uid);if(count.error||!existing.data&&(count.count||0)>=5)return reply({error:'Device limit reached'},409);
   const stamp=new Date().toISOString();const row={endpoint:s.endpoint,user_id:uid,p256dh:s.keys.p256dh,auth_key:s.keys.auth,last_event_at:stamp,next_check_at:stamp,updated_at:stamp};
   const result=existing.data?await db.from(TABLE).update(row).eq('endpoint',s.endpoint).eq('user_id',uid):await db.from(TABLE).insert(row);
   return result.error?reply({error:'Subscription not saved'},503):reply({ok:true});
  }
  return reply({error:'Invalid action'},400);
 }catch{return reply({error:'Notification service unavailable'},503);}
});
