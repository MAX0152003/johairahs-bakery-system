"""CPU-only local photo service. No inference API, model download or paid dependency at runtime."""
import os, io, hashlib, json, time, threading
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageOps
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import Response
import onnxruntime as ort

MAX_BYTES = 6 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 20_000_000
cv2.setNumThreads(1)
app = FastAPI(title="Johairah local photo processor")
gate = threading.BoundedSemaphore(1)
sessions = {}
ROOT = Path(os.environ.get("JHB_MODEL_DIR", "models")).resolve()

def session(name):
    if name in sessions:
        return sessions[name]
    spec = json.loads((ROOT / "manifest.json").read_text())[name]
    if spec["license"] not in ("MIT", "Apache-2.0"):
        raise ValueError("Unapproved model license")
    path = (ROOT / spec["file"]).resolve()
    if not path.is_relative_to(ROOT) or not path.is_file():
        raise ValueError("Model missing")
    with path.open("rb") as f:
        if hashlib.file_digest(f, "sha256").hexdigest() != spec["sha256"]:
            raise ValueError("Model checksum mismatch")
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = min(2, os.cpu_count() or 1)
    opts.inter_op_num_threads = 1
    opts.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    s = ort.InferenceSession(str(path), opts, providers=["CPUExecutionProvider"])
    sessions[name] = (s, spec)
    return s, spec

def decode(raw):
    with Image.open(io.BytesIO(raw)) as im:
        if im.format not in ("JPEG", "PNG", "WEBP") or im.width*im.height > 20_000_000:
            raise ValueError("Invalid image")
        im = ImageOps.exif_transpose(im).convert("RGBA")
        im.thumbnail((1600,1600), Image.Resampling.LANCZOS)
        return np.array(im)

def analyze(rgba):
    rgb = rgba[:,:,:3]
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    edge = np.concatenate([rgb[0],rgb[-1],rgb[:,0],rgb[:,-1]],axis=0)
    bg = np.median(edge, axis=0)
    noise = float(np.median(np.max(np.abs(edge.astype(np.float32)-bg), axis=1)))
    complexity = float(np.mean(cv2.Canny(g,50,120)>0))
    return dict(brightness=float(g.mean()), contrast=float(g.std()), background=bg.tolist(), noise=noise, complexity=complexity, shadows=float(np.mean(g<45)), highlights=float(np.mean(g>245)), pale=float(np.mean((g>220)&(np.ptp(rgb,axis=2)<20))), clutter=noise>14 or complexity>.22)

def predict(rgb,name):
    s, spec = session(name)
    h,w = rgb.shape[:2]
    inp = s.get_inputs()[0]
    size = int(spec["size"])
    x = cv2.resize(rgb,(size,size)).astype(np.float32)
    peak = max(1,float(x.max())) if spec["output"]=="minmax" else 255.
    x = (x/peak-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    raw = np.asarray(s.run(None,{inp.name:x.transpose(2,0,1)[None]})[0]).squeeze()
    if raw.ndim!=2 or not np.isfinite(raw).all() or np.ptp(raw)<1e-4:
        raise ValueError("Invalid segmentation")
    if spec["output"]=="logits": raw=1/(1+np.exp(-np.clip(raw,-30,30)))
    else: raw=(raw-raw.min())/np.ptp(raw)
    return np.clip(cv2.resize(raw,(w,h),interpolation=cv2.INTER_LINEAR),0,1)

def decontaminate(rgb,alpha,bg,sensitive=False):
    # Straight-alpha PNG. Correct only exterior fractional edges; never erode opaque print.
    out=rgb.astype(np.float32)
    if sensitive: return rgb.copy()
    k=np.ones((3,3),np.uint8)
    low=cv2.dilate((alpha<.08).astype(np.uint8),k)>0
    high=cv2.dilate((alpha>.92).astype(np.uint8),k)>0
    edge=(alpha>.20)&(alpha<.94)&low&high
    a=alpha[edge,None]
    recovered=np.clip((out[edge]-(1-a)*np.asarray(bg))/a,0,255)
    out[edge]+=np.clip(recovered-out[edge],-35,35)*.75
    return np.clip(out,0,255).astype(np.uint8)

def qc(rgb,a,analysis,reference=None):
    hard=a>.85
    visible=a>.04
    if visible.mean()<.025 or visible.mean()>.96 or hard.mean()<.015: return False,"empty-or-opaque"
    border=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]])
    if np.mean(border>.25)>.07: return False,"touches-source-frame"
    # Independent strong source pixels on plain backgrounds. No guess for complex scenes.
    if reference is None and analysis["clutter"]: return False,"second-model-required"
    if reference is not None:
        core=reference>.90
        if core.sum()<50 or np.mean(a[core]<.65)>.025: return False,"missing-reference-foreground"
        bg=reference<.04
        if bg.sum() and np.mean(a[bg]>.50)>.025: return False,"model-disagreement"
    else:
        delta=np.max(np.abs(rgb.astype(np.float32)-np.array(analysis["background"])),axis=2)
        fg=(delta>40).astype(np.uint8)
        n,l,stats,_=cv2.connectedComponentsWithStats(fg,8)
        if n<2:return False,"ambiguous-subject"
        areas=stats[1:,cv2.CC_STAT_AREA]
        largest=int(areas.argmax())+1
        core=cv2.erode((l==largest).astype(np.uint8),np.ones((3,3),np.uint8))>0
        if core.sum()<50 or np.mean(a[core]<.7)>.025:return False,"missing-source-detail"
    # Never auto-delete detached components of unknown identity; flag instead.
    n,_,stats,_=cv2.connectedComponentsWithStats((a>.35).astype(np.uint8),8)
    areas=np.sort(stats[1:,cv2.CC_STAT_AREA])
    if len(areas)>1 and areas[:-1].sum()>max(16,areas[-1]*.025):return False,"external-artwork-or-multipack"
    return True,"checked"

