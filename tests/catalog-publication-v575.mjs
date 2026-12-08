import {sourceCutoutQA,studioRescue} from '../catalog-publication-v575.mjs';
function fixtures(qa,rescue){
 const W=120,H=120;const canvas=(w,h)=>new Uint8ClampedArray(w*h*4).fill(255);const fill=(p,w,l,t,r,b,c)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++)p.set(c,(y*w+x)*4)};
 const orig=canvas(W,H);fill(orig,W,25,20,95,100,[180,25,25,255]);fill(orig,W,35,30,85,80,[250,249,247,255]);fill(orig,W,45,45,75,65,[15,70,150,255]);const subject={core:{l:25,t:20,r:94,b:99},ambiguous:false},ctx={solid:true};const good=rescue(orig,W,H,subject,ctx);if(!good||!qa(orig,W,H,good.pixels,good.width,good.height,ctx,subject).ok)throw Error('good failed');
 const faded=new Uint8ClampedArray(good.pixels);for(let i=3;i<faded.length;i+=4)if(faded[i])faded[i]=80;
 const hole=new Uint8ClampedArray(good.pixels);for(let y=15;y<40;y++)for(let x=15;x<45;x++){const i=(y*good.width+x)*4;if(hole[i]>225)hole[i+3]=0;}
 const ghost=new Uint8ClampedArray(good.pixels);fill(ghost,good.width,0,0,good.width,2,[245,245,245,120]);
 const panel=canvas(120,120);for(let y=0;y<good.height;y++)for(let x=0;x<good.width;x++){const i=(y*good.width+x)*4;if(good.pixels[i+3])panel.set(good.pixels.subarray(i,i+4),((y+15)*120+x+15)*4);}
 const checks=[qa(orig,W,H,faded,good.width,good.height,ctx,subject),qa(orig,W,H,hole,good.width,good.height,ctx,subject),qa(orig,W,H,ghost,good.width,good.height,ctx,subject),qa(orig,W,H,panel,120,120,ctx,subject)];if(checks.some(x=>x.ok))throw Error('bad accepted '+JSON.stringify(checks));return checks;
}
console.log('V575 fixtures passed', fixtures(sourceCutoutQA,studioRescue));
