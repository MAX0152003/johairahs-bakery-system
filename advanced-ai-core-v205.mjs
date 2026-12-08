// V197–V205: public model assets, local inference, no inference API.
export const ENGINES=Object.freeze({
 upscale:{label:'Swin2SR',purpose:'Local 2x product image super-resolution',heavy:true},
 cv:{label:'OpenCV.js',purpose:'Image sharpness and foreground edges',heavy:false},
 segment:{label:'U²-Net-p',purpose:'Background-removal preview',heavy:false},
 'birefnet-lite':{label:'BiRefNet Lite',purpose:'Local high-detail product segmentation',heavy:true},
 birefnet:{label:'BiRefNet',purpose:'High-detail local segmentation',heavy:true},
 ocr:{label:'PaddleOCR',purpose:'Read packaging or receipt text',heavy:false},
 vision:{label:'CLIP',purpose:'Rank catalog product descriptions against a photo',heavy:true},
 mobilenet:{label:'MobileNet V4',purpose:'Lightweight generic image-class matching',heavy:false},
 text:{label:'MiniLM',purpose:'Semantic product name suggestions',heavy:false}
});
export const MAX_IMAGE_BYTES=12*1024*1024;
export const MAX_CANDIDATES=250;
export function validImage(file){return !!file&&file.size>0&&file.size<=MAX_IMAGE_BYTES&&/^image\/(png|jpeg|webp|avif)$/i.test(file.type||'')}
export function catalogCandidates(products){
 const seen=new Set(),out=[];
 for(const p of products||[]){
  if(p.active===false||p.merged_into||!p.id||seen.has(String(p.id))||!String(p.name||'').trim())continue;
  const label=[p.name,p.brand,p.pack_size].filter(Boolean).join(' · ').replace(/\s+/g,' ').trim().slice(0,180);
  if(!label)continue;seen.add(String(p.id));out.push({id:String(p.id),label});
  if(out.length>=MAX_CANDIDATES)break;
 }return out;
}
export function normalizeSuggestions(results,candidates){
 const ids=new Set(candidates.map(c=>c.id)),seen=new Set();
 return (Array.isArray(results)?results:[]).filter(r=>{
  if(!r||!ids.has(r.id)||seen.has(r.id)||!Number.isFinite(r.score))return false;seen.add(r.id);return true;
 }).sort((a,b)=>b.score-a.score).slice(0,5).map(r=>({id:r.id,score:r.score}));
}
export function rankEmbeddings(values,dim,candidates){
 if(!Number.isInteger(dim)||dim<1||values.length!==(candidates.length+1)*dim)throw Error('Unexpected model output');
 const results=[];let qn=0;for(let j=0;j<dim;j++)qn+=values[j]*values[j];
 if(!qn)return [];
 for(let i=0;i<candidates.length;i++){let dot=0,n=0;for(let j=0;j<dim;j++){const v=values[(i+1)*dim+j];dot+=values[j]*v;n+=v*v;}if(n>0)results.push({id:candidates[i].id,score:dot/Math.sqrt(qn*n)});}
 return normalizeSuggestions(results,candidates);
}
export function validateCutout(original,output){
 if(!original||!output||original.length!==output.length||original.length%4)return false;
 let count=0,visible=0,changed=0;for(let i=0;i<original.length;i+=4){if(original[i+3]>127)count++;if(output[i+3]>127){visible++;if(original[i]!==output[i]||original[i+1]!==output[i+1]||original[i+2]!==output[i+2])changed++;}if(output[i+3]>original[i+3])return false;}
 return count>0&&visible>=count*.06&&visible<=count&&changed===0;
}
export function textQuery(v){const q=String(v||'').trim().slice(0,90);return q.length>=3&&!/^\d[\d\s-]*$/.test(q)?q:''}
export function canRunEngine(name,{memory,saveData=false,online=true,cache=false}={}){
 if(!Object.hasOwn(ENGINES,name))return 'Unknown engine';
 if(ENGINES[name].heavy&&typeof memory==='number'&&memory<4)return 'Use a device with at least 4 GB memory for this model.';
 if(saveData&&!cache)return 'Disable data saver or use the existing lightweight tools.';
 if(!online&&!cache)return 'Reconnect to prepare this model. Existing offline tools remain available.';
 return '';
}

// Automatic masks are intentionally stricter than preview masks. Never erase
// a substantial central portion of the product or pixels unlike the border.
// A rejected model result leaves the original and normal crop intact.
export function safeAutomaticMask(original,output,w,h){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<8||h<8||original.length!==w*h*4||!validateCutout(original,output))return false;
 const corners=[[0,0],[w-1,0],[0,h-1],[w-1,h-1]].map(([x,y])=>Array.from(original.slice((y*w+x)*4,(y*w+x)*4+3)));
 let visible=0,kept=0,center=0,lostCenter=0,lost=0,unlike=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4;if(original[i+3]<128)continue;visible++;
  const central=x>=w*.25&&x<w*.75&&y>=h*.25&&y<h*.75;
  if(central)center++;
  if(output[i+3]>=Math.max(128,original[i+3]-32)){kept++;continue;}
  lost++;if(central)lostCenter++;
  const distance=Math.min(...corners.map(c=>Math.max(Math.abs(c[0]-original[i]),Math.abs(c[1]-original[i+1]),Math.abs(c[2]-original[i+2]))));
  if(distance>30)unlike++;
 }
 return visible>0&&center>0&&lost>0&&kept/visible>=.35&&lostCenter/center<=.005&&unlike/lost<=.005;
}

// An ImageNet class is only a generic hint, never a confirmed SKU.
export function rankMobileClasses(classes,candidates){
 const words=s=>new Set(String(s||'').toLowerCase().match(/[a-z]{3,}/g)||[]),ignore=new Set(['the','and','with','pack','product','food','bottle','container','box','packet','package']);
 const hits=[];
 for(const c of candidates){const w=words(c.label);let score=0;
  for(const item of classes||[]){if(!Number.isFinite(item.score)||item.score<.2)continue;const common=[...words(item.label)].filter(t=>!ignore.has(t)&&w.has(t));if(common.length)score=Math.max(score,item.score);}
  if(score>=.2)hits.push({id:c.id,score});
 }return normalizeSuggestions(hits,candidates);
}
