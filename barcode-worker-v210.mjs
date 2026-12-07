// Pinned ZXing-C++ WASM; only a local image is posted to this worker.
import {readBarcodes,prepareZXingModule} from 'https://esm.sh/zxing-wasm@3.1.8/reader?bundle';
prepareZXingModule({overrides:{locateFile:(path,prefix)=>path.endsWith('.wasm')?'https://cdn.jsdelivr.net/npm/zxing-wasm@3.1.8/dist/reader/zxing_reader.wasm':prefix+path}});
self.onmessage=async({data})=>{
 try{
  const results=await readBarcodes(data,{formats:['EANUPC'],tryHarder:true,tryRotate:true,tryInvert:true,maxNumberOfSymbols:5});
  const codes=[...new Set(results.filter(r=>r.isValid!==false&&/^\d{8,14}$/.test(r.text||'')).map(r=>r.text))];
  self.postMessage({code:codes.length===1?codes[0]:'',codes});
 }catch{self.postMessage({code:'',codes:[]})}
};
