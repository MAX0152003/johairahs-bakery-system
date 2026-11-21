/* AI Workforce: opt-in, role-based assistant for signed-in bakery staff. */
(()=>{
 const roles=['Systems Architect','Data & Pricing Analyst','UI/UX Designer','QA Tester & Bug Fixer','Project Manager'];
 let opened=false,working=false;
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mounted(){return !!document.querySelector('.topbar')&&!document.querySelector('#loginform')}
 function create(){
  if(document.querySelector('#aiWorkforceLauncher')||!mounted())return;
  const launch=document.createElement('button');launch.id='aiWorkforceLauncher';launch.type='button';launch.className='ai-workforce-launcher';launch.textContent='✦ AI Team';launch.setAttribute('aria-label','Open AI Workforce assistant');
  launch.onclick=()=>open();document.body.append(launch);
 }
 function open(){
  if(document.querySelector('#aiWorkforceDialog')){document.querySelector('#aiWorkforceDialog').showModal();return}
  const d=document.createElement('dialog');d.id='aiWorkforceDialog';d.className='ai-workforce-dialog';d.innerHTML='<div class="ai-workforce-head"><div><small>JOHAIRAH’S BAKERY · AI WORKFORCE</small><h2>AI Team</h2></div><button type="button" class="ai-workforce-close" aria-label="Close assistant">✕</button></div><div class="ai-workforce-intro"><strong>AI team clocked in and ready.</strong><p>What is our first task or system issue?</p></div><div class="ai-workforce-roles"></div><div class="ai-workforce-messages" role="log" aria-live="polite"></div><form class="ai-workforce-form"><label for="aiWorkforceTask">Describe a bug, product search issue, pricing concern or feature request</label><textarea id="aiWorkforceTask" maxlength="1600" rows="3" required placeholder="Example: Why are public product searches failing?"></textarea><div class="ai-workforce-actions"><small>Suggestions require review. No automatic code or price changes.</small><button type="submit">Ask AI Team</button></div></form>';
  d.querySelector('.ai-workforce-roles').innerHTML=roles.map((r,i)=>'<span>'+String(i+1)+'. '+esc(r)+'</span>').join('');
  d.querySelector('.ai-workforce-close').onclick=()=>d.close();
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.querySelector('form').onsubmit=submit;
  document.body.append(d);d.showModal();d.querySelector('textarea').focus();
 }
 function append(d,who,message){const box=document.createElement('div');box.className='ai-workforce-message '+who;const label=document.createElement('strong');label.textContent=who==='user'?'You':'AI Workforce';const body=document.createElement('p');body.textContent=message;box.append(label,body);d.querySelector('.ai-workforce-messages').append(box);box.scrollIntoView({block:'nearest'});return box}
 async function submit(e){
  e.preventDefault();if(working)return;const d=e.currentTarget.closest('dialog'),area=d.querySelector('textarea'),message=area.value.trim();if(!message)return;
  append(d,'user',message);area.value='';working=true;const button=d.querySelector('button[type=submit]');button.disabled=true;button.textContent='Analyzing…';const placeholder=append(d,'assistant','Checking AI availability…');
  try{
   const config=window.JOHAIRAH_CONFIG||{};
   if(!config.url||!config.publishableKey)throw Error('Account configuration is unavailable.');
   const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.95.0');
   const db=createClient(config.url,config.publishableKey,{auth:{persistSession:true,autoRefreshToken:false,detectSessionInUrl:false}});
   const {data:{session}}=await db.auth.getSession();if(!session?.access_token)throw Error('Please sign in to use the AI team.');
   const r=await fetch('/api/ai-workforce',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.access_token},body:JSON.stringify({message}),signal:AbortSignal.timeout(24000)});
   const data=await r.json();if(!r.ok)throw Error(data.error||'AI service unavailable');
   placeholder.querySelector('p').textContent=data.answer;
  }catch(error){placeholder.querySelector('p').textContent='AI unavailable: '+String(error.message||error)+'. The team has not made any system changes.'}
  finally{working=false;button.disabled=false;button.textContent='Ask AI Team'}
 }
 const observer=new MutationObserver(()=>{if(mounted())create();else{document.querySelector('#aiWorkforceLauncher')?.remove();document.querySelector('#aiWorkforceDialog')?.remove()}});
 observer.observe(document.documentElement,{childList:true,subtree:true});create();
})();
