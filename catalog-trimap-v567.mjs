// Source-preserving trimap, inspired by PyMatting's trimap approach.
// OpenCV GrabCut (Apache-2.0): https://github.com/opencv/opencv
function walk(w,h,seeds,allowed){
 const n=w*h,seen=new Uint8Array(n),q=new Int32Array(n);let head=0,tail=0;
 const push=i=>{if(!seen[i]&&allowed(i)){seen[i]=1;q[tail++]=i;}};
 for(const i of seeds)push(i);
 while(head<tail){const i=q[head++],x=i%w,y=(i/w)|0;if(x)push(i-1);if(x+1<w)push(i+1);if(y)push(i-w);if(y+1<h)push(i+w);}
 return seen;
}
export function catalogTrimap(original,alpha,w,h,{solid=false}={}){
 const n=w*h;if(!Number.isInteger(w)||!Number.isInteger(h)||w<8||h<8||n>1024*1024||original.length!==4*n||alpha.length!==n)return null;
 const edges=[];for(let x=0;x<w;x++){edges.push(x,(h-1)*w+x)}for(let y=1;y<h-1;y++)edges.push(y*w,y*w+w-1);
 const opaque=i=>original[i*4+3]>=224,outside=walk(w,h,edges,i=>alpha[i]<105||!opaque(i));
 const hole=new Uint8Array(n),m=new Uint8Array(n);let fg=0,bg=0;
 for(let i=0;i<n;i++){
  if(original[i*4+3]===0){m[i]=0;bg++;continue;}
  if(solid&&opaque(i)&&!outside[i]&&alpha[i]<105)hole[i]=1;
  const x=i%w,y=(i/w)|0,core=opaque(i)&&alpha[i]>=240&&x>0&&x<w-1&&y>0&&y<h-1&&[i-1,i+1,i-w,i+w].every(j=>alpha[j]>=220);
  if(core||hole[i]){m[i]=1;fg++}else if(outside[i]&&alpha[i]<=12){m[i]=0;bg++}else m[i]=alpha[i]>=105?3:2;
 }
 if(fg<Math.max(12,n*.003)||bg<Math.max(12,n*.01))return null;return {labels:m,hole,originalAlpha:alpha};
}
export function catalogAlphaFromTrimap(original,trimap,labels,w,h){
 if(!trimap||labels.length!==w*h||original.length!==w*h*4)return null;
 const out=new Uint8ClampedArray(original),n=w*h;let kept=0,removed=0;
 for(let i=0;i<n;i++){
  const k=i*4+3,prior=trimap.originalAlpha[i],seed=trimap.labels[i],label=labels[i];
  let a=seed===1?255:seed===0?0:label===1||label===3?Math.max(192,prior):Math.min(prior,24);
  if(seed!==0&&seed!==1&&(label===0||label===2)&&prior>24){const x=i%w,y=(i/w)|0;const near=(x&&[1,3].includes(labels[i-1]))||(x+1<w&&[1,3].includes(labels[i+1]))||(y&&[1,3].includes(labels[i-w]))||(y+1<h&&[1,3].includes(labels[i+w]));if(near)a=Math.min(120,prior);}
  out[k]=Math.min(original[k],a);if(out[k]>=128)kept++;if(original[k]>=128&&out[k]<128)removed++;
 }
 if(kept<Math.max(16,n*.02)||removed<Math.max(16,n*.01))return null;return out;
}
