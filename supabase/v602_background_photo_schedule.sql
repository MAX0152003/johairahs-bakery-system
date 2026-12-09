-- Run only after the verified Vercel processor and Edge worker are deployed.
select vault.create_secret(encode(extensions.gen_random_bytes(32),'hex'),'bakery_photo_worker_v602') where not exists(select 1 from vault.secrets where name='bakery_photo_worker_v602');
select cron.schedule('bakery-photo-repair-v602','*/2 * * * *',$job$
 select net.http_post(url:='https://zeofwszebbvfiemrafjp.supabase.co/functions/v1/catalog-photo-worker',
 headers:=jsonb_build_object('Content-Type','application/json','x-photo-worker',(select decrypted_secret from vault.decrypted_secrets where name='bakery_photo_worker_v602')),
 body:='{}'::jsonb,timeout_milliseconds:=60000);
$job$);
