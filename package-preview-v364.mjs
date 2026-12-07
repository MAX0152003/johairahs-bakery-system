import {bindViewerGestures,boundedZoom} from './viewer-gestures-v372.mjs';
// V364: approximate packaging geometry. No fabricated labels or back photos.
export function packageKind(name=''){
 const s=String(name).toLowerCase();
 if(/\b(bottle|bottled)\b/.test(s))return 'bottle';
 if(/\bjar\b/.test(s))return 'jar';
 if(/\b(can|canned|tin|soda|cola|juice drink|sardines|corned beef|evaporated milk|condensed milk)\b/.test(s))return 'cylinder';
 if(/\b(sachet|pouch|chips|crackers|noodles|snack|bag|instant coffee|powdered milk)\b/.test(s))return 'pouch';
 return 'box';
}
export function packageMesh(kind='box',aspect=.7){
 const w=Math.max(.42,Math.min(1.65,Number(aspect)||.7)),h=1.6;
 const faces=[];
 const quad=(p,uv=null)=>faces.push({p,uv});
 if(kind==='bottle'||kind==='jar'){
  const profile=kind==='bottle'?[[0,.89],[.04,1],[.70,1],[.83,.54],[.91,.50],[1,.50]]:[[0,.9],[.05,1],[.83,1],[.90,.92],[1,.92]];
  const n=24,r=w*.5,point=(a,t,rr)=>[Math.sin(a)*r*rr,(t-.5)*h,Math.cos(a)*r*rr];
  for(let j=0;j<profile.length-1;j++){const [t0,r0]=profile[j],[t1,r1]=profile[j+1];for(let i=0;i<n;i++){const a=-Math.PI+i*2*Math.PI/n,b=a+2*Math.PI/n,u=(a+Math.PI/2)/Math.PI,v=(b+Math.PI/2)/Math.PI;quad([point(a,t0,r0),point(b,t0,r0),point(b,t1,r1),point(a,t1,r1)],u>=-1e-8&&v<=1+1e-8?[[u,1-t0],[v,1-t0],[v,1-t1],[u,1-t1]]:null)}}
  for(let i=0;i<n;i++){const a=-Math.PI+i*2*Math.PI/n,b=a+2*Math.PI/n;quad([[0,h/2,0],point(a,1,profile.at(-1)[1]),point(b,1,profile.at(-1)[1]),[0,h/2,0]]);quad([[0,-h/2,0],point(b,0,profile[0][1]),point(a,0,profile[0][1]),[0,-h/2,0]])}
 }else if(kind==='cylinder'){
  const n=24,r=w*.5;
  for(let i=0;i<n;i++){
   const a=-Math.PI+i*2*Math.PI/n,b=a+2*Math.PI/n;
   const A=[Math.sin(a)*r,-h/2,Math.cos(a)*r],B=[Math.sin(b)*r,-h/2,Math.cos(b)*r],C=[B[0],h/2,B[2]],D=[A[0],h/2,A[2]];
   const u=(a+Math.PI/2)/Math.PI,v=(b+Math.PI/2)/Math.PI;
   quad([A,B,C,D],u>=-1e-8&&v<=1+1e-8?[[u,1],[v,1],[v,0],[u,0]]:null);
   quad([[0,h/2,0],D,C,[0,h/2,0]]);quad([[0,-h/2,0],B,A,[0,-h/2,0]]);
  }
 }else{
  const d=kind==='pouch'?.22:.42, t=kind==='pouch'?.84:1;
  const a=[-w/2,-h/2,d/2],b=[w/2,-h/2,d/2],c=[w*t/2,h/2,d/2],e=[-w*t/2,h/2,d/2];
  const A=[a[0],a[1],-d/2],B=[b[0],b[1],-d/2],C=[c[0],c[1],-d/2],E=[e[0],e[1],-d/2];
  quad([a,b,c,e],[[0,1],[1,1],[1,0],[0,0]]);quad([B,A,E,C]);quad([A,a,e,E]);quad([b,B,C,c]);quad([e,c,C,E]);quad([A,B,b,a]);
 }
 return faces;
}
function textureTriangle(ctx,img,p,uv){
 const u=uv.map(x=>[x[0]*img.naturalWidth,x[1]*img.naturalHeight]);
 const [a,b,c]=u,[A,B,C]=p;
 const det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(Math.abs(det)<1e-8)return;
 const m=(i)=>[( (B[i]-A[i])*(c[1]-a[1])-(C[i]-A[i])*(b[1]-a[1]))/det,((C[i]-A[i])*(b[0]-a[0])-(B[i]-A[i])*(c[0]-a[0]))/det];
 const x=m(0),y=m(1);
 ctx.save();ctx.beginPath();ctx.moveTo(...A.slice(0,2));ctx.lineTo(...B.slice(0,2));ctx.lineTo(...C.slice(0,2));ctx.closePath();ctx.clip();ctx.transform(x[0],y[0],x[1],y[1],A[0]-x[0]*a[0]-x[1]*a[1],A[1]-y[0]*a[0]-y[1]*a[1]);ctx.drawImage(img,0,0);ctx.restore();
}
export function mountGeneratedPackage(host,{name,source}){
 const doc=host.ownerDocument,canvas=doc.createElement('canvas'),controls=doc.createElement('div'),kind=doc.createElement('select'),reset=doc.createElement('button'),note=doc.createElement('p');
 canvas.width=640;canvas.height=460;canvas.tabIndex=0;canvas.setAttribute('aria-label','Approximate 3D package. Drag or use arrow keys to rotate; pinch or use plus and minus to zoom.');
 controls.className='j363-controls';kind.setAttribute('aria-label','Approximate package shape');for(const k of ['box','pouch','cylinder','bottle','jar']){const o=doc.createElement('option');o.value=k;o.textContent=k[0].toUpperCase()+k.slice(1);kind.append(o)}kind.value=packageKind(name);
 reset.type='button';reset.textContent='Reset view';controls.append(reset);
 note.textContent='Generated shape estimate · existing front photo only · blank sides are not verified packaging.';
 host.replaceChildren(canvas,controls,note);
 const ctx=canvas.getContext('2d');if(!ctx){note.textContent='3D preview unavailable on this device.';return}
 let yaw=.32,pitch=.12,raf=0,img=null,scale=1,photo=null;
 function draw(){raf=0;if(!canvas.isConnected)return;const w=canvas.width,h=canvas.height,cs=Math.cos(yaw),sn=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),unit=170*scale;
  ctx.clearRect(0,0,w,h);
  const project=([x,y,z])=>{const X=x*cs+z*sn,Z=-x*sn+z*cs,Y=y*cp-Z*sp,D=y*sp+Z*cp;return [w/2+X*unit,h/2-Y*unit,D]};
  const aspect=img?img.naturalWidth/img.naturalHeight:.65;
  const faces=packageMesh(kind.value,aspect*1.6).map(f=>({uv:f.uv,p:f.p.map(project)})).map(f=>({...f,z:f.p.reduce((n,p)=>n+p[2],0)/4})).sort((a,b)=>a.z-b.z);
  for(const f of faces){const p=f.p,area=(p[1][0]-p[0][0])*(p[2][1]-p[0][1])-(p[1][1]-p[0][1])*(p[2][0]-p[0][0]);if(Math.abs(area)<.1)continue;
   ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);for(const q of p.slice(1))ctx.lineTo(q[0],q[1]);ctx.closePath();const shade=Math.max(160,Math.min(235,Math.round(210+f.z*22)));ctx.fillStyle='rgb('+shade+','+shade+','+(shade+4)+')';ctx.fill();
   if(img&&f.uv&&area<0){for(const ids of [[0,1,2],[0,2,3]])textureTriangle(ctx,img,ids.map(i=>p[i]),ids.map(i=>f.uv[i]));}
  }
 }
 function schedule(){if(!raf)raf=requestAnimationFrame(draw)}
 kind.onchange=schedule;reset.onclick=()=>{yaw=.32;pitch=.12;scale=1;schedule()};
 const unbind=bindViewerGestures(canvas,{rotate:(dx,dy)=>{yaw+=dx*.017;pitch=Math.max(-1.3,Math.min(1.3,pitch+dy*.014));schedule()},zoom:ratio=>{scale=boundedZoom(scale,ratio);schedule()},reset:reset.onclick});
 if(source){photo=new Image();photo.onload=()=>{if(!canvas.isConnected)return;img=photo;schedule()};photo.onerror=()=>{note.textContent='Generated shape estimate · front image unavailable · no verified packaging.'};photo.src=source}
 const observer=new MutationObserver(()=>{if(canvas.isConnected)return;observer.disconnect();unbind();cancelAnimationFrame(raf);if(photo){photo.onload=photo.onerror=null;photo.src='';photo=null}img=null;canvas.width=canvas.height=1});observer.observe(doc.body,{childList:true,subtree:true});
 schedule();
}
export function straightenBounds(w,h,degrees){const a=degrees*Math.PI/180;return [Math.ceil(Math.abs(w*Math.cos(a))+Math.abs(h*Math.sin(a))),Math.ceil(Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a)))]}
