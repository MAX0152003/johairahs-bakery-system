// Read supplier PDF receipts locally. The original PDF is never altered or sent to an AI provider.
const runtime='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.mjs';
const worker='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/pdf.worker.mjs';
export function pdfTextLines(items){const lines=[];let line='',lastY=null;for(const item of items||[]){if(typeof item.str!=='string')continue;const y=Array.isArray(item.transform)?Number(item.transform[5]):null;if(line&&lastY!==null&&Number.isFinite(y)&&Math.abs(y-lastY)>2){lines.push(line.trim());line=''}line+=(line?' ':'')+item.str.trim();if(Number.isFinite(y))lastY=y;if(item.hasEOL){lines.push(line.trim());line='';lastY=null}}if(line.trim())lines.push(line.trim());return lines.filter(Boolean).join('\n')}
const enough=text=>typeof text==='string'&&text.trim().length>=15&&/\d/.test(text);
function within(promise,deadline){return new Promise((resolve,reject)=>{const left=deadline-Date.now();if(left<=0){reject(Error('PDF reading time limit'));return}const timer=setTimeout(()=>reject(Error('PDF reading time limit')),left);Promise.resolve(promise).then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)})})}
export async function readPdfReceipt(file,{loadEngine=()=>import(runtime),workerSrc=worker,ocr=null,current=()=>true,maxPages=8,timeoutMs=120000,canvasFactory=()=>document.createElement('canvas')}={}){
 let task,doc;const deadline=Date.now()+Math.min(120000,Math.max(1000,timeoutMs)),results=[],missing=[];
 const unavailable=(status='unavailable')=>({status,text:'',pages:0,missing:[]});
 try{if(!current()||!file?.size||file.size>10485760)return unavailable();const header=String.fromCharCode(...new Uint8Array(await file.slice(0,5).arrayBuffer()));if(header!=='%PDF-')return unavailable();
 const engine=await within(loadEngine(),deadline);if(!current())return unavailable();if(engine.GlobalWorkerOptions)engine.GlobalWorkerOptions.workerSrc=workerSrc;
 task=engine.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,enableXfa:false,disableAutoFetch:true,disableRange:true,disableStream:true,maxImageSize:16000000});
 doc=await within(task.promise,deadline);const count=doc.numPages;if(!Number.isSafeInteger(count)||count<1)return unavailable();if(count>Math.min(8,maxPages))return {status:'too_many_pages',text:'[PDF incomplete: more than eight pages. Split the document and review every page.]',pages:count,missing:[]};
 for(let i=1;i<=count;i++){if(!current())return unavailable();let page,canvas,renderTask,text='';try{page=await within(doc.getPage(i),deadline);try{text=pdfTextLines((await within(page.getTextContent(),deadline)).items)}catch{}
 if(!enough(text)&&ocr&&current()){const initial=page.getViewport({scale:1}),scale=Math.min(2.8,2200/Math.max(initial.width,initial.height));if(scale>0&&Number.isFinite(scale)){const viewport=page.getViewport({scale});canvas=canvasFactory();canvas.width=Math.max(1,Math.ceil(viewport.width));canvas.height=Math.max(1,Math.ceil(viewport.height));renderTask=page.render({canvasContext:canvas.getContext('2d'),viewport});await within(renderTask.promise,deadline);const result=await within(ocr(canvas),deadline);if(enough(result))text=result}}
 }catch{}finally{try{renderTask?.cancel?.()}catch{}if(canvas)canvas.width=canvas.height=1;try{page?.cleanup?.()}catch{}}
 if(enough(text))results.push('--- Page '+i+' ---\n'+text.trim().slice(0,18000));else missing.push(i);
 if(Date.now()>=deadline){for(let j=i+1;j<=count;j++)missing.push(j);break}
 }
 if(!current())return unavailable();const text=results.join('\n');return {status:missing.length?'partial':'complete',pages:count,missing,text:(missing.length?'[PDF incomplete: review unreadable page(s) '+missing.join(', ')+'.]\n':'')+text};
 }catch{return unavailable()}finally{try{const done=task?.destroy?.();done?.catch?.(()=>{})}catch{}}
}
