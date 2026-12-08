import assert from 'node:assert/strict';
import {whiteStudioEvidence,whiteStudioCutout,sourceCutoutQA} from '../catalog-publication-v575.mjs';
const w=120,h=120;
const make=(bg=255)=>{const p=new Uint8ClampedArray(w*h*4);for(let i=0;i<p.length;i+=4)p.set([bg,bg,bg,255],i);return p;};
const rect=(p,l,t,r,b,rgba)=>{for(let y=t;y<b;y++)for(let x=l;x<r;x++)p.set(rgba,(y*w+x)*4);};
const ctx={solid:true,pale:true,name:'White lid jar'};
let p=make();rect(p,36,42,84,99,[100,48,20,255]);rect(p,35,24,85,42,[249,249,249,255]);rect(p,43,58,77,80,[255,255,255,255]);
const c=whiteStudioCutout(p,w,h,ctx);assert.ok(c,'white cap and label candidate');
const at=(x,y)=>((y-c.y)*c.width+x-c.x)*4;
for(const [x,y] of [[50,30],[55,65],[50,45]])assert.deepEqual([...c.pixels.slice(at(x,y),at(x,y)+4)],[...p.slice((y*w+x)*4,(y*w+x)*4+4)]);
for(let x=0;x<c.width;x++)assert.equal(c.pixels[x*4+3],0);
assert.equal(sourceCutoutQA(p,w,h,c.pixels,c.width,c.height,ctx).ok,true,'intact white cap accepted');
const broken=new Uint8ClampedArray(c.pixels);for(let y=24;y<42;y++)for(let x=35;x<85;x++)broken[at(x,y)+3]=0;
assert.equal(sourceCutoutQA(p,w,h,broken,c.width,c.height,ctx).ok,false,'missing lid rejected');
const poster=p.slice();rect(poster,5,5,28,16,[210,0,0,255]);assert.equal(whiteStudioEvidence(poster,w,h,ctx),null,'detached artwork rejected');
const frame=p.slice();rect(frame,0,45,40,49,[0,0,0,255]);assert.equal(whiteStudioEvidence(frame,w,h,ctx),null,'frame intersection rejected');
const transparent=p.slice();transparent[3]=0;assert.equal(whiteStudioEvidence(transparent,w,h,ctx),null,'existing alpha retained');
assert.equal(whiteStudioEvidence(make(),w,h,ctx),null,'indistinguishable white subject rejected');
const colored=make(225);rect(colored,35,25,85,100,[60,80,100,255]);assert.equal(whiteStudioEvidence(colored,w,h,ctx),null,'not a white studio');
const grouped=p.slice();assert.equal(whiteStudioEvidence(grouped,w,h,{grouped:true,solid:false}),null,'uncertain enclosed region not filled on grouped item');
const stick=make();rect(stick,10,52,110,66,[120,32,30,255]);assert.ok(whiteStudioCutout(stick,w,h,{solid:true}),'thin packaging accepted');
const soft=make(249);rect(soft,30,30,90,95,[160,120,70,255]);assert.ok(whiteStudioCutout(soft,w,h,{solid:true}),'off-white background accepted');
console.log('V596 white studio: 10 regression scenarios passed');

// Real catalog-derived fixtures, composited onto white from the reviewed alpha PNG.
import sharp from 'sharp';
const ids=[
 ['nutella','a6bcf91a-8980-4ef4-b3a1-02cd5d019dac',true],
 ['lampein','606d2e22-2d08-4d45-bb9b-50d6c1e0d366',true],
 ['mi-sedaap','f18145e1-b6b2-4136-835e-5e627e95a7ec',true],
 ['vitamilk','40398a9b-39e1-4070-b88e-84442bc4e157',false],
 ['aice-sundae','dda97531-4d72-41b8-9750-636a19e5f2c9',false],
 ['mega-bundle','7e7c33d4-846a-4f7f-8a14-02109274fd58',false]
];
let safe=0,retained=0;
for(const [name,id,solid] of ids){
 const {data,info}=await sharp(new URL('../catalog-reviewed-v595/'+id+'.png',import.meta.url).pathname).resize({width:400,height:400,fit:'inside',withoutEnlargement:true}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 const {width:w,height:h}=info;const source=new Uint8ClampedArray(data.length);
 for(let i=0;i<data.length;i+=4){for(let c=0;c<3;c++)source[i+c]=Math.round(data[i+c]*data[i+3]/255+255*(1-data[i+3]/255));source[i+3]=255;}
 const ctx={name,solid,grouped:name==='mega-bundle',pale:true};
 const candidate=whiteStudioCutout(source,w,h,ctx);
 if(!candidate){retained++;console.log('V596 catalog fixture '+name+': uncertain; fallback');continue;}
 const qa=sourceCutoutQA(source,w,h,candidate.pixels,candidate.width,candidate.height,ctx);
 if(!qa.ok){retained++;console.log('V596 catalog fixture '+name+': QA rejected '+qa.reason);continue;}
 let total=0,lost=0,white=0,residue=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;const xx=x-candidate.x,yy=y-candidate.y;
  const a=xx>=0&&xx<candidate.width&&yy>=0&&yy<candidate.height?candidate.pixels[(yy*candidate.width+xx)*4+3]:0;
  if(data[i+3]>=245){total++;if(a<220)lost++;}
  if(data[i+3]===0){white++;if(a>20)residue++;}
 }
 const missing=lost/Math.max(1,total),extra=residue/Math.max(1,white);
 console.log('V596 catalog fixture '+name+': foreground lost '+(100*missing).toFixed(2)+'%, white residue '+(100*extra).toFixed(2)+'%');
 assert.ok(missing<=.035,name+' lost more than 3.5% original opaque pixels');
 assert.ok(extra<=.025,name+' retained too much pure background');
 safe++;
}
assert.ok(safe>=1,'At least one catalog fixture must pass independent QA');
console.log('V596 catalog-derived fixtures: '+safe+' accepted, '+retained+' safely deferred');
