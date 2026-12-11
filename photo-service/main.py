"""CPU-only local photo service. No inference API, model download or paid dependency at runtime."""
import os, io, hashlib, json, time, threading, urllib.request, urllib.parse
from photo_extras import material, halo_score, external_artwork, inpaint_detached, studio_reference
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageOps
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import Response
import onnxruntime as ort
from vision_guard import ranked_candidates, source_guard, alpha_crop_bounds
from vision_adapters import optional_masks, health as adapter_health

MAX_BYTES = 6 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 20_000_000
cv2.setNumThreads(1)
app = FastAPI(title="Johairah local photo processor")
app.add_middleware(CORSMiddleware,allow_origins=["https://johairahs-bakery-system.vercel.app"],allow_methods=["POST","GET"],allow_headers=["authorization","content-type","x-supabase-key"],expose_headers=["X-Photo-Engine","X-Elapsed-Ms"],allow_credentials=False)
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
    opts.intra_op_num_threads = 1
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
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
        im.thumbnail((960,960), Image.Resampling.LANCZOS)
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
    l,t,r,b,m=alpha_crop_bounds(a,pad)
    rgba=np.dstack([rgb,np.rint(a*255).astype(np.uint8)])
    out=np.zeros((b-t+2*m,r-l+2*m,4),np.uint8)
    out[m:m+b-t,m:m+r-l]=rgba[t:b,l:r]
    out[out[:,:,3]==0,:3]=0
    buf=io.BytesIO();Image.fromarray(out).save(buf,format="PNG",compress_level=4)
    return buf.getvalue()

def process(raw):
    src=decode(raw);rgb=src[:,:,:3];meta=analyze(src)
    if np.any(src[:,:,3]<240):
        # Preserve existing transparent originals, not a second segmentation.
        raise ValueError("Already-transparent source: retain original")
    masks={};reason="models-unavailable"
    for name in (["birefnet-lite","u2netp"] if meta["clutter"] or meta["pale"]>.32 else ["u2netp","birefnet-lite"]):
        try:masks[name]=predict(rgb,name)
        except (OSError,ValueError,RuntimeError,KeyError):continue
    # Optional engines run only on the original image and only on a configured local host.
    # U2-Net through rembg is not independent of the existing U2-Net checkpoint.
    extra=optional_masks(rgb,ROOT)
    if "u2netp" in masks:extra.pop("rembg",None)
    masks.update(extra)
    for agreement,name,a,ref in ranked_candidates(src,masks):
        before=a.copy()
        a,removed=external_artwork(rgb,a)
        removed_mask=(before>.35)&(a<.01)
        used_lama=False
        if removed:
            # Detached graphic reconstruction is a mask aid, not a new product photo.
            restored=inpaint_detached(rgb,removed_mask,ROOT)
            if restored is not None:
                try:
                    if name not in ("u2netp","birefnet-lite"):raise ValueError("No reconstruction for optional engine")
                    retry=predict(restored,name);retry[removed_mask]=0
                    stable=(a>.90)
                    if stable.sum()>50 and np.mean(retry[stable]<.65)<.025:
                        a=retry;used_lama=True
                except (OSError,ValueError,RuntimeError):pass
            if ref is not None:ref=ref.copy();ref[removed_mask]=0
        kind=material(rgb,a)
        if ref is None and kind=="pale-or-white":
            ref=studio_reference(rgb,a,meta)
            if ref is None:reason="pale-source-needs-independent-reference";continue
        if ref is None and kind=="possibly-translucent":
            reason="translucent-source-needs-second-model";continue
        ok,reason=qc(rgb,a,meta,ref)
        if not ok:continue
        # Preserve detached artwork behavior only when independently identified.
        # Check the final mask against the source before cropping.
        guard_source=src.copy()
        if removed:guard_source[removed_mask,:3]=np.asarray(meta["background"],dtype=np.uint8)
        ok,reason=source_guard(guard_source,a)
        if not ok:continue
        sensitive=meta["clutter"] or kind in ("pale-or-white","possibly-translucent") or meta["pale"]>.32
        result=decontaminate(rgb,a,meta["background"],sensitive=sensitive)
        if not sensitive and halo_score(result,a,meta["background"])>.45:
            reason="possible-background-halo";continue
        return crop(result,a),name+("-ocr" if removed else "")+("-lama-aided" if used_lama else "")
    raise ValueError(reason)

def authorized(request):
    if os.environ.get("JHB_PUBLIC_HOST")!="1":return True
    token=request.headers.get("authorization","");key=request.headers.get("x-supabase-key","")
    if not token.startswith("Bearer ") or len(token)>8192 or not key or len(key)>2048:return False
    base="https://zeofwszebbvfiemrafjp.supabase.co";headers={"Authorization":token,"apikey":key}
    try:
        with urllib.request.urlopen(urllib.request.Request(base+"/auth/v1/user",headers=headers),timeout=4) as f:u=json.load(f)
        uid=str(u.get("id",""))
        if len(uid)!=36:return False
        url=base+"/rest/v1/profiles?select=role,active&user_id=eq."+urllib.parse.quote(uid,safe="")
        with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=4) as f:rows=json.load(f)
        return any(x.get("active") is True and x.get("role") in ("owner","staff") for x in rows)
    except Exception:return False

@app.post("/v1/product-photo")
async def product_photo(request:Request):
    from starlette.concurrency import run_in_threadpool
    if not await run_in_threadpool(authorized,request):raise HTTPException(401,"Active store membership required")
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

@app.get("/")
@app.get("/health")
def health():
    report=ROOT/"benchmark.json";lama=ROOT/"lama.json"
    return {"status":"ok" if (ROOT/"manifest.json").is_file() else "not-ready","provider":"CPUExecutionProvider","model_manifest":(ROOT/"manifest.json").is_file(),"optional_adapters":adapter_health(ROOT),"benchmark":json.loads(report.read_text()) if report.is_file() else None,"ocr_enabled":os.environ.get("JHB_OCR","1")=="1","lama":json.loads(lama.read_text()) if lama.is_file() else None}
