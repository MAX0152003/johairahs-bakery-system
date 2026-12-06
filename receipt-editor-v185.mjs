import {receiptImage} from './receipt-media-v126.mjs?v=135';
import {uiIcon} from './ui-icons-v182.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rotationBounds(w,h,angle){const rad=angle*Math.PI/180,c=Math.abs(Math.cos(rad)),s=Math.abs(Math.sin(rad));return {width:Math.max(1,Math.ceil(w*c+h*s-1e-8)),height:Math.max(1,Math.ceil(w*s+h*c-1e-8))};}
export function cropBounds(w,h,edges){const left=clamp(Number(edges.left)||0,0,.85),top=clamp(Number(edges.top)||0,0,.85),right=clamp(Number(edges.right)||0,0,.9-left),bottom=clamp(Number(edges.bottom)||0,0,.9-top);const x=Math.floor(w*left),y=Math.floor(h*top);return {x,y,width:Math.max(1,Math.ceil(w*(1-right))-x),height:Math.max(1,Math.ceil(h*(1-bottom))-y)};}
export function dragCrop(start,end){const x1=clamp(Math.min(start.x,end.x),0,1),x2=clamp(Math.max(start.x,end.x),0,1),y1=clamp(Math.min(start.y,end.y),0,1),y2=clamp(Math.max(start.y,end.y),0,1);if(x2-x1<.1||y2-y1<.1)return null;return {left:x1,top:y1,right:1-x2,bottom:1-y2};}
const canvas=()=>document.createElement('canvas');
function rotate(src,dest,degrees){const b=rotationBounds(src.width,src.height,degrees);dest.width=b.width;dest.height=b.height;const ctx=dest.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,b.width,b.height);ctx.translate(b.width/2,b.height/2);ctx.rotate(degrees*Math.PI/180);ctx.drawImage(src,-src.width/2,-src.height/2);}
export async function editReceipt(root,file){
 const original=await receiptImage(file);
 if(!root.isConnected){original.width=original.height=1;return null;}
 const rotated=canvas(),preview=canvas(),output=canvas();
 const dialog=document.createElement('dialog');dialog.className='receipt-editor-v185';dialog.setAttribute('aria-labelledby','receiptEditorTitle');
 dialog.innerHTML='<header class="re-head"><div><h2 id="receiptEditorTitle">Adjust receipt</h2><small>Crop or straighten before reading.</small></div><button class="re-icon" type="button" data-close aria-label="Cancel editor">'+uiIcon('close')+'</button></header><div class="re-stage"></div><div class="re-tools"><button type="button" data-turn="-90" aria-label="Rotate left 90 degrees">↶ 90°</button><button type="button" data-turn="90" aria-label="Rotate right 90 degrees">↷ 90°</button><button type="button" data-reset>Reset</button></div><label class="re-angle"><span>Straighten <output>0°</output></span><input type="range" min="-15" max="15" step="0.5" value="0" aria-label="Straighten receipt"/></label><details class="re-crop"><summary>Fine crop adjustments</summary><div class="re-edges">'+['left','top','right','bottom'].map(k=>'<label>'+k+'<input type="range" min="0" max="85" step="1" value="0" data-edge="'+k+'" aria-label="Crop '+k+' edge"/></label>').join('')+'</div></details><p class="re-hint">Drag around the entire receipt. Keep the reference, amount and date visible.</p><div class="re-actions"><button type="button" class="btn outline" data-original>Use original</button><button type="button" class="btn" data-apply>Analyze receipt</button></div><div class="re-error" role="alert"></div>';
 preview.setAttribute('aria-label','Receipt crop preview. Drag to select a rectangle or use fine crop adjustments.');preview.setAttribute('role','img');dialog.querySelector('.re-stage').append(preview);document.body.append(dialog);
 let quarter=0,fine=0,edges={left:0,right:0,top:0,bottom:0},start=null,drag=null,closed=false;
 const q=s=>dialog.querySelector(s),edgeInputs=[...dialog.querySelectorAll('[data-edge]')];
 function paint(){const scale=Math.min(1,1000/Math.max(rotated.width,rotated.height));preview.width=Math.max(1,Math.round(rotated.width*scale));preview.height=Math.max(1,Math.round(rotated.height*scale));const ctx=preview.getContext('2d');ctx.drawImage(rotated,0,0,preview.width,preview.height);const b=cropBounds(preview.width,preview.height,drag||edges),{x,y,width:w,height:h}=b;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,preview.width,y);ctx.fillRect(0,y+h,preview.width,preview.height-y-h);ctx.fillRect(0,y,x,h);ctx.fillRect(x+w,y,preview.width-x-w,h);ctx.strokeStyle='#38d89b';ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,Math.max(1,w-2),Math.max(1,h-2));if(fine!==0){ctx.strokeStyle='rgba(56,216,155,.55)';ctx.lineWidth=1;for(let n=1;n<3;n++){ctx.beginPath();ctx.moveTo(x,y+h*n/3);ctx.lineTo(x+w,y+h*n/3);ctx.stroke();}}}
 function sync(){edgeInputs.forEach(el=>el.value=String(Math.round(edges[el.dataset.edge]*100)));q('.re-angle input').value=String(fine);q('output').textContent=fine+'°';}
 function update(){rotate(original,rotated,quarter+fine);paint();sync();}
 const point=e=>{const r=preview.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width,0,1),y:clamp((e.clientY-r.top)/r.height,0,1)}};
 preview.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();start=point(e);drag=null;preview.setPointerCapture?.(e.pointerId)};
 preview.onpointermove=e=>{if(!start)return;drag=dragCrop(start,point(e));paint()};
 preview.onpointerup=e=>{if(start){const selection=dragCrop(start,point(e));if(selection)edges=selection;}start=drag=null;sync();paint()};
 preview.onpointercancel=()=>{start=drag=null;paint()};
 edgeInputs.forEach(el=>el.oninput=()=>{const k=el.dataset.edge,opposite={left:'right',right:'left',top:'bottom',bottom:'top'}[k];edges[k]=Math.min(Number(el.value)/100,.9-edges[opposite]);sync();paint()});
 dialog.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>{quarter=(quarter+Number(b.dataset.turn)+360)%360;edges={left:0,right:0,top:0,bottom:0};update()});
 q('.re-angle input').oninput=e=>{fine=Number(e.target.value);update()};
 q('[data-reset]').onclick=()=>{quarter=fine=0;edges={left:0,right:0,top:0,bottom:0};update()};
 return new Promise(resolve=>{
  const observer=new MutationObserver(()=>{if(!root.isConnected)finish(null)});
  function finish(value){if(closed)return;closed=true;observer.disconnect();window.removeEventListener('pagehide',cancel);dialog.remove();for(const c of [original,rotated,preview,output])c.width=c.height=1;resolve(value);}
  const cancel=()=>finish(null);
  observer.observe(document.body,{childList:true,subtree:true});window.addEventListener('pagehide',cancel);
  dialog.oncancel=e=>{e.preventDefault();cancel()};q('[data-close]').onclick=cancel;q('[data-original]').onclick=()=>finish({file,original:file});
  q('[data-apply]').onclick=async()=>{const b=q('[data-apply]');b.disabled=true;try{if(!quarter&&!fine&&Object.values(edges).every(v=>!v)){finish({file,original:file});return;}const r=cropBounds(rotated.width,rotated.height,edges),scale=Math.min(1,3000/Math.max(r.width,r.height));output.width=Math.max(1,Math.round(r.width*scale));output.height=Math.max(1,Math.round(r.height*scale));output.getContext('2d').drawImage(rotated,r.x,r.y,r.width,r.height,0,0,output.width,output.height);const blob=await new Promise(ok=>output.toBlob(ok,'image/png'));if(!blob)throw Error('Unable to prepare the image.');finish({file:blob,original:file});}catch(e){if(!closed){q('.re-error').textContent=e.message;b.disabled=false;}}};
  try{update();dialog.showModal();}catch{finish(null);}
 });
}
