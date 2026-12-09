select cron.schedule('bakery-native-notifications-v626','*/10 * * * *',$job$
 select net.http_post(url:='https://zeofwszebbvfiemrafjp.supabase.co/functions/v1/native-notifications',headers:=jsonb_build_object('Content-Type','application/json','x-native-push-worker',(select decrypted_secret from vault.decrypted_secrets where name='bakery_native_push_worker_v626')),body:='{}'::jsonb,timeout_milliseconds:=60000);
$job$);
