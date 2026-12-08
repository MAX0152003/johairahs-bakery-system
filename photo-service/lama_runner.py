"""Isolated LaMa CPU runner, fixed 512px ONNX graph.
Only the caller-approved detached exterior mask may change; never product pixels."""
import sys,time,json,resource
import numpy as np
import cv2
import onnxruntime as ort

def run(model,rgb,mask):
    opts=ort.SessionOptions()
    opts.intra_op_num_threads=1;opts.inter_op_num_threads=1
    opts.enable_cpu_mem_arena=False;opts.enable_mem_pattern=False
    s=ort.InferenceSession(model,opts,providers=["CPUExecutionProvider"])
    h,w=mask.shape
    im=cv2.resize(rgb,(512,512),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    m=(cv2.resize(mask.astype(np.uint8),(512,512),interpolation=cv2.INTER_NEAREST)>0).astype(np.float32)
    im*=1-m[:,:,None]
    x=np.concatenate([im.transpose(2,0,1),m[None]],axis=0)[None].astype(np.float32)
    t=time.perf_counter()
    y=np.asarray(s.run(None,{s.get_inputs()[0].name:x})[0])
    ms=(time.perf_counter()-t)*1000
    if y.shape!=(1,3,512,512) or not np.isfinite(y).all():raise ValueError("Invalid LaMa output")
    y=cv2.resize(np.clip(y[0].transpose(1,2,0)*255,0,255).astype(np.uint8),(w,h),interpolation=cv2.INTER_LINEAR)
    out=rgb.copy();out[mask>0]=y[mask>0]
    return out,ms

if __name__=="__main__":
    if len(sys.argv)==3 and sys.argv[1]=="--benchmark":
        rgb=np.full((512,512,3),[220,210,200],np.uint8);rgb[190:220,210:260]=0
        mask=np.zeros((512,512),np.uint8);mask[185:225,205:265]=1
        out,ms=run(sys.argv[2],rgb,mask)
        assert np.array_equal(out[mask==0],rgb[mask==0])
        print(json.dumps({"inference_ms":round(ms,2),"peak_rss_mib":round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024,2),"outside_mask_unchanged":True}),flush=True)
    else:
        model,src,dst=sys.argv[1:4]
        with np.load(src,allow_pickle=False) as data:out,_=run(model,data["rgb"],data["mask"])
        np.save(dst,out,allow_pickle=False)
