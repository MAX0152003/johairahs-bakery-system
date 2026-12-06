import {suggestContentCrop} from './photo-finder-v210.mjs';
/** Accessible, local-only square avatar crop. No third-party uploads or image editors. */
export async function cropAvatar(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG, or WebP photo.');
 if(file.size>12*1024*1024)throw Error('Profile photo must be smaller than 12 MB.');
 const source=URL.createObjectURL(file);
 const image=new Image();image.src=source;
 try{await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('Cannot open this image.'))});}
 catch(e){URL.revokeObjectURL(source);throw e}
 return new Promise((resolve,reject)=>{
  const layer=document.createElement('div');layer.className='modalcover avatar-crop-cover';layer.setAttribute('role','presentation');
  layer.innerHTML=`<section class="modal avatar-crop-dialog" role="dialog" aria-modal="true" aria-label="Crop profile photo"><div class="sectiontop"><h2>Position profile photo</h2><button class="btn outline small" type="button" data-closecrop aria-label="Close crop editor">Close</button></div><div class="avatar-crop-stage" id="avatarCropStage"><canvas width="320" height="320" id="avatarCropCanvas" aria-label="Profile photo crop preview"></canvas></div><div class="avatar-crop-tools"><label for="avatarZoom">Zoom</label><input type="range" id="avatarZoom" min="1" max="3" step="0.02" value="1" aria-label="Photo zoom"/><span id="avatarZoomValue">100%</span></div><p class="muted">Drag the picture to adjust the crop.</p><div class="layout-actions"><button type="button" class="btn" id="saveAvatarCrop">Save cropped photo</button><button type="button" class="btn outline" data-closecrop>Cancel</button></div></section>`;
  document.body.append(layer);
  const canvas=layer.querySelector('canvas'),ctx=canvas.getContext('2d'),stage=layer.querySelector('#avatarCropStage'),slider=layer.querySelector('#avatarZoom');
  let zoom=1,dx=0,dy=0,active=null,previousX=0,previousY=0,done=false;
  const base=Math.max(320/image.naturalWidth,320/image.naturalHeight);
  function frame(){
   const w=image.naturalWidth*base*zoom,h=image.naturalHeight*base*zoom;
   dx=Math.max(-(w-320)/2,Math.min((w-320)/2,dx));dy=Math.max(-(h-320)/2,Math.min((h-320)/2,dy));
   ctx.clearRect(0,0,320,320);ctx.drawImage(image,(320-w)/2+dx,(320-h)/2+dy,w,h);
  }
  function finish(value,error){if(done)return;done=true;layer.remove();URL.revokeObjectURL(source);if(error)reject(error);else resolve(value)}
  frame();let adjusted=false;
  void suggestContentCrop(image,320,320).then(c=>{if(done||adjusted||!c)return;const maxZoom=Math.min(3,Math.max(1,320/(Math.max(c.width,c.height)*base)));zoom=maxZoom;dx=(image.naturalWidth/2-c.x-c.width/2)*base*zoom;dy=(image.naturalHeight/2-c.y-c.height/2)*base*zoom;slider.value=String(zoom);layer.querySelector('#avatarZoomValue').textContent=Math.round(zoom*100)+'%';frame();});
  slider.addEventListener('input',()=>{adjusted=true;zoom=Number(slider.value);layer.querySelector('#avatarZoomValue').textContent=Math.round(zoom*100)+'%';frame()});
  stage.addEventListener('pointerdown',event=>{adjusted=true;active=event.pointerId;previousX=event.clientX;previousY=event.clientY;stage.setPointerCapture(event.pointerId)});
  stage.addEventListener('pointermove',event=>{if(event.pointerId!==active)return;const scale=320/Math.max(1,stage.clientWidth);dx+=(event.clientX-previousX)*scale;dy+=(event.clientY-previousY)*scale;previousX=event.clientX;previousY=event.clientY;frame()});
  const end=event=>{if(event.pointerId===active)active=null};stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);
  layer.querySelectorAll('[data-closecrop]').forEach(btn=>btn.addEventListener('click',()=>finish(null)));
  const esc=e=>{if(e.key==='Escape'){e.stopPropagation();finish(null)}};layer.addEventListener('keydown',esc);
  layer.querySelector('#saveAvatarCrop').addEventListener('click',async()=>{
   const output=document.createElement('canvas');output.width=512;output.height=512;const context=output.getContext('2d');context.fillStyle='#fff';context.fillRect(0,0,512,512);
   const scale=512/320,w=image.naturalWidth*base*zoom,h=image.naturalHeight*base*zoom;
   context.drawImage(image,((320-w)/2+dx)*scale,((320-h)/2+dy)*scale,w*scale,h*scale);
   const blob=await new Promise(r=>output.toBlob(r,'image/jpeg',0.88));if(!blob)return finish(null,new Error('Could not save the cropped photo.'));
   finish(blob);
  });
  layer.querySelector('#avatarZoom').focus();
 });
}
