"""V594: bounded ONNX OCR and LaMa candidate engine. No writes to catalog.
Only a clearly detached, OCR-confirmed retailer banner may be removed.
All published RGB pixels come from the original photograph.
"""
import io, os, hashlib, json, re, time, tempfile, resource, urllib.request
from pathlib import Path
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import onnxruntime as ort
import vercel_light as base
from vision_guard import source_guard, alpha_crop_bounds

ROOT=base.ROOT
MODELS={
 "u2netp":("https://huggingface.co/tomjackson2023/rembg/resolve/cd3a3d6767a7859efea31ef0f2f373582cf06d82/u2netp.onnx","309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8",6_000_000),
 "ocr":("https://www.modelscope.cn/models/RapidAI/RapidOCR/resolve/v3.9.2/onnx/PP-OCRv4/rec/en_PP-OCRv4_rec_mobile.onnx","e8770c967605983d1570cdf5352041dfb68fa0c21664f49f47b155abd3e0e318",25_000_000),
 "lama":("https://huggingface.co/g-ronimo/lama/resolve/8e20140b3ec5696f14ac3fac3b34b179ae4e1a15/lama_512_int8.onnx","cab19978adc306622fe37ef60d4a52103b99c98141d499c2a2366a7ed1255dbe",62_074_990)
}
def digest(p):
    with p.open("rb") as f:return hashlib.file_digest(f,"sha256").hexdigest()

def model(name):
    url,sha,limit=MODELS[name]
    ROOT.mkdir(parents=True,exist_ok=True);p=ROOT/(name+".onnx")
    if p.is_file() and digest(p)==sha:return p
    start=time.monotonic()
    with tempfile.NamedTemporaryFile(dir=ROOT,delete=False) as f:
        tmp=Path(f.name)
        try:
            with urllib.request.urlopen(url,timeout=10) as r:
                size=0
                while True:
                    chunk=r.read(262144)
                    if not chunk:break
                    size+=len(chunk)
                    if size>limit or time.monotonic()-start>18:raise ValueError("Model download limit")
                    f.write(chunk)
            f.flush()
            if digest(tmp)!=sha:raise ValueError("Model checksum mismatch")
            tmp.replace(p)
        finally:tmp.unlink(missing_ok=True)
    return p

def segment(rgb):
    p=model("u2netp")
    (ROOT/"manifest.json").write_text(json.dumps({"u2netp":{"file":p.name,"sha256":MODELS["u2netp"][1],"license":"Apache-2.0","size":320,"output":"minmax"}}))
    return base.predict(rgb)

def session(name):
    opt=ort.SessionOptions();opt.intra_op_num_threads=1;opt.inter_op_num_threads=1
    opt.enable_cpu_mem_arena=False;opt.enable_mem_pattern=False
    return ort.InferenceSession(str(model(name)),opt,providers=["CPUExecutionProvider"])

def recognize(rgb,s=None):
    s=s or session("ocr")
    inp=s.get_inputs()[0];shape=inp.shape
    h=shape[2] if isinstance(shape[2],int) else 48
    w=shape[3] if isinstance(shape[3],int) else 320
    if not 16<=h<=64 or not 32<=w<=640:raise ValueError("Unsupported OCR shape")
    width=min(w,max(1,round(rgb.shape[1]*h/rgb.shape[0])))
    img=np.asarray(Image.fromarray(rgb).resize((width,h),Image.Resampling.BILINEAR),np.float32)
    x=np.zeros((1,3,h,w),np.float32);x[0,:,:,:width]=(img[:,:,::-1]/127.5-1).transpose(2,0,1)
    y=np.asarray(s.run(None,{inp.name:x})[0])
    if y.ndim!=3 or y.shape[0]!=1 or not np.isfinite(y).all():raise ValueError("Invalid OCR output")
    chars=s.get_modelmeta().custom_metadata_map.get("character","").splitlines()
    if not chars:raise ValueError("Missing model dictionary")
    if len(chars)+2==y.shape[-1]:chars.append(" ")
    if len(chars)+1!=y.shape[-1]:raise ValueError("OCR dictionary mismatch")
    p=y[0]
    if p.min()<0 or p.max()>1.001 or not np.allclose(p.sum(axis=1),1,atol=.04):
        p=np.exp(p-p.max(axis=1,keepdims=True));p/=p.sum(axis=1,keepdims=True)
    ids=p.argmax(axis=1);text=[];conf=[];prev=-1
    for i,k in enumerate(ids):
        if k and k!=prev:text.append(chars[k-1]);conf.append(float(p[i,k]))
        prev=k
    return "".join(text),float(np.mean(conf)) if conf else 0.

