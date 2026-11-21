(()=>{
 let pending=false;
 const setup=()=>{
  const btn=document.querySelector('#googleWebSearch');if(!btn||document.querySelector('#sourceHealthButton'))return;
  const status=document.createElement('button');status.id='sourceHealthButton';status.type='button';status.className='source-health-button';status.textContent='Source status';status.title='Check public product information availability';btn.insertAdjacentElement('afterend',status);
  status.onclick=async()=>{status.disabled=true;status.textContent='Checking…';try{const response=await fetch('/api/source-health',{signal:AbortSignal.timeout(6500)});if(!response.ok)throw Error();const data=await response.json();status.textContent=Number.isInteger(data.available)?'Sources '+data.available+'/'+data.total:(data.status==='available'?'Source online':'Source unavailable');status.title=(Array.isArray(data.sources)?data.sources.map(x=>x.source+': '+x.status+(x.latency_ms===null?'':' ('+x.latency_ms+' ms)')).join(' · '):'Source status')+' · Prices remain unverified'}catch{status.textContent='Status unavailable'}finally{status.disabled=false}};
 };
 new MutationObserver(()=>{if(pending)return;pending=true;setTimeout(()=>{pending=false;setup()},240)}).observe(document.querySelector('#app')||document.body,{childList:true,subtree:true});setup();
})();
