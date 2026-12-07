(() => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js', {updateViaCache: 'none'}).then(reg=>{if(navigator.onLine)void reg.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&navigator.onLine)void reg.update().catch(()=>{})});return navigator.serviceWorker.ready}).then(reg=>{if(navigator.onLine)reg.active?.postMessage({type:'JHB_WARM_PUBLIC_MODULES_V184'});}).catch(() => {});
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
