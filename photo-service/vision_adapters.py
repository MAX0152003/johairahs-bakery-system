"""Optional local-only upstream adapters. Disabled unless explicitly configured.
No request-supplied model path, remote inference API, runtime model downloads or publication.
"""
import os, json, hashlib, re, sys, subprocess, tempfile
from pathlib import Path
from importlib.util import find_spec
import numpy as np
from PIL import Image

ALLOWED={"rembg":("rembg",),"inspyrenet":("transparent_background",),"grounded-sam2":("groundingdino","sam2")}
FILE_KEYS={"rembg":("checkpoint",),"inspyrenet":("checkpoint",),"grounded-sam2":("detector_config","detector_checkpoint","sam_checkpoint")}
def manifest(root):
    p=root/"vision-adapters.json"
    if not p.is_file():return {}
    data=json.loads(p.read_text())
    if not isinstance(data,dict):raise ValueError("invalid adapter manifest")
    return data

def audited_file(root,entry):
    if not isinstance(entry,dict) or entry.get("license") not in ("MIT","Apache-2.0"):raise ValueError("model license not approved")
    sha=entry.get("sha256","")
    if not isinstance(sha,str) or not re.fullmatch("[a-f0-9]{64}",sha):raise ValueError("missing digest")
    p=(root/entry["file"]).resolve()
    if not p.is_relative_to(root.resolve()) or not p.is_file():raise ValueError("model not installed")
    with p.open("rb") as f:
        if hashlib.file_digest(f,"sha256").hexdigest()!=sha:raise ValueError("model checksum mismatch")
    return p

def enabled(root):
    if os.environ.get("JHB_ENABLE_VISION_ADAPTERS")!="1":return {}
    specs=manifest(root)
    return {name:specs[name] for name in ALLOWED if name in specs and isinstance(specs[name],dict)}

def health(root):
    try:specs=enabled(root)
    except (ValueError,OSError):specs={}
    return {name:{"configured":name in specs,"package_available":all(find_spec(p) is not None for p in pkgs),"inference_verified":False} for name,pkgs in ALLOWED.items()}

def optional_masks(rgb,root):
    try:specs=enabled(root)
    except (ValueError,OSError):return {}
    if not specs:return {}
    out={}
    with tempfile.TemporaryDirectory(prefix="jhb-vision-") as tmp:
        src=Path(tmp)/"source.png";Image.fromarray(rgb).save(src)
        for name in specs:
            dest=Path(tmp)/(name+".png")
            env=dict(os.environ,HF_HUB_OFFLINE="1",TRANSFORMERS_OFFLINE="1",HF_DATASETS_OFFLINE="1",OMP_NUM_THREADS="1",MKL_NUM_THREADS="1")
            try:
                subprocess.run([sys.executable,str(Path(__file__).resolve()),name,str(root),str(src),str(dest)],env=env,timeout=65,check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
                with Image.open(dest) as im:
                    if im.size!=(rgb.shape[1],rgb.shape[0]):continue
                    a=np.asarray(im.convert("L"),dtype=np.float32)/255
                if np.isfinite(a).all():out[name]=a
            except (OSError,ValueError,subprocess.SubprocessError):continue
    return out

def infer(name,root,source):
    if name not in enabled(root):raise ValueError("adapter disabled")
    spec=enabled(root)[name]
    files={k:audited_file(root,spec[k]) for k in FILE_KEYS[name]}
    if name=="rembg":
        from rembg import new_session,remove
        import onnxruntime as ort
        opt=ort.SessionOptions();opt.intra_op_num_threads=1;opt.inter_op_num_threads=1
        os.environ["U2NET_HOME"]=str(root);os.environ["REMBG_HOME"]=str(root)
        session=new_session("u2net_custom",model_path=str(files["checkpoint"]),providers=["CPUExecutionProvider"],sess_opts=opt)
        return remove(source,session=session,only_mask=True,post_process_mask=False).convert("L")
    if name=="inspyrenet":
        from transparent_background import Remover
        return Remover(mode="fast",device="cpu",ckpt=str(files["checkpoint"]),resize="static").process(source,type="map").convert("L")
    # GroundingDINO detects an object; SAM2 supplies a silhouette candidate.
    # Fixed generic prompt and a single unambiguous box; never infer SKU or price.
    import torch
    from groundingdino.util.inference import load_model,predict
    import groundingdino.datasets.transforms as T
    from sam2.build_sam import build_sam2
    from sam2.sam2_image_predictor import SAM2ImagePredictor
    torch.set_num_threads(1)
    model=load_model(str(files["detector_config"]),str(files["detector_checkpoint"]),device="cpu")
    transform=T.Compose([T.RandomResize([640],max_size=800),T.ToTensor(),T.Normalize([.485,.456,.406],[.229,.224,.225])])
    image,_=transform(source,None)
    with torch.inference_mode():
        boxes,scores,_=predict(model=model,image=image,caption="packaged retail product. bottle. box. packet.",box_threshold=.40,text_threshold=.30,device="cpu")
        if len(boxes)!=1 or float(scores[0])<.50:raise ValueError("ambiguous product box")
        cx,cy,w,h=boxes[0].detach().cpu().numpy()
        W,H=source.size
        box=np.array([(cx-w/2)*W,(cy-h/2)*H,(cx+w/2)*W,(cy+h/2)*H],dtype=np.float32)
        if not np.isfinite(box).all() or box[0]<1 or box[1]<1 or box[2]>=W-1 or box[3]>=H-1 or w*h<.025:raise ValueError("unsafe product box")
        del model
        config=spec.get("sam_config")
        if config not in ("configs/sam2.1/sam2.1_hiera_t.yaml","configs/sam2.1/sam2.1_hiera_s.yaml"):raise ValueError("unapproved SAM config")
        predictor=SAM2ImagePredictor(build_sam2(config,str(files["sam_checkpoint"]),device="cpu"))
        predictor.set_image(np.asarray(source))
        masks,quality,_=predictor.predict(box=box,multimask_output=False)
        if len(masks)!=1 or not np.isfinite(quality).all() or float(quality[0])<.85:raise ValueError("uncertain segmentation")
    return Image.fromarray(masks[0].astype(np.uint8)*255)

if __name__=="__main__":
    name,root,source,dest=sys.argv[1:]
    with Image.open(source) as im:
        rgb=im.convert("RGB")
    result=infer(name,Path(root).resolve(),rgb)
    if result.size!=rgb.size:raise ValueError("invalid mask dimensions")
    result.save(dest,format="PNG")
