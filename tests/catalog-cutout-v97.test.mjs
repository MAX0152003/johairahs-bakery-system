import test from 'node:test';
import assert from 'node:assert/strict';
import {isolateCatalogPixels,repairCatalogPixels,catalogRepairProfile} from '../product-tools.js';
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

const targetedFixtures101=[["honey",[[20,20,360,4,[170,25,30,255]],[20,370,360,4,[170,25,30,255]],[20,20,4,354,[170,25,30,255]],[376,20,4,354,[170,25,30,255]],[170,25,60,50,[170,25,30,255]],[154,120,92,215,[170,25,30,255]]],92,215],["perla",[[20,20,360,4,[10,70,150,255]],[20,370,360,4,[10,70,150,255]],[20,20,4,354,[10,70,150,255]],[376,20,4,354,[10,70,150,255]],[150,25,100,40,[10,70,150,255]],[150,120,100,210,[240,244,248,255]],[150,195,100,50,[10,70,150,255]]],100,210],["framed-pack",[[0,0,40,400,[20,20,20,255]],[0,0,400,30,[20,20,20,255]],[20,370,340,20,[20,20,20,255]],[105,85,205,230,[240,244,248,255]],[105,165,205,45,[10,70,150,255]]],205,230],["water",[[150,45,100,310,[240,244,248,255]],[150,165,100,65,[10,70,150,255]],[155,95,90,45,[255,255,255,255]],[155,250,90,35,[255,255,255,255]]],100,310],["green-tub",[[30,220,80,65,[175,175,175,255]],[125,115,210,165,[15,180,35,255]],[140,175,180,50,[170,25,30,255]]],190,145]];
for(const [profile,rects,mw,mh] of targetedFixtures101)test('v101 exact source '+profile,()=>{const r=repairCatalogPixels(posterSample(400,400,[255,255,255,255],rects),400,400,profile);assert.ok(r.ok,r.reason);assert.ok(r.width>=mw&&r.height>=mh&&r.width<=mw*1.3&&r.height<=mh*1.25);});
test('repair profiles do not apply to unrelated URLs',()=>{assert.equal(catalogRepairProfile('https://example.com/images?q=tbn:ANd9GcQTc62JE09OEl8XY1wQPza1VUEtc-AOSh2nuyemY4YTUQ'),'');assert.equal(catalogRepairProfile('https://cdn.store-assets.com/s/377840/i/15924798.jpeg'),'green-tub');});

const bundleFixtures102=[["milk-bundle",[[5,0,2,400,[25,25,25,255]],[393,0,2,400,[25,25,25,255]],[0,4,400,2,[25,25,25,255]],[65,110,120,155,[0,120,180,255]],[175,95,120,170,[0,120,180,255]],[290,125,45,135,[0,120,180,255]]],240,160],["noodle-bundle",[[70,100,125,190,[200,30,40,255]],[190,110,140,195,[236,240,243,255]],[200,155,120,80,[0,120,180,255]]],240,185]];
for(const [profile,rects,mw,mh] of bundleFixtures102)test('v102 bundle '+profile,()=>{const r=repairCatalogPixels(posterSample(400,400,[255,255,255,255],rects),400,400,profile);assert.ok(r.ok,r.reason);assert.ok(r.width>=mw&&r.height>=mh&&r.width<=340&&r.height<=300);});
