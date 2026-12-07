// Event-driven rotation and zoom. No continuous animation, global listeners or timers.
export const boundedZoom=(zoom,ratio)=>Math.max(.55,Math.min(1.4,zoom*(Number.isFinite(ratio)&&ratio>0?ratio:1)));
export function bindViewerGestures(canvas,{rotate,zoom,reset}){
 const points=new Map(),distance=()=>{const [a,b]=points.values();return a&&b?Math.hypot(a[0]-b[0],a[1]-b[1]):0};
 canvas.style.touchAction='none';
 canvas.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;points.set(e.pointerId,[e.clientX,e.clientY]);try{canvas.setPointerCapture(e.pointerId)}catch{}};
 canvas.onpointermove=e=>{const before=points.get(e.pointerId);if(!before)return;const old=distance();points.set(e.pointerId,[e.clientX,e.clientY]);if(points.size===1)rotate(e.clientX-before[0],e.clientY-before[1]);else if(points.size===2&&old>3)zoom(distance()/old)};
 const end=e=>points.delete(e.pointerId);canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end;
 canvas.onwheel=e=>{if(!canvas.matches(':focus')&&!e.ctrlKey)return;e.preventDefault();zoom(Math.exp(-Math.max(-100,Math.min(100,e.deltaY))*.004))};
 canvas.onkeydown=e=>{const actions={ArrowLeft:()=>rotate(-12,0),ArrowRight:()=>rotate(12,0),ArrowUp:()=>rotate(0,-10),ArrowDown:()=>rotate(0,10),'+':()=>zoom(1.12),'=':()=>zoom(1.12),'-':()=>zoom(1/1.12),Home:()=>reset?.()};if(actions[e.key]){e.preventDefault();actions[e.key]()}};
 return ()=>{points.clear();canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=canvas.onwheel=canvas.onkeydown=null};
}
