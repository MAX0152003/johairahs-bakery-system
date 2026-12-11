import {createClient} from 'https://esm.sh/@supabase/supabase-js@2.95.0';
const HOST='https://johairahs-bakery-system.vercel.app';
const digest=async (b:Uint8Array)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),n=>n.toString(16).padStart(2,'0')).join('');
Deno.serve(async req=>{
 if(req.method!=='POST')return new Response('POST required',{status:405});
 const token=req.headers.get('x-photo-worker')||'';
 if(!/^[a-f0-9]{64}$/.test(token))return new Response('Unauthorized',{status:401});
 const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
 const health=await fetch(HOST+'/api/image-proxy?health=983',{signal:AbortSignal.timeout(5000)}).then(async r=>r.ok&&((await r.json()).pipeline===983)).catch(()=>false);
 if(!health)return Response.json({status:'processor-not-ready'},{status:503});
 const {data:jobs,error}=await db.rpc('claim_background_photos_v602',{p_token:token});
 if(error)return Response.json({error:'Claim rejected'},{status:error.code==='42501'?401:503});
 const results=await Promise.allSettled((jobs||[]).map(async(j:any)=>{
  let status='pending',reason='Temporary processing failure',path:string|null=null;
  try{
   const hash=await digest(new TextEncoder().encode(j.source+'|'+(j.revision||'')+'|background-v983|'+JSON.stringify(j.identity)));
   const existing=await db.from('catalog_processed_photos_v545').select('storage_path').eq('product_id',j.product_id).eq('source_hash',hash).maybeSingle();
   if(existing.error)throw Error('Manifest unavailable');
   if(existing.data){status='ready';path=existing.data.storage_path;reason='Verified cloud preview retained';return;}
   const query=new URLSearchParams({url:j.source,verified:'983',name:j.name||'',pack:j.pack_size||'',brand:j.brand||''});
   const response=await fetch(HOST+'/api/image-proxy?'+query,{signal:AbortSignal.timeout(22000)});
   if(response.status===400||response.status===422){status='review';reason='Source not supported or cutout could not be safely verified';return;}
   if(!response.ok||response.headers.get('X-JHB-Source-QA')!=='v983-passed')throw Error('Verified processor unavailable');
   const bytes=new Uint8Array(await response.arrayBuffer());
   if(!bytes.length||bytes.length>100000||response.headers.get('content-type')?.split(';')[0]!=='image/png')throw Error('Invalid verified output');
   const {data:current,error:readError}=await db.from('products').select('image_url,image_url_locked,photo_revision,active,merged_into,name,pack_size,barcode,brand').eq('id',j.product_id).single();
   if(readError||!current?.active||current.merged_into||JSON.stringify([current.name||'',current.pack_size||'',current.barcode||'',current.brand||''])!==JSON.stringify(j.identity)||current.image_url!==j.source||String(current.photo_revision||'')!==String(j.revision||'')){status='review';reason='Source or product identity changed';return;}
   path=j.owner_id+'/'+j.product_id+'/processed-'+hash+'.png';
   const bucket=db.storage.from('catalog-product-photos'),upload=await bucket.upload(path,bytes,{contentType:'image/png',upsert:false,cacheControl:'31536000'});
   if(upload.error){path=null;throw Error('Upload not available');}
   const insert=await db.from('catalog_processed_photos_v545').insert({product_id:j.product_id,owner_id:j.owner_id,source_hash:hash,content_hash:await digest(bytes),storage_path:path,byte_size:bytes.length,kind:'transparent'});
   if(insert.error){await bucket.remove([path]);path=null;throw Error('Cloud storage budget or manifest unavailable');}
   status='ready';reason='Original source and final cutout verified';
  }catch(e){reason=String(e instanceof Error?e.message:'Temporary failure').slice(0,140);}
  finally{await db.rpc('finish_background_photo_v602',{p_id:j.product_id,p_lease:j.lease,p_status:status,p_path:status==='ready'?path:null,p_reason:reason});}
 }));
 return Response.json({claimed:results.length});
});
