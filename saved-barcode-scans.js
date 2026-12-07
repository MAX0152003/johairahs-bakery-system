import {validGtin} from './product-tools.js';
import {safeReferenceUrl} from './product-assist.js';
import {approvedScanMatch} from './catalog-identity-v65.mjs?v=102';
import {resolveProductPhoto,locallySavedPhoto,googleImageVerificationUrl} from './product-photo-recovery-v70.mjs';
import {factsImage,approvedFactsImage} from './product-photo-quality-v68.mjs';

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const fields = 'barcode_key,barcode,hint,status,candidates,product_id,attempts,checked_at,updated_at';
const statusLabels = {
  local: 'Waiting to sync', queued: 'Background check queued', checking: 'Checking public sources',
  catalog: 'In the store catalog', reference: 'Barcode reference found',
  possible: 'Review possible matches', no_match: 'No reliable match yet'
};

export function savedBarcodeKey(barcode) {
  const code = String(barcode ?? '').trim();
  if (!validGtin(code) || /^0+$/.test(code)) return '';
  return code.length === 8 ? code : code.padStart(14, '0');
}

function candidateCard(row, index, matched) {
  const url = safeReferenceUrl(row.source_url);
  const photo=locallySavedPhoto(row);
  const original=safeReferenceUrl(photo?.image_url||row.image_url);
  const image=factsImage(original)&&!approvedFactsImage(original,window.JohairahOfflineUserId?.())?'':original;
  return '<li class="saved-candidate" data-scan-candidate-index="'+index+'">' +
    '<span class="saved-scan-image-slot">' +
    (image ? '<img class="saved-scan-image" loading="lazy" alt="Product reference image" referrerpolicy="no-referrer" src="' + escape(image) + '">' :
     '<span class="saved-scan-image-missing" aria-label="Searching for a verified photo">▧</span>')+'</span>' +
    '<div><strong>' + escape(row.product_name) + '</strong>' +
    '<small>' + escape([row.brands, row.quantity, row.code].filter(Boolean).join(' · ')) + '</small>' +
    (url ? '<a href="' + escape(url) + '" target="_blank" rel="noopener noreferrer">' + escape(row.source || 'Public source') + ' ↗</a>' : '') +
    ' <a class="saved-scan-google" href="' + escape(googleImageVerificationUrl(row)) + '" target="_blank" rel="noopener noreferrer" title="Verify with Google Images">Verify photo</a>' +
    '</div><button type="button" class="btn light small" data-scan-option="' + index + '">'+(matched?'Open approved product':'Add estimate')+'</button></li>';
}

function scanCard(scan, catalog) {
  const reviewable = ['no_match','possible','checking','queued'].includes(scan.status);
  const retryable = ['no_match','possible'].includes(scan.status);
  const candidates = Array.isArray(scan.candidates) ? scan.candidates : [];
  return '<li class="saved-scan" data-saved-barcode="' + escape(scan.barcode_key) + '">' +
    '<div class="saved-scan-heading"><span class="saved-scan-main-image" aria-hidden="true">▧</span><code>' + escape(scan.barcode) + '</code><span class="saved-scan-state" data-status="' +
    escape(scan.status) + '">' + escape(statusLabels[scan.status] || statusLabels.queued) + '</span></div>' +
    (scan.hint ? '<small class="saved-scan-clue">' + escape(scan.hint) + '</small>' : '') +
    '<a class="saved-scan-google" href="'+escape(googleImageVerificationUrl({barcode:scan.barcode,name:scan.hint}))+'" target="_blank" rel="noopener noreferrer">Verify product on Google</a>' +
    (candidates.length ? '<ul class="saved-candidates">' + candidates.map((candidate,index)=>candidateCard(candidate,index,Boolean(approvedScanMatch({barcode:scan.barcode,candidates:[candidate]},catalog)))).join('') + '</ul>' : '') +
    (scan.status === 'catalog' ? '<button type="button" class="btn light small" data-scan-product>Open product</button>' : '') +
    (reviewable ? '<div class="saved-scan-actions"><details><summary>Add label details</summary>' +
      '<form data-scan-hint><label>Brand, product name and size<input name="hint" maxlength="100" required placeholder="e.g. Lucky Me Pancit Canton 80 g" value="' +
      escape(scan.hint) + '"></label><button class="btn small">Save details</button></form></details>' +
      (retryable ? '<button type="button" class="btn outline small" data-scan-retry>Check again</button>' : '') + '</div>' : '') +
    '</li>';
}

