// Conservative automatic crop of a detected photographed payment card.
// Original image remains the authoritative fingerprint and full-document evidence.
export function paddedReceiptBounds(bounds){if(!bounds)return null;const {left,top,right,bottom}=bounds;if(![left,top,right,bottom].every(Number.isFinite)||left<0||top<0||right>1||bottom>1)return null;const w=right-left,h=bottom-top;if(w<.33||h<.18)return null;const l=Math.max(0,left-w*.11),r=Math.min(1,right+w*.11),t=Math.max(0,top-h*.24),b=Math.min(1,bottom+h*.21);if((r-l)*(b-t)>.92)return null;return {left:l,top:t,right:r,bottom:b}}
export function cropReceiptCard(source,bounds,factory=()=>document.createElement('canvas')){const b=paddedReceiptBounds(bounds);if(!b||!source?.width||!source?.height)return null;const x=Math.floor(b.left*source.width),y=Math.floor(b.top*source.height),w=Math.ceil(b.right*source.width)-x,h=Math.ceil(b.bottom*source.height)-y;const c=factory();c.width=w;c.height=h;c.getContext('2d').drawImage(source,x,y,w,h,0,0,w,h);return c}
export function receiptRecoveryPlan(missing,{detail=false,photo=null,card=null}={}){const keys=['ref','amount','time'].filter(k=>missing.includes(k));if(!keys.length)return [];const base=photo||card;const relative=region=>{if(!base)return region;const W=base.right-base.left,H=base.bottom-base.top;return [Math.max(0,base.left+region[0]*W),Math.max(0,base.top+region[1]*H),Math.min(1,base.left+region[2]*W),Math.min(1,base.top+region[3]*H)]};const plans=[];if(detail){plans.push({region:[.06,.40,.96,.82],keys,mode:'6'});if(keys.includes('ref'))plans.push({region:[.07,.61,.96,.80],keys:['ref'],mode:'6'})}else{if(keys.includes('ref'))plans.push({region:relative([.04,.45,.97,.94]),keys:['ref','time'].filter(k=>keys.includes(k)),mode:'6'});if(keys.includes('amount'))plans.push({region:relative([.02,.20,.98,.68]),keys:['amount'],mode:'6'});if(keys.includes('time')&&!keys.includes('ref'))plans.push({region:relative([.02,.48,.98,.98]),keys:['time'],mode:'6'})}return plans.slice(0,2)}

// Find the complete blue confirmation frame, not the bright middle band of a phone photo.
// Broad top and bottom blue runs plus side support distinguish it from a single blue stripe.
export function receiptFrameBounds(pixels,w,h){
 if(!pixels||!Number.isInteger(w)||!Number.isInteger(h)||w<24||h<36||w>600||h>600||w*h>300000||pixels.length<w*h*4)return null;
 const blue=(x,y)=>{const i=(y*w+x)*4,r=pixels[i],g=pixels[i+1],b=pixels[i+2];return b>=45&&b-r>=22&&b-g>=15&&b>=g*1.25};
 const rows=[];
 for(let y=Math.floor(h*.03);y<Math.floor(h*.99);y++){
  let best=null,l=0,prev=-10,n=0;
  for(let x=0;x<w;x++)if(blue(x,y)){
   if(x-prev>Math.max(3,w*.023)){if(n&&(!best||n>best.n))best={l,r:prev+1,n};l=x;n=0;}n++;prev=x;
  }
  if(n&&(!best||n>best.n))best={l,r:prev+1,n};
  if(best&&best.n>w*.25&&best.n>(best.r-best.l)*.70)rows.push({...best,y});
 }
 let winner=null;
 for(const a of rows){
  if(a.y>h*.62)break;
  for(let i=rows.length-1;i>=0;i--){
   const b=rows[i],height=b.y-a.y,aw=a.r-a.l,bw=b.r-b.l;
   if(height<h*.26)break;
   if(Math.abs((a.l+a.r-b.l-b.r)/2)>Math.max(aw,bw)*.23||Math.min(aw,bw)<Math.max(aw,bw)*.64)continue;
   let sides=0;
   for(let k=1;k<9;k++){
    const f=k/9,y=Math.round(a.y+height*f),left=a.l+(b.l-a.l)*f,right=a.r+(b.r-a.r)*f,slack=Math.max(3,(right-left)*.17);
    const sample=(start,end)=>{let n=0;for(let x=Math.max(0,Math.floor(start));x<Math.min(w,Math.ceil(end));x++)if(blue(x,y))n++;return n>=2};
    if(sample(left-slack*.35,left+slack)&&sample(right-slack,right+slack*.35))sides++;
   }
   if(sides<4)continue;
   const score=height*Math.min(aw,bw)*(1+sides*.04);
   if(!winner||score>winner.score)winner={left:Math.min(a.l,b.l)/w,right:Math.max(a.r,b.r)/w,top:a.y/h,bottom:(b.y+1)/h,score};
  }
 }
 return winner&&{left:winner.left,top:winner.top,right:winner.right,bottom:winner.bottom};
}

// Never let OCR narrow a complete frame. Without one, crop only if the required
// values and a destination can be located. An uncertain selection keeps the original.
export function receiptEditorCrop(frame,{lines=[],width=0,height=0,fields={}}={}){
 const clamp=x=>Math.max(0,Math.min(1,x));
 if(frame){const {left,top,right,bottom}=frame;return [clamp(left-.04),clamp(top-.045),clamp(right+.04),clamp(bottom+.045)];}
 if(!width||!height||!fields.ref||!fields.amount||!fields.time||!(fields.recipientName||fields.recipientNumber))return [0,0,1,1];
 const clean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]/g,'');
 const ref=clean(fields.ref),amount=clean(fields.amount),recipient=clean(fields.recipientNumber||fields.recipientName);
 const rows=lines.filter(l=>l?.text&&l.bbox&&[l.bbox.x0,l.bbox.x1,l.bbox.y0,l.bbox.y1].every(Number.isFinite));
 const has=key=>key.length>=3&&rows.some(l=>clean(l.text).includes(key));
 const time=/\b(?:\d{1,2}:\d{2}\b|\d{4}[-/]\d{1,2}[-/]\d{1,2})/;
 if(!has(ref)||!has(amount)||!has(recipient)||!rows.some(l=>time.test(l.text)))return [0,0,1,1];
 const matches=rows.filter(l=>[ref,amount,recipient].some(key=>clean(l.text).includes(key))||time.test(l.text)||/\b(?:recipient|sent to|received|successful|reference|total amount)\b/i.test(l.text));
 const top=Math.min(...matches.map(l=>l.bbox.y0))/height,bottom=Math.max(...matches.map(l=>l.bbox.y1))/height;
 if(bottom-top<.14)return [0,0,1,1];
 return [0,clamp(top-.13),1,clamp(bottom+.10)];
}
