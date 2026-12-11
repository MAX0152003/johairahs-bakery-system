"""Minimal Vercel worker: conservative U2-Netp candidate generation.
Complex, translucent, pale or uncertain subjects are returned to the browser.
Never modifies catalog data or reconstructs product artwork.
"""
import os, io, hashlib, json, threading, urllib.request, urllib.parse
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps, ImageFilter
import onnxruntime as ort
from vision_guard import source_guard, alpha_crop_bounds
Image.MAX_IMAGE_PIXELS = 20_000_000
ROOT = Path(os.environ["JHB_MODEL_DIR"])
gate = threading.BoundedSemaphore(1)
sessions = {}

def authorized(request):
    token=request.headers.get("authorization","")
    key=request.headers.get("x-supabase-key","")
    if not token.startswith("Bearer ") or len(token)>8192 or not key or len(key)>2048:return False
    base="https://zeofwszebbvfiemrafjp.supabase.co"
    headers={"Authorization":token,"apikey":key}
    try:
        with urllib.request.urlopen(urllib.request.Request(base+"/auth/v1/user",headers=headers),timeout=4) as f:u=json.load(f)
        uid=str(u.get("id",""))
        if len(uid)!=36:return False
        url=base+"/rest/v1/profiles?select=role,active&user_id=eq."+urllib.parse.quote(uid,safe="")
        with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=4) as f:rows=json.load(f)
        return any(x.get("active") is True and x.get("role") in ("owner","staff") for x in rows)
    except Exception:return False

def decode(raw):
    with Image.open(io.BytesIO(raw)) as im:
        if im.format not in ("JPEG","PNG","WEBP") or im.width*im.height>20_000_000 or min(im.size)<16:
            raise ValueError("Invalid image")
        im=ImageOps.exif_transpose(im).convert("RGBA")
        im.thumbnail((960,960),Image.Resampling.LANCZOS)
        return np.array(im)

def predict(rgb):
    if "u2netp" not in sessions:
        spec=json.loads((ROOT/"manifest.json").read_text())["u2netp"]
        path=ROOT/spec["file"]
        if hashlib.sha256(path.read_bytes()).hexdigest()!=spec["sha256"]:raise ValueError("Model checksum")
        opt=ort.SessionOptions()
        opt.intra_op_num_threads=1;opt.inter_op_num_threads=1
        opt.enable_cpu_mem_arena=False;opt.enable_mem_pattern=False
        sessions["u2netp"]=ort.InferenceSession(str(path),opt,providers=["CPUExecutionProvider"])
    s=sessions["u2netp"]
    x=np.asarray(Image.fromarray(rgb).resize((320,320),Image.Resampling.BILINEAR),dtype=np.float32)
    x=(x/max(1,float(x.max()))-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
    a=np.asarray(s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0]).squeeze()
    if a.ndim!=2 or not np.isfinite(a).all() or np.ptp(a)<1e-4:raise ValueError("Invalid mask")
    a=(a-a.min())/np.ptp(a)
    return np.asarray(Image.fromarray(a.astype(np.float32)).resize((rgb.shape[1],rgb.shape[0]),Image.Resampling.BILINEAR)).clip(0,1)

def process(raw):
    src=decode(raw);rgb=src[:,:,:3]
    if np.any(src[:,:,3]<240):raise ValueError("Existing transparency retained")
    edges=np.concatenate([rgb[0],rgb[-1],rgb[:,0],rgb[:,-1]])
    bg=np.median(edges,axis=0)
    edge_delta=np.max(np.abs(edges.astype(np.float32)-bg),axis=1)
    if np.quantile(edge_delta,.90)>22:raise ValueError("Complex background")
    a=predict(rgb)
    hard=a>.90;visible=a>.04
    if visible.mean()<.025 or visible.mean()>.90 or hard.mean()<.015:raise ValueError("Invalid coverage")
    if np.mean(np.concatenate([a[0],a[-1],a[:,0],a[:,-1]])>.25)>.03:raise ValueError("Frame intersection")
    luma=rgb.astype(np.float32).mean(axis=2)
    if np.mean(((luma>220)&(np.ptp(rgb,axis=2)<20))[hard])>.25:raise ValueError("Pale product needs independent model")
    if np.mean((a>.12)&(a<.88))>.12:raise ValueError("Uncertain transparency")
    # Independent source foreground: eroded color-distance evidence must be retained.
    delta=np.max(np.abs(rgb.astype(np.float32)-bg),axis=2)
    strong=Image.fromarray((delta>45).astype(np.uint8)*255).filter(ImageFilter.MinFilter(3))
    core=np.asarray(strong)>0
    if core.sum()<50 or np.mean(a[core]<.65)>.015:raise ValueError("Missing source detail or detached artwork")
    # Reject any visible mask at pixels with background-like color near the source frame.
    frame=np.zeros(a.shape,bool);margin=max(2,int(min(a.shape)*.025))
    frame[:margin]=True;frame[-margin:]=True;frame[:,:margin]=True;frame[:,-margin:]=True
    if np.any((a>.5)&(delta<12)&frame):raise ValueError("Residual background")
    ok,reason=source_guard(src,a)
    if not ok:raise ValueError(reason)
    left,top,right,bottom,pad=alpha_crop_bounds(a)
    rgba=np.dstack([rgb,np.rint(a*255).astype(np.uint8)])
    cut=rgba[top:bottom,left:right].copy()
    cut[cut[:,:,3]==0,:3]=0
    canvas=Image.new("RGBA",(right-left+2*pad,bottom-top+2*pad))
    canvas.paste(Image.fromarray(cut),(pad,pad))
    out=io.BytesIO();canvas.save(out,format="PNG",compress_level=5)
    return out.getvalue(),"u2netp-conservative"