def components(mask):
    # Bounded 320px geometry analysis; 8-connected foreground.
    h,w=mask.shape;seen=np.zeros((h,w),bool);result=[]
    for y,x in zip(*np.where(mask)):
        if seen[y,x]:continue
        q=deque([(int(y),int(x))]);seen[y,x]=True;pts=[]
        while q:
            yy,xx=q.popleft();pts.append((yy,xx))
            for dy,dx in ((-1,-1),(-1,0),(-1,1),(0,-1),(0,1),(1,-1),(1,0),(1,1)):
                j,k=yy+dy,xx+dx
                if 0<=j<h and 0<=k<w and mask[j,k] and not seen[j,k]:
                    seen[j,k]=True;q.append((j,k))
        if len(pts)>=5:
            a=np.array(pts);t,l=a.min(axis=0);b,r=a.max(axis=0)+1
            result.append((len(pts),int(l),int(t),int(r),int(b)))
    return sorted(result,reverse=True)

def detached_banner(rgb,a,reader=recognize):
    h,w=a.shape;scale=min(1,320/max(h,w));sw,sh=max(1,round(w*scale)),max(1,round(h*scale))
    small=np.asarray(Image.fromarray(a.astype(np.float32)).resize((sw,sh),Image.Resampling.BILINEAR))
    cc=components(small>.40)
    if len(cc)<2:return None
    area,l,t,r,b=cc[0]
    if area<.08*sw*sh or sum(c[0] for c in cc[1:])>.15*area:return None
    # Require a single horizontally detached banner, not arbitrary multipack objects.
    others=[c for c in cc[1:] if c[0]>=max(10,area*.006)]
    if len(others)!=1:return None
    size,x0,y0,x1,y1=others[0]
    gap=max(4,round(min(sw,sh)*.035))
    if not (y1+gap<t or y0>b+gap) or size>area*.10 or x1-x0<1.8*(y1-y0):return None
    if x0<2 or y0<2 or x1>sw-2 or y1>sh-2:return None
    X0=max(0,int(x0*w/sw)-2);X1=min(w,int(np.ceil(x1*w/sw))+2)
    Y0=max(0,int(y0*h/sh)-2);Y1=min(h,int(np.ceil(y1*h/sh))+2)
    text,score=reader(rgb[Y0:Y1,X0:X1])
    # No generic "sale"/"promo" alone: retailer watermark or explicit currency + price.
    if score<.93 or not re.search(r"\b(?:sukigrocer|retailer|www\.[a-z0-9]+|shop now)\b|(?:PHP|₱)\s*\d{1,4}(?:\.\d{2})?",text,re.I):return None
    mask=np.zeros((h,w),bool);mask[Y0:Y1,X0:X1]=True
    if mask.mean()>.04:return None
    return mask

def memory_ok():
    # Treat unknown memory budgets as unsafe on public hosts.
    try:
        for limit,used in (("/sys/fs/cgroup/memory.max","/sys/fs/cgroup/memory.current"),("/sys/fs/cgroup/memory/memory.limit_in_bytes","/sys/fs/cgroup/memory/memory.usage_in_bytes")):
            if Path(limit).is_file() and Path(used).is_file():
                n=Path(limit).read_text().strip()
                if n!="max":return int(n)-int(Path(used).read_text())>=1250*1024*1024
    except (ValueError,OSError):pass
    return False

def reconstruct(rgb,mask,*,benchmark=False):
    if not benchmark and os.environ.get("JHB_ENABLE_LAMA")!="1":raise ValueError("LaMa is disabled for this route")
    if not benchmark and not memory_ok():raise ValueError("Insufficient measured LaMa headroom")
    if mask.mean()>.04 or not mask.any():raise ValueError("Unsafe mask")
    s=session("lama")
    im=np.asarray(Image.fromarray(rgb).resize((512,512),Image.Resampling.BILINEAR),np.float32)/255
    m=np.asarray(Image.fromarray(mask.astype(np.uint8)*255).resize((512,512),Image.Resampling.NEAREST))>0
    im*=1-m[:,:,None]
    x=np.concatenate([im.transpose(2,0,1),m[None].astype(np.float32)],axis=0)[None].astype(np.float32)
    y=np.asarray(s.run(None,{s.get_inputs()[0].name:x})[0])
    if y.shape!=(1,3,512,512) or not np.isfinite(y).all():raise ValueError("Invalid LaMa output")
    restored=np.asarray(Image.fromarray(np.clip(y[0].transpose(1,2,0)*255,0,255).astype(np.uint8)).resize((rgb.shape[1],rgb.shape[0]),Image.Resampling.BILINEAR))
    out=rgb.copy();out[mask]=restored[mask]
    if not np.array_equal(out[~mask],rgb[~mask]):raise ValueError("Unprotected source pixels")
    return out

