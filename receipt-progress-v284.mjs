// OCR suggestions never replace fields manually edited by the user.
export function applyReceiptSuggestions(form,values,keys,{final=false}={}){
 for(const key of keys){const el=form.elements[key];if(!el||el.dataset.ocrManual==='1')continue;const value=values[key]||'';
  if(value){if(!el.value||el.dataset.ocrFilled==='1'){el.value=value;if(el.value)el.dataset.ocrFilled='1';}}
  else if(final&&el.dataset.ocrFilled==='1'){el.value='';delete el.dataset.ocrFilled}
 }
}
export function prioritizeReceiptRecovery(fields,layout,regions){
 const missing=['ref','amount','time'].filter(k=>!fields[k]);if(!missing.length)return [];
 const plans=[];
 if(missing.length===1&&missing[0]==='ref'&&regions.ref)plans.push({region:regions.ref,mode:'6',keys:['ref']});
 if(missing.includes('time')&&missing.length===1&&regions.time)plans.push({region:regions.time,mode:'11',keys:['time']});
 if(layout&&regions.main)plans.push({region:regions.main,mode:'6',keys:missing});
 if(regions.broad)plans.push({region:regions.broad,mode:'11',keys:missing});
 return plans.slice(0,2);
}