export function createSavedBarcodeScans({db, account, openProduct, useReference, isApprovedBarcode=()=>false,catalogProducts=()=>[],onCatalogLinked=async()=>{}}) {
  let ownerId = '', rows = [], loading = null, sync = null, lastRefresh = 0, dialog = null, issues = '';
  const memory = new Map(),photoRequested=new Map();
  async function recoverSavedImage(scan,index,candidate){
    const accountId=ownerId,identity=[scan.barcode_key,index].join(':');
    if(photoRequested.get(identity)>Date.now())return;
    photoRequested.set(identity,Date.now()+15*60*1000);
    const item={...candidate,barcode:scan.barcode,code:scan.barcode,
      product_name:candidate?.product_name||scan.hint||'',quantity:candidate?.quantity||''};
    try{
      const result=await resolveProductPhoto(item,{
        candidates:Array.isArray(scan.candidates)?scan.candidates:[]
      });
      if(!result?.image_url||!dialog?.open||ownerId!==accountId)return;
      const row=[...dialog.querySelectorAll('[data-saved-barcode]')]
       .find(el=>el.dataset.savedBarcode===scan.barcode_key);
      if(!row)return;
      const main=row.querySelector('.saved-scan-main-image');
      if(main&&!main.querySelector('img'))
        main.innerHTML='<img class="saved-scan-image" alt="Verified public photo" loading="lazy" referrerpolicy="no-referrer" src="'+escape(result.image_url)+'">';
      const slot=row.querySelector('[data-scan-candidate-index="'+index+'"] .saved-scan-image-slot');
      if(slot)slot.innerHTML='<img class="saved-scan-image" alt="Verified public photo" loading="lazy" referrerpolicy="no-referrer" src="'+escape(result.image_url)+'">';
    }catch{ /* Photo lookup never blocks Saved Scans. */ }
  }
  let scheduledHydrationTimer=null;
  function hydrateSavedImages(){
    if(!dialog?.open||!navigator.onLine)return;
    let scheduled=0,remaining=false;
    const now=Date.now();
    for(const scan of allRows()){
      const candidates=Array.isArray(scan.candidates)?scan.candidates.slice(0,2):[];
      if(!candidates.length&&scan.status==='local')continue; // Server saved barcode can still yield an exact verified image.
      const options=candidates.length?candidates:[null];
      for(let i=0;i<options.length;i++){
       const index=candidates.length?i:-1,key=[scan.barcode_key,index].join(':');
       if(photoRequested.get(key)>now)continue;
       if(scheduled>=5){remaining=true;break}
       scheduled++;void recoverSavedImage(scan,index,options[i]);
      }
      if(remaining)break;
    }
    if(remaining&&scheduledHydrationTimer===null)
     scheduledHydrationTimer=setTimeout(()=>{
      scheduledHydrationTimer=null;hydrateSavedImages()
     },3500);
  }
  const resolvedKeys = new Set(),reconcileAttemptAt=new Map();
  // Do not discard a name match until its barcode is actually linked in the catalog.
  const approved = row => row?.status==='catalog'||isApprovedBarcode(row?.barcode);
  const prefix = id => 'jhb-saved-barcode:' + id + ':';
  const setAccount = () => {
    const id = account()?.id || '';
    if (ownerId !== id) {
      ownerId = id;
      rows = [];
      resolvedKeys.clear();reconcileAttemptAt.clear();
      lastRefresh = 0;
      loading = null;
      sync = null;
      issues = '';
      dialog?.close();
    }
    return id;
  };

  function localJobs(id) {
    const base = prefix(id);
    const items = new Map([...memory].filter(([key]) => key.startsWith(base)));
    try {
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (key?.startsWith(base)) items.set(key, localStorage.getItem(key));
      }
    } catch { /* The current tab can still send retained scans. */ }
    return [...items].filter(([, code]) => savedBarcodeKey(code));
  }

  const approvedCatalogCandidate = candidate => Boolean(approvedScanMatch({barcode:candidate?.code,candidates:[candidate]},catalogProducts()));
  const approvedKey=code=>isApprovedBarcode(code)||resolvedKeys.has(savedBarcodeKey(code));
  function rememberResolved(data){for(const row of data||[])if(approved(row))resolvedKeys.add(row.barcode_key);}
  function clearApproved() {
    const id=setAccount();
    if(!id)return;
    rememberResolved(rows);
    for(const [key,code] of localJobs(id))if(approvedKey(code)){
      memory.delete(key);
      try{localStorage.removeItem(key)}catch{}
    }
    rows=rows.filter(row=>!approved(row));
    updateView();
  }
  function allRows() {
    const local=localJobs(ownerId).filter(([,code])=>!approvedKey(code))
      .map(([,barcode])=>({barcode,barcode_key:savedBarcodeKey(barcode),status:'local'}));
    const visible=rows.filter(row=>!approved(row));
    const saved=new Set(visible.map(item=>item.barcode_key));
    return [...local.filter(item=>!saved.has(item.barcode_key)),...visible];
  }

  function updateView() {
    const items = allRows();
    const ready = items.filter(row => ['reference','possible','catalog'].includes(row.status)).length;
    const pending = items.filter(row => ['local','queued','checking'].includes(row.status)).length;
    document.querySelectorAll('[data-saved-scans]').forEach(button => {
      const count = ready ? ready + ' found' : pending ? pending + ' pending' : '';
      button.querySelector('small').textContent = count;
    });
    if (!dialog?.open) return;
    dialog.querySelector('[data-saved-scan-status]').textContent = issues ||
      (navigator.onLine ? (items.length ? ready + ' found · ' + pending + ' pending' : '')
        : 'Offline. Scans on this device will sync when you reconnect.');
    const list = dialog.querySelector('[data-saved-scan-list]');
    if (dialog.querySelector('form :focus')) return;
    const signature = JSON.stringify(items);
    if (list.dataset.rendered === signature) return;
    list.dataset.rendered = signature;
    list.innerHTML = items.length ? '<ol class="saved-scan-list">' + items.map(scan=>scanCard(scan,catalogProducts())).join('') + '</ol>'
      : '<p class="saved-scans-empty">Scans without a catalog match will appear here.</p>';
    queueMicrotask(hydrateSavedImages);
  }

  async function refresh(force = false) {
    const id = setAccount();
    if (!id || !navigator.onLine || (!force && Date.now() - lastRefresh < 30000)) return updateView();
    if (loading) return loading;
    const work = (async () => {
      try {
        const {data, error} = await db.from('saved_barcode_scans').select(fields).neq('status','catalog').order('updated_at', {ascending: false}).limit(60);
        if (setAccount() !== id) return;
        if (error) throw error;
        rememberResolved(data);
        rows = (data ?? []).filter(row=>!approved(row));
        // Resolve verified persisted references immediately instead of relying on the next cron tick.
        const due=rows.filter(row=>row.status==='reference'&&row.candidates?.length===1&&(reconcileAttemptAt.get(row.barcode_key)||0)<=Date.now()).slice(0,4);
        let linked=false;
        for(const row of due){
          if(setAccount()!==id)return;
          reconcileAttemptAt.set(row.barcode_key,Date.now()+600000);
          try{
            const result=await db.rpc('reconcile_saved_scan_v487',{p_barcode:row.barcode});
            if(setAccount()!==id)return;
            if(!result.error&&result.data){resolvedKeys.add(row.barcode_key);row.status='catalog';row.product_id=result.data;linked=true;}
          }catch{ /* Retain unresolved scan; scheduled reconciliation remains available. */ }
        }
        if(linked){await onCatalogLinked();if(setAccount()!==id)return;}
        // Local copies of previously resolved server scans must not reappear.
        const localKeys=localJobs(id).map(([,code])=>savedBarcodeKey(code));
        if(localKeys.length){
          const settled=await db.from('saved_barcode_scans').select('barcode_key,barcode,status,product_id').in('barcode_key',[...new Set(localKeys)]).eq('status','catalog');
          if(setAccount()!==id)return;
          if(!settled.error)rememberResolved(settled.data);
        }
        clearApproved();
        issues = '';
      } catch {
        if (setAccount() === id) issues = 'Saved scans are temporarily unavailable. Try Refresh.';
      } finally {
        if (setAccount() === id) {
          lastRefresh = Date.now();
          updateView();
        }
      }
    })();
    loading = work;
    work.finally(() => { if (loading === work) loading = null; });
    return work;
  }

  async function flush() {
    const id = setAccount();
    if (!id || !navigator.onLine || sync) return sync;
    if (!localJobs(id).length) return;
    const work = (async () => {
      const sent = new Set();
      while (setAccount() === id && navigator.onLine) {
        const next = localJobs(id).find(([key]) => !sent.has(key));
        if (!next) break;
        const [key, barcode] = next;
        if(approvedKey(barcode)){
          sent.add(key);memory.delete(key);
          try{localStorage.removeItem(key)}catch{}
          continue;
        }
        try {
          const {data, error} = await db.rpc('remember_barcode_scan', {p_barcode: barcode});
          if (error || !data?.barcode_key) {
            issues = error?.message?.includes('limit reached')
              ? 'The hourly scan limit was reached. These scans will sync later.'
              : 'Some scans are waiting to sync. Try Refresh.';
            updateView();
            return;
          }
          if(data.status==='catalog')resolvedKeys.add(data.barcode_key);
          sent.add(key);
          memory.delete(key);
          try { localStorage.removeItem(key); } catch { /* The server already has this scan. */ }
        } catch {
          issues = 'Some scans are waiting to sync. Try Refresh.';
          updateView();
          return;
        }
      }
      if (setAccount() === id) {
        if (loading) await loading;
        await refresh(true);
      }
    })();
    sync = work;
    try { await work; } finally { if (sync === work) sync = null; }
  }

  function remember(barcode) {
    const id = setAccount(), code = savedBarcodeKey(barcode);
    if (!id || !code || approvedKey(barcode)) return '';
    const key = prefix(id) + code;
    barcode = String(barcode).trim();
    memory.set(key, barcode);
    let stored = false;
    try { localStorage.setItem(key, barcode); stored = true; } catch { /* Keep trying while this tab is open. */ }
    updateView();
    void flush();
    if (!stored) return 'Barcode retained in this tab for syncing.';
    return navigator.onLine ? 'Barcode saved for a background check.' : 'Barcode saved on this device. It will sync when online.';
  }

  async function requestCheck(scan, hint = '') {
    if (!navigator.onLine) {
      issues = 'Reconnect to send your label details or request another check.';
      return updateView();
    }
    const id = setAccount();
    try {
      const {data, error} = await db.rpc('remember_barcode_scan', {p_barcode: scan.barcode, p_hint: hint, p_retry: true});
      if (setAccount() !== id) return;
      if (error) throw error;
      await refresh(true);
      if (data?.status === scan.status && ['no_match','possible'].includes(scan.status)) {
        issues = 'Add label details or wait 15 minutes before checking again.';
        updateView();
      }
    } catch {
      if (setAccount() === id) {
        issues = 'Could not request another check. Try again when connected.';
        updateView();
      }
    }
  }

  function show(opener) {
    if (dialog?.open || !setAccount()) return;
    dialog = document.createElement('dialog');
    const current = dialog;
    current.className = 'saved-scans-dialog';
    current.setAttribute('aria-labelledby', 'savedScansTitle');
    current.innerHTML = '<header><div><h2 id="savedScansTitle">Saved scans</h2>' +
      '<p>Unlinked barcode scans</p></div>' +
      '<button type="button" class="btn outline small" data-close-scans autofocus>Close</button></header>' +
      '<div class="saved-scans-toolbar"><p role="status" data-saved-scan-status></p>' +
      '<button type="button" class="btn light small" data-refresh-scans>Refresh</button></div>' +
      '<div data-saved-scan-list></div>';
    current.addEventListener('close', () => {
      current.remove();
      if (dialog === current) dialog = null;
      if (opener.isConnected) opener.focus({preventScroll: true});
    }, {once: true});
    current.addEventListener('click', event => {
      if (event.target === current || event.target.closest('[data-close-scans]')) return current.close();
      if (event.target.closest('[data-refresh-scans]')) {
        void flush();
        return void refresh(true);
      }
      const selected = event.target.closest('[data-saved-barcode]');
      const scan = selected && allRows().find(row => row.barcode_key === selected.dataset.savedBarcode);
      if (!scan) return;
      if (event.target.closest('[data-scan-retry]')) void requestCheck(scan);
      if (event.target.closest('[data-scan-product]')) {
        current.close();
        openProduct(scan.product_id, opener);
      }
      const clicked = event.target.closest('[data-scan-option]');
      const candidate = clicked && scan.candidates?.[Number(clicked.dataset.scanOption)];
      if (candidate && approvedCatalogCandidate(candidate)) {
        const product=approvedScanMatch({barcode:scan.barcode,candidates:[candidate]},catalogProducts());
        if(product){current.close();openProduct(product.id,opener);}
        return;
      }
      if (candidate) useReference(scan.status === 'reference' ? candidate : {...candidate, code: ''}, clicked);
    });
    current.addEventListener('submit', event => {
      if (!event.target.matches('[data-scan-hint]')) return;
      event.preventDefault();
      const key = event.target.closest('[data-saved-barcode]').dataset.savedBarcode;
      const scan = allRows().find(row => row.barcode_key === key);
      const hint = String(new FormData(event.target).get('hint') ?? '').trim();
      if (scan && hint) {
        event.target.closest('details').open = false;
        current.querySelector('[data-refresh-scans]').focus({preventScroll: true});
        void requestCheck(scan, hint);
      }
    });
    document.body.append(current);
    current.showModal();
    updateView();
    void refresh(true);
  }

  function mount() {
    if (!setAccount()) return;
    clearApproved();
    document.querySelectorAll('[data-saved-scans]').forEach(button => button.onclick = () => show(button));
    updateView();
    void flush();
    if (document.querySelector('[data-saved-scans]')) void refresh();
  }

  window.addEventListener('online', mount);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') mount(); });
  setInterval(() => { if (document.visibilityState === 'visible') mount(); }, 30000);
  return {mount, remember, clearApproved};
}
