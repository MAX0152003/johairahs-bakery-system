import os,re
import cv2,numpy as np
def material(rgb,alpha):
    g=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY);core=alpha>.85
    if core.sum()<100:return "unknown"
    neutral=np.ptp(rgb.astype(np.int16),axis=2)<20
    if np.mean((g[core]>220)&neutral[core])>.35:return "pale-or-white"
    if np.mean((alpha>.12)&(alpha<.88))>.12:return "possibly-translucent"
    if np.mean(g[core]>245)>.04:return "possibly-glossy"
    return "opaque-or-unknown"
def halo_score(rgb,alpha,bg):
    ext=cv2.dilate((alpha<.04).astype(np.uint8),np.ones((3,3),np.uint8))>0
    edge=ext&(alpha>.15)&(alpha<.9)
    if not edge.any():return 0.0
    delta=np.max(np.abs(rgb.astype(np.float32)-np.asarray(bg)),axis=2)
    return float(np.mean(delta[edge]<12))
def external_artwork(rgb,alpha):
    if os.environ.get("JHB_OCR","1")!="1":return alpha,0
    n,labels,stats,_=cv2.connectedComponentsWithStats((alpha>.35).astype(np.uint8),8)
    if n<3:return alpha,0
    order=np.argsort(stats[1:,cv2.CC_STAT_AREA])+1;main=order[-1];x,y,w,h,area=stats[main]
    if area<400:return alpha,0
    small=[i for i in order[:-1] if 10<=stats[i,4]<area*.08]
    if not small:return alpha,0
    try:
        from rapidocr import RapidOCR
        result=RapidOCR()(cv2.cvtColor(rgb,cv2.COLOR_RGB2BGR))
    except Exception:return alpha,0
    if result.boxes is None:return alpha,0
    out=alpha.copy();removed=0
    for box,txt,score in zip(result.boxes,result.txts,result.scores):
        if score<.88 or not re.search(r"(?:\b(?:sale|promo|only|retailer|sukigrocer|price)\b|[₱$]\s*\d|www\.)",str(txt),re.I):continue
        x0,y0=np.floor(np.min(box,axis=0)).astype(int);x1,y1=np.ceil(np.max(box,axis=0)).astype(int)
        x0=max(0,x0-3);y0=max(0,y0-3);x1=min(rgb.shape[1],x1+3);y1=min(rgb.shape[0],y1+3)
        if not (x1<x-4 or x0>x+w+4 or y1<y-4 or y0>y+h+4):continue
        for i in small:
            a,b,c,d,_=stats[i]
            if a>=x0 and b>=y0 and a+c<=x1 and b+d<=y1:out[labels==i]=0;removed+=1
    return out,removed

def inpaint_detached(rgb,mask,root):
    """Optional second segmentation aid. Source RGB is never published with invented texture."""
    import json,subprocess,sys,tempfile
    from pathlib import Path
    if not np.any(mask) or np.mean(mask)>.04:return None
    try:
        info=json.loads((root/"lama.json").read_text())
        if not info.get("enabled") or not info.get("outside_mask_unchanged"):return None
        # Do not use heavyweight inpainting unless the actual cgroup has safe headroom.
        # A separate process releases all model memory immediately afterward.
        needed=(float(info["peak_rss_mib"])+80)*1024*1024
        limit=Path("/sys/fs/cgroup/memory.max");used=Path("/sys/fs/cgroup/memory.current")
        if limit.is_file() and used.is_file():
            val=limit.read_text().strip()
            if val!="max" and int(val)-int(used.read_text())<needed:return None
        elif os.environ.get("JHB_PUBLIC_HOST")=="1":return None
        elif os.environ.get("JHB_ENABLE_LAMA")!="1":return None
        model=root/info["file"]
        import hashlib
        with model.open("rb") as f:
            if hashlib.file_digest(f,"sha256").hexdigest()!=info["sha256"]:return None
        with tempfile.TemporaryDirectory(prefix="jhb-lama-") as d:
            source=Path(d)/"input.npz";target=Path(d)/"output.npy"
            np.savez(source,rgb=rgb,mask=mask.astype(np.uint8))
            subprocess.run([sys.executable,str(Path(__file__).with_name("lama_runner.py")),str(model),str(source),str(target)],timeout=15,check=True,capture_output=True)
            out=np.load(target,allow_pickle=False)
            if out.shape!=rgb.shape or out.dtype!=np.uint8 or not np.array_equal(out[~mask],rgb[~mask]):return None
            return out
    except Exception:return None

def studio_reference(rgb,alpha,analysis):
    """Independent GrabCut trimap for clean studio backgrounds, no geometry-only fill."""
    if analysis["clutter"]:return None
    delta=np.max(np.abs(rgb.astype(np.float32)-np.asarray(analysis["background"])),axis=2)
    # Source color and model agree on seeds; never whiten product interior.
    mask=np.full(alpha.shape,cv2.GC_PR_BGD,np.uint8)
    mask[alpha>.20]=cv2.GC_PR_FGD
    mask[(alpha<.03)&(delta<max(12,analysis["noise"]+8))]=cv2.GC_BGD
    mask[(alpha>.94)&(delta>24)]=cv2.GC_FGD
    if np.count_nonzero(mask==cv2.GC_FGD)<50 or np.count_nonzero(mask==cv2.GC_BGD)<50:return None
    try:
        cv2.grabCut(cv2.cvtColor(rgb,cv2.COLOR_RGB2BGR),mask,None,np.zeros((1,65),np.float64),np.zeros((1,65),np.float64),2,cv2.GC_INIT_WITH_MASK)
        return np.where((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD),1.,0.).astype(np.float32)
    except cv2.error:return None
