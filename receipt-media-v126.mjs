import {acquireCamera,releaseCamera} from './scanner-camera-v260.mjs';
import {automaticReceiptCanvas,boundedReceiptReader} from './receipt-fast-v282.mjs';
import {receiptTextScore} from './operations-reliability-v128.mjs';
const inputLimit = 24 * 1024 * 1024;

export function checkReceiptSize(file) {
  if (!file?.size) throw Error('This file is empty. Choose the original receipt again.');
  if (file.size > inputLimit) throw Error('Choose a receipt under 24 MB, or use a screenshot.');
}

export async function supplierDraftId(user, values, file) {
  if (!file) return crypto.randomUUID();
  checkReceiptSize(file);
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
  const key = JSON.stringify([user, values.supplier_id, values.purchased_on, values.invoice_no.trim().toLowerCase(), Array.from(new Uint8Array(digest))]);
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key)));
  bytes[6] = (bytes[6] & 15) | 128;
  bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes.slice(0,16), byte => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}

export async function receiptImage(file) {
  checkReceiptSize(file);
  if (file.type === 'image/svg+xml' || !/^(?:image\/(?:jpeg|jpg|pjpeg|png|webp|avif|heic|heif|bmp|x-ms-bmp)|application\/octet-stream|)$/i.test(file.type))
    throw Error('Choose a JPEG, PNG or WebP image, or take a screenshot of the receipt.');
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const header = String.fromCharCode(...bytes);
  if (!(bytes[0] === 255 && bytes[1] === 216 || header.startsWith('\x89PNG') ||
        header.startsWith('RIFF') && header.slice(8,12) === 'WEBP' ||
        header.slice(4,8) === 'ftyp' || header.startsWith('BM')))
    throw Error('Unrecognized receipt image. Export a JPEG or PNG, or use a screenshot.');
  let picture;
  try {
    picture = await createImageBitmap(file, {imageOrientation: 'from-image'});
  } catch {
    const url = URL.createObjectURL(file);
    try {
      picture = new Image();
      picture.src = url;
      await picture.decode();
    } catch {
      throw Error('This browser cannot read the picture. For HEIC or damaged files, export a JPEG or take a screenshot.');
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  try {
    const scale = Math.min(1, 2400 / Math.max(picture.width, picture.height), Math.sqrt(3500000/(picture.width*picture.height)));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    const context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality='high';context.drawImage(picture,0,0,canvas.width,canvas.height);
    return canvas;
  } finally {
    picture.close?.();
  }
}

export async function enhancedReceiptText(reader,canvas){
 let best='',adjusted=automaticReceiptCanvas(canvas);
 const limited=boundedReceiptReader(reader,{maxPasses:3,timeoutMs:24000});
 const tryRead=async(img,mode)=>{if(!limited.canRead())return;try{const raw=await limited.read(img,mode);if(receiptTextScore(raw)>receiptTextScore(best))best=raw;}catch{}};
 try{await tryRead(adjusted||canvas,'6');
 if(adjusted&&receiptTextScore(best)<35)await tryRead(canvas,'6');
 if(receiptTextScore(best)<35&&limited.canRead()){const copy=document.createElement('canvas');copy.width=canvas.width;copy.height=canvas.height;const ctx=copy.getContext('2d');ctx.filter='grayscale(1) contrast(1.5)';ctx.drawImage(adjusted||canvas,0,0,copy.width,copy.height);try{await tryRead(copy,'11')}finally{copy.width=copy.height=1}}
 if(receiptTextScore(best)<35&&limited.remaining()>1000){try{const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(blob&&limited.remaining()>1000){const {automaticReceiptOCR}=await import('./advanced-ai-ui-v205.mjs?v=211');const raw=await automaticReceiptOCR(blob,{timeoutMs:Math.min(4000,limited.remaining())});if(receiptTextScore(raw)>receiptTextScore(best))best=raw}}catch{}}
 return best;}finally{if(adjusted)adjusted.width=adjusted.height=1}
}
export async function warmReceiptReader(){const canvas=document.createElement('canvas');canvas.width=240;canvas.height=70;const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,240,70);ctx.fillStyle='black';ctx.font='24px sans-serif';ctx.fillText('Receipt 12.00',8,40);const reader=receiptReader();try{return /12/.test(await reader.read(canvas,'7'))}catch{return false}finally{reader.stop();canvas.width=canvas.height=1}}
export function receiptReader() {
  let worker, stopped = false, rejectStopped;
  const interrupted = new Promise((resolve, reject) => { rejectStopped = reject; });
  interrupted.catch(() => {});
  function stop() {
    stopped = true;
    rejectStopped(Error('Receipt reading stopped. Retry or enter the details manually.'));
    if (worker) { void worker.terminate().catch(() => {}); worker = null; }
  }
  async function read(image, mode = '6') {
    if (stopped) throw Error('Receipt reader stopped. Choose the receipt again.');
    const timer = setTimeout(stop, worker ? 45000 : 90000);
    try {
      return await Promise.race([interrupted, (async () => {
        if (!worker) {
          const mod = await import('https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.esm.min.js').catch(()=>import('https://esm.sh/tesseract.js@6.0.1'));
          const engine=mod.default?.createWorker?mod.default:mod;
          if (stopped) throw Error('Receipt reading stopped.');
          const created = await engine.createWorker('eng', 1, {errorHandler: stop,workerPath:'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/worker.min.js',corePath:'https://cdn.jsdelivr.net/npm/tesseract.js-core@6.0.0',langPath:'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng@1.0.0/4.0.0_best_int'});
          if (stopped) { await created.terminate(); throw Error('Receipt reading stopped.'); }
          worker = created;
        }
        await worker.setParameters({tessedit_pageseg_mode: String(mode)});
        return (await worker.recognize(image)).data.text;
      })()]);
    } finally { clearTimeout(timer); }
  }
  return {read, stop};
}

export async function captureReceipt(root, upload, onCapture, status) {
  const dialog = document.createElement('dialog');
  dialog.className = 'gc-result-dialog';
  dialog.setAttribute('aria-label', 'Scan receipt');
  dialog.innerHTML = '<video autoplay playsinline muted aria-label="Receipt camera preview" style="width:100%;max-height:60vh;object-fit:contain"></video><p role="status">Allow camera access and position the full receipt in view.</p><div class="gc-actions"><button type="button" class="btn" data-capture disabled>Take photo</button><button type="button" class="btn outline" data-upload>Choose image</button><button type="button" class="btn outline" data-close>Cancel</button></div>';
  root.append(dialog);
  const video = dialog.querySelector('video');
  const shutter = dialog.querySelector('[data-capture]');
  let stream, closed = false;
  const observer = new MutationObserver(() => { if (!root.isConnected) close(); });
  function close() {
    closed = true;
    observer.disconnect();
    window.removeEventListener('pagehide', close);
    releaseCamera(stream,video);
    dialog.remove();
  }
  observer.observe(document.body, {subtree:true, childList:true});
  window.addEventListener('pagehide', close);
  dialog.addEventListener('cancel', close);
  dialog.querySelector('[data-close]').onclick = close;
  dialog.querySelector('[data-upload]').onclick = () => { close(); upload.click(); };
  shutter.onclick = async () => {
    shutter.disabled = true;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d').drawImage(video, 0, 0);
      const photo = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.95));
      if (!photo) throw Error();
      if (closed) return;
      close();
      onCapture(photo);
    } catch {
      if (!closed) { shutter.disabled = false; status('Capture failed. Take another photo or choose an image.'); }
    }
  };
  dialog.showModal();
  try {
    stream = await acquireCamera({mode:'receipt',current:()=>!closed&&root.isConnected});
    if (!stream || closed || !root.isConnected) { close(); return; }
    video.srcObject = stream;
    await video.play();
    shutter.disabled = !video.videoWidth;
  } catch {
    if (closed) return;
    releaseCamera(stream,video);
    video.hidden = true;
    dialog.querySelector('p').textContent = 'Camera unavailable. Allow camera access in your browser, or choose an existing receipt image.';
  }
}
