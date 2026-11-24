import test from 'node:test';
import assert from 'node:assert/strict';
import {isolateCatalogPixels} from '../product-tools.js';
import sharp from 'sharp';
import proxy from '../api/image-proxy.js';
function sample(w,h,rect,gray=248){
 const pixels=new Uint8ClampedArray(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,fg=x>=rect.x&&x<rect.x+rect.w&&y>=rect.y&&y<rect.y+rect.h;
  pixels.set(fg?[155,32,15,255]:[gray,gray,gray,255],i);
 }
 return pixels;
}
test('small narrow package receives actual alpha and a tight crop',()=>{
 const r=isolateCatalogPixels(sample(400,400,{x:180,y:135,w:37,h:130}),400,400);
 assert.equal(r.ok,true);assert.ok(r.width<65);assert.ok(r.height<150);
 assert.equal(r.pixels[3],0);assert.ok(r.pixels.some((v,i)=>i%4===3&&v===255));
});
test('wide package on uneven pale backdrop is cropped without losing the label',()=>{
 const data=sample(400,400,{x:65,y:170,w:270,h:49});
 for(let y=0;y<80;y++)for(let x=0;x<80;x++)data.set([233,236,234,255],(y*400+x)*4);
 const r=isolateCatalogPixels(data,400,400);assert.equal(r.ok,true);
 assert.ok(r.height<80);assert.ok(r.width>=270);
});
test('blank white image is not falsely accepted',()=>{
 assert.equal(isolateCatalogPixels(new Uint8ClampedArray(100*100*4).fill(255),100,100).ok,false);
});
test('server produces genuine transparent PNG from JPEG',async()=>{
 const jpg=await sharp(Buffer.from(sample(320,320,{x:130,y:80,w:60,h:160})),{raw:{width:320,height:320,channels:4}}).jpeg().toBuffer();
 const out=await proxy.cutoutProductImage(jpg);assert.ok(out);assert.equal(out.type,'image/png');
 const {data,info}=await sharp(out.bytes).raw().toBuffer({resolveWithObject:true});
 assert.equal(info.channels,4);assert.ok(info.width<100);assert.ok(info.height<190);
 assert.ok(data.some((v,i)=>i%4===3&&v===0));
});
test('server produces genuine transparent PNG from AVIF',async()=>{
 const avif=await sharp(Buffer.from(sample(320,320,{x:85,y:95,w:140,h:130})),{raw:{width:320,height:320,channels:4}}).avif().toBuffer();
 const out=await proxy.cutoutProductImage(avif);assert.ok(out);
 const {data,info}=await sharp(out.bytes).raw().toBuffer({resolveWithObject:true});
 assert.equal(info.channels,4);assert.ok(info.width<180);
 assert.ok(data.some((v,i)=>i%4===3&&v===0));
});

function posterSample(w,h,bg,rects){const data=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++)data.set(bg,i*4);for(const [x,y,rw,rh,c] of rects)for(let yy=y;yy<y+rh;yy++)for(let xx=x;xx<x+rw;xx++)data.set(c,(yy*w+xx)*4);return data}
const posterCases=[["narrow",[248,248,248,255],[[180,135,37,130,[155,32,15,255]]],65,150],["wide",[248,248,248,255],[[65,170,270,49,[155,32,15,255]],[0,0,80,80,[233,236,234,255]]],290,80],["retailer logo + size badge",[248,248,248,255],[[40,80,100,240,[155,32,15,255]],[270,35,35,30,[10,70,150,255]],[220,215,92,64,[0,0,0,255]]],125,265],["blue picture border + caption",[248,248,248,255],[[130,80,100,220,[155,32,15,255]],[4,4,392,2,[10,70,150,255]],[4,394,392,2,[10,70,150,255]],[4,4,2,392,[10,70,150,255]],[394,4,2,392,[10,70,150,255]],[10,344,370,34,[10,70,150,255]]],125,245],["colored background",[240,205,175,255],[[130,90,140,200,[155,32,15,255]],[30,30,16,16,[248,248,248,255]],[350,320,18,18,[248,248,248,255]]],165,225],["already transparent + banner",[0,0,0,0],[[120,65,150,200,[155,32,15,255]],[50,315,300,40,[10,70,150,255]]],175,225],["cap preserved",[248,248,248,255],[[145,100,110,230,[155,32,15,255]],[160,71,80,23,[10,70,150,255]]],135,285]];
for(const [name,bg,rects,mw,mh] of posterCases)test('v98: '+name,()=>{const r=isolateCatalogPixels(posterSample(400,400,bg,rects),400,400);assert.ok(r.ok,r.reason);assert.ok(r.width<=mw&&r.height<=mh);assert.ok(r.pixels.some((v,i)=>i%4===3&&v===0));});
test('ambiguous dual product is rejected',()=>{assert.equal(isolateCatalogPixels(posterSample(400,400,[248,248,248,255],[[65,70,100,220,[155,32,15,255]],[235,70,100,220,[10,70,150,255]]]),400,400).ok,false);});

const white99=[255,255,255,255],red99=[170,25,30,255],pale99=[240,244,248,255],blue99=[10,70,150,255];
for(const [name,rects,w,h] of [['white packaging band',[[120,55,160,280,red99],[120,140,160,24,white99],[140,147,70,5,blue99]],160,280],['light clear bottle',[[150,45,100,310,pale99],[150,165,100,65,blue99],[155,95,90,45,white99],[155,250,90,35,white99]],100,310],['white logo inside package',[[100,80,200,240,red99],[100,150,150,75,white99],[145,170,45,25,blue99]],200,240]])test('v99 preserves '+name,()=>{const r=isolateCatalogPixels(posterSample(400,400,white99,rects),400,400);assert.ok(r.ok,r.reason);assert.ok(r.width>=w&&r.height>=h);let holes=0;for(let y=10;y<r.height-10;y++)if(r.pixels[(y*r.width+Math.floor(r.width/2))*4+3]===0)holes++;assert.ok(holes<=3,'original label pixels must remain');});
