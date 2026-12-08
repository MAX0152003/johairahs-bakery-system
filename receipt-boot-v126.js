(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js', {updateViaCache: 'none'}).then(reg=>{
      let lastUpdate=Date.now(); // registration already checks for an update
      document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.onLine&&Date.now()-lastUpdate>60000){lastUpdate=Date.now();void reg.update().catch(()=>{})}});
      return navigator.serviceWorker.ready;
    }).then(reg=>{
      // Keep scanner/model/offline warmups away from startup and active inputs.
      const warm=()=>{if(!navigator.onLine||navigator.connection?.saveData)return;
        if(document.hidden||document.querySelector('dialog[open],.modalcover')||document.activeElement?.matches('input,textarea,select')){setTimeout(warm,15000);return;}
        reg.active?.postMessage({type:'JHB_WARM_PUBLIC_MODULES_V184'});
      };
      setTimeout(warm,25000);
    }).catch(() => {});
  }
  const notice = document.createElement('aside');
  notice.className = 'notice';
  notice.setAttribute('role', 'status');
  const message = document.createElement('span');
  const retry = document.createElement('button');
  retry.type = 'button';
  retry.className = 'btn outline small';
  retry.textContent = 'Retry connection';
  retry.onclick = () => location.reload();
  notice.append(message, ' ', retry);
  document.body.prepend(notice);
  let startupFailed = false;
  function update() {
    notice.hidden = !startupFailed && (navigator.onLine || !document.querySelector('#app > .boot-shell'));
    retry.hidden = !navigator.onLine;
    message.textContent = navigator.onLine
      ? 'The bakery system could not finish loading.'
      : 'Offline. Receipt uploads and payment verification require a connection. Keep the original receipt for retry.';
    const boot = document.querySelector('#app > .boot-shell');
    if (boot && (!navigator.onLine || startupFailed)) {
      boot.querySelector('span').textContent = navigator.onLine ? 'Reconnect or retry to open the system.' : 'Saved bakery system';
      boot.querySelector('.boot-track').hidden = true;
    }
  }
  window.addEventListener('error', event => {
    if (event.target?.matches?.('script[type="module"][src^="/app.js"]')) {
      startupFailed = true;
      update();
    }
  }, true);
  new MutationObserver(update).observe(document.querySelector('#app'),{childList:true});
  window.addEventListener('offline', update);
  window.addEventListener('online', () => {
    if (document.querySelector('#app > .boot-shell')) location.reload();
    else update();
  });
  update();
})();
