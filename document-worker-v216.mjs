// Local OpenCV contour fallback, inspired by jscanify.
self.onmessage=async({data})=>{
 let cv,src,gray,edges,contours,hierarchy;
 try{const m=await import('https://esm.sh/@techstark/opencv-js@4.10.0-release.1?bundle');cv=m.default;if(cv instanceof Promise)cv=await cv;if(!cv?.Mat)await new Promise(resolve=>{cv.onRuntimeInitialized=resolve});
 src=cv.matFromImageData(data);gray=new cv.Mat();edges=new cv.Mat();contours=new cv.MatVector();hierarchy=new cv.Mat();
 cv.cvtColor(src,gray,cv.COLOR_RGBA2GRAY);cv.Canny(gray,edges,45,150);cv.findContours(edges,contours,hierarchy,cv.RETR_EXTERNAL,cv.CHAIN_APPROX_SIMPLE);
 let best=null,area=0;
 for(let i=0;i<contours.size();i++){const c=contours.get(i),approx=new cv.Mat();try{const a=Math.abs(cv.contourArea(c));if(a<area||a<data.width*data.height*.22||a>data.width*data.height*.92)continue;cv.approxPolyDP(c,approx,.02*cv.arcLength(c,true),true);if(approx.rows!==4||!cv.isContourConvex(approx))continue;
 const pts=[];for(let j=0;j<8;j+=2)pts.push({x:approx.data32S[j]/(data.width-1),y:approx.data32S[j+1]/(data.height-1)});
 const cx=pts.reduce((n,p)=>n+p.x,0)/4,cy=pts.reduce((n,p)=>n+p.y,0)/4;pts.sort((a,b)=>Math.atan2(a.y-cy,a.x-cx)-Math.atan2(b.y-cy,b.x-cx));const first=pts.findIndex(p=>p.x+p.y===Math.min(...pts.map(q=>q.x+q.y)));best=pts.slice(first).concat(pts.slice(0,first));area=a;
 }finally{approx.delete();c.delete()}}
 self.postMessage({corners:best});
 }catch{self.postMessage({corners:null})}finally{for(const m of [src,gray,edges,contours,hierarchy])m?.delete?.()}
};
