// V197–V205: public model assets, local inference, no inference API.
export const ENGINES=Object.freeze({
 cv:{label:'OpenCV.js',purpose:'Image sharpness and foreground edges',heavy:false},
 segment:{label:'BiRefNet lite',purpose:'Background-removal preview',heavy:true},
 ocr:{label:'PaddleOCR',purpose:'Read packaging or receipt text',heavy:false},
 vision:{label:'CLIP',purpose:'Rank catalog product descriptions against a photo',heavy:true},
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
