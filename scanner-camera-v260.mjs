// Shared camera acquisition and release. Product barcode decoding and financial OCR stay isolated.
export function cameraOptions({facing='environment',mode='product',saveData=false}={}){const receipt=mode==='receipt';return {audio:false,video:{facingMode:{ideal:facing==='user'?'user':'environment'},width:{ideal:saveData?960:receipt?1920:1280},height:{ideal:saveData?720:receipt?1440:720}}}}
export function releaseCamera(stream,video){try{stream?.getTracks?.().forEach(t=>{try{t.stop()}catch{}})}finally{if(video)video.srcObject=null}}
export async function acquireCamera({mode='product',facing='environment',current=()=>true,media=globalThis.navigator?.mediaDevices,saveData=globalThis.navigator?.connection?.saveData===true}={}){if(!current()||!media?.getUserMedia)throw Error('Camera unavailable');const stream=await media.getUserMedia(cameraOptions({facing,mode,saveData}));if(!current()){releaseCamera(stream);return null}return stream}

const formats=['ean_13','ean_8','upc_a','upc_e','code_128','code_39','itf','qr_code','data_matrix'];
export async function nativeBarcodeDetector(Detector=globalThis.BarcodeDetector){
 if(typeof Detector!=='function')return null;
 try{
  const supported=await Detector.getSupportedFormats?.()||[];
  const preferred=formats.filter(format=>supported.includes(format));
  return preferred.length?new Detector({formats:preferred}):null;
 }catch{return null}
}
export async function localBarcodeReader(){
 await import('./zxing-browser-0.1.5.min.js');
 const Reader=globalThis.ZXingBrowser?.BrowserMultiFormatReader;
 if(typeof Reader!=='function')throw Error('Local barcode reader unavailable');
 return new Reader();
}