def process(raw):
    src=base.decode(raw);rgb=src[:,:,:3]
    if np.any(src[:,:,3]<240):raise ValueError("Retain transparent original")
    # Use only plain studio backgrounds for detached-artwork repair.
    edge=np.concatenate([rgb[0],rgb[-1],rgb[:,0],rgb[:,-1]]);bg=np.median(edge,axis=0)
    if np.quantile(np.max(np.abs(edge.astype(np.float32)-bg),axis=1),.9)>22:raise ValueError("Complex source")
    a=segment(rgb);mask=detached_banner(rgb,a)
    if mask is None:raise ValueError("No verified detached label")
    core=(a>.90)&~mask
    if core.sum()<100:raise ValueError("No stable subject")
    # Inpaint only an analysis copy. Never publish generated RGB.
    # OCR-confirmed removal can still be evaluated when LaMa is unavailable.
    # Reconstructed pixels never enter the returned candidate.
    used_lama=False
    retry=a.copy()
    if os.environ.get("JHB_ENABLE_LAMA")=="1" and memory_ok():
        try:
            restored=reconstruct(rgb,mask);retry=segment(restored);used_lama=True
        except Exception:retry=a.copy()
    retry[mask]=0
    if np.mean(retry[core]<.65)>.015:raise ValueError("Product detail changed")
    # Do not accept expansion outside initial segmentation.
    if np.mean((retry>.5)&(a<.15))>.002:raise ValueError("Unexpected mask expansion")
    alpha=np.minimum(a,retry);alpha[mask]=0
    delta=np.max(np.abs(rgb.astype(np.float32)-bg),axis=2)
    strong=np.asarray(Image.fromarray((delta>45).astype(np.uint8)*255).filter(ImageFilter.MinFilter(3)))>0
    strong&=~mask
    if strong.sum()<50 or np.mean(alpha[strong]<.65)>.015:raise ValueError("Missing source details")
    if np.mean(((rgb.mean(axis=2)>220)&(np.ptp(rgb,axis=2)<20))[core])>.25:raise ValueError("Pale product needs independent model")
    visible=alpha>.04
    if visible.mean()<.025 or visible.mean()>.90:raise ValueError("Invalid coverage")
    guard_source=src.copy();guard_source[mask,:3]=np.asarray(bg,dtype=np.uint8)
    ok,reason=source_guard(guard_source,alpha)
    if not ok:raise ValueError(reason)
    l,t,r,b,pad=alpha_crop_bounds(alpha)
    rgba=np.dstack([rgb,np.rint(alpha*255).astype(np.uint8)]);cut=rgba[t:b,l:r].copy();cut[cut[:,:,3]==0,:3]=0
    canvas=Image.new("RGBA",(r-l+2*pad,b-t+2*pad));canvas.paste(Image.fromarray(cut),(pad,pad))
    out=io.BytesIO();canvas.save(out,format="PNG",compress_level=5)
    return out.getvalue(),("ppocr-lama-u2netp-checked" if used_lama else "ppocr-u2netp-checked")

def selftest(name):
    start=time.monotonic()
    if name=="ocr":
        im=Image.new("RGB",(240,48),"white");d=ImageDraw.Draw(im);d.text((12,12),"PHP 25.00",fill="black",font=ImageFontForTest())
        value,conf=recognize(np.asarray(im))
        passed=bool(re.search(r"25[.,]?00",value)) and conf>.70
        result={"recognized":value,"confidence":round(conf,3),"passed":passed}
    elif name=="lama":
        rgb=np.full((512,512,3),[220,210,200],np.uint8);mask=np.zeros((512,512),bool);mask[185:225,205:265]=True;rgb[mask]=0
        # Actual resource limits still apply for the synthetic preview test.
        if not memory_ok():raise ValueError("Insufficient measured LaMa headroom")
        out=reconstruct(rgb,mask);result={"passed":bool(np.array_equal(out[~mask],rgb[~mask]) and np.any(out[mask]!=rgb[mask])),"outside_mask_unchanged":bool(np.array_equal(out[~mask],rgb[~mask]))}
    elif name=="geometry":
        rgb=np.full((320,320,3),255,np.uint8);a=np.zeros((320,320),np.float32);a[100:275,75:245]=1;a[45:60,100:200]=1
        m=detached_banner(rgb,a,lambda _:("PHP 25.00",.99))
        blocked=detached_banner(rgb,a,lambda _:("Rebisco",.99)) is None
        result={"passed":bool(m is not None and not m[100:275,75:245].any() and blocked),"nonretailer_text_blocked":blocked}
    elif name=="segment":
        rgb=np.full((320,320,3),255,np.uint8);rgb[75:245,100:220]=[60,120,160];a=segment(rgb)
        result={"passed":bool(a.shape==(320,320) and np.isfinite(a).all() and np.ptp(a)>.5),"shape":list(a.shape)}
    else:raise ValueError("Unknown test")
    result["elapsed_ms"]=round((time.monotonic()-start)*1000);result["peak_rss_mib"]=round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1024,2)
    return result

def ImageFontForTest():
    from PIL import ImageFont
    return ImageFont.load_default(size=27)