def crop(rgb,a,pad=.075):
    y,x=np.where(a>.03)
    if not len(x):raise ValueError("Empty foreground")
    l,r,t,b=x.min(),x.max()+1,y.min(),y.max()+1
    m=max(3,int(np.ceil(max(r-l,b-t)*pad)))
    rgba=np.dstack([rgb,np.rint(a*255).astype(np.uint8)])
    out=np.zeros((b-t+2*m,r-l+2*m,4),np.uint8)
    out[m:m+b-t,m:m+r-l]=rgba[t:b,l:r]
    out[out[:,:,3]==0,:3]=0
    buf=io.BytesIO();Image.fromarray(out).save(buf,format="PNG",compress_level=4)
    return buf.getvalue()

def process(raw):
    src=decode(raw);rgb=src[:,:,:3];meta=analyze(src)
    if np.mean(src[:,:,3]<16)>.05:
        # Preserve existing transparent originals, not a second segmentation.
        raise ValueError("Already-transparent source: retain original")
    masks={};reason="models-unavailable"
    for name in (["birefnet-lite","u2netp"] if meta["clutter"] or meta["pale"]>.32 else ["u2netp","birefnet-lite"]):
        try:masks[name]=predict(rgb,name)
        except (OSError,ValueError,RuntimeError,KeyError):continue
    for name,a in masks.items():
        ref=next((v for k,v in masks.items() if k!=name),None)
        if meta["pale"]>.32 and ref is None:reason="pale-source-needs-second-model";continue
        ok,reason=qc(rgb,a,meta,ref)
        if not ok:continue
        result=decontaminate(rgb,a,meta["background"],sensitive=meta["clutter"] or meta["pale"]>.32)
        return crop(result,a),name
    raise ValueError(reason)

@app.post("/v1/product-photo")
async def product_photo(request:Request):
    # Raw JPEG/PNG/WebP body, local-only binding; bounded streaming input.
    if request.headers.get("content-type","").split(";")[0] not in ("image/jpeg","image/png","image/webp"):
        raise HTTPException(415,"Unsupported image")
    if not gate.acquire(blocking=False):raise HTTPException(429,"Processor busy")
    try:
        data=bytearray()
        async for chunk in request.stream():
            data.extend(chunk)
            if len(data)>MAX_BYTES:raise HTTPException(413,"Image too large")
        from starlette.concurrency import run_in_threadpool
        start=time.monotonic()
        try:out,engine=await run_in_threadpool(process,bytes(data))
        except (ValueError,OSError) as e:raise HTTPException(422,detail={"status":"retain-original","reason":str(e)[:120]})
        return Response(out,media_type="image/png",headers={"X-Photo-Engine":engine,"X-Elapsed-Ms":str(round((time.monotonic()-start)*1000)),"Cache-Control":"no-store"})
    finally:gate.release()

@app.get("/health")
def health():return {"status":"ok","provider":"CPUExecutionProvider","model_manifest":(ROOT/"manifest.json").is_file()}
