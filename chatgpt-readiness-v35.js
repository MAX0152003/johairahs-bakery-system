/* V35: Read-only integration health — no OAuth tokens or keys touch the browser. */
(()=>{
 let pending=false,last=0;
 const setup=async()=>{
  const status=document.getElementById('chatgptConnectionStatus');
  if(!status||status.dataset.loading||Date.now()-last<10000)return;
  status.dataset.loading='yes';last=Date.now();
  try{
   const response=await fetch('/api/chatgpt-readiness',{headers:{Accept:'application/json'},cache:'no-store',signal:AbortSignal.timeout(5000)});
   if(!response.ok)throw Error('Unavailable');
   const info=await response.json();
   if(!status.isConnected)return;
   status.textContent=info.status==='client_id_received_integration_not_yet_active'
     ?'Client ID configured · Authorization not enabled yet'
     :'Not connected · OpenAI approval required';
  }catch{if(status.isConnected)status.textContent='Not connected · Connection setup unavailable'}
  finally{delete status.dataset.loading}
 };
 const root=document.getElementById('app')||document.body;
 new MutationObserver(()=>{
  if(pending)return;pending=true;
  setTimeout(()=>{pending=false;void setup()},240);
 }).observe(root,{childList:true,subtree:true});
 void setup();
})();
