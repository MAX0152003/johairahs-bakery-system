import io,json,os,hashlib,requests,re
os.environ["OMP_NUM_THREADS"]="2"
os.environ["OPENBLAS_NUM_THREADS"]="2"
import numpy as np,cv2
from PIL import Image,ImageOps,ImageDraw
from scipy import ndimage as ndi
from rembg import remove,new_session
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlparse,urljoin
from html.parser import HTMLParser
out=Path("catalog-fourth-pass");out.mkdir(exist_ok=True)
rows=json.loads(Path("tools/catalog-fourth-pass.json").read_text())
session=new_session("u2netp",providers=["CPUExecutionProvider"])
class Meta(HTMLParser):
 def __init__(self):super().__init__();self.images=[]
 def handle_starttag(self,t,attrs):
  if t=="meta":
   a=dict(attrs)
   if a.get("property",a.get("name","")) in ("og:image","og:image:secure_url","twitter:image") and a.get("content"):self.images.append(a["content"])
def get(url,limit):
 if urlparse(url).scheme!="https" or not urlparse(url).hostname:raise ValueError("invalid URL")
 with requests.get(url,timeout=(7,16),allow_redirects=False,stream=True,headers={"User-Agent":"Mozilla/5.0"}) as r:
  if r.status_code!=200:raise ValueError("HTTP "+str(r.status_code))
  b=bytearray()
  for c in r.iter_content(65536):
   b.extend(c)
   if len(b)>limit:raise ValueError("too large")
  return bytes(b)
def load(row):
 url=row.get("actualSource") or row["source"]
 alt=row.get("alternate")
 evidence=""
 try:
  if alt:
   try:
    parser=Meta();parser.feed(get(alt,3000000).decode("utf-8",errors="replace"))
    for p in parser.images:
     u=urljoin(alt,p);h=urlparse(u).hostname or ""
     if h not in (urlparse(alt).hostname,"cdn.shopify.com","media.staluciagrocers.com","images.fooddrinkssuppliers.com") and h not in ("cdn.store-assets.com","images.store-assets.com") and not h.endswith(".shopify.com"):continue
     try:
      data=get(u,5000000);Image.open(io.BytesIO(data)).verify();url=u;evidence=alt;break
     except Exception:continue
    else:raise ValueError("no alternate image")
   except Exception:data=get(url,5000000)
  else:data=get(url,5000000)
  im=ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGBA")
  row=dict(row,actualSource=url,sourceEvidence=evidence or row.get("sourceEvidence",""),originalWidth=im.width,originalHeight=im.height,originalSha256=hashlib.sha256(data).hexdigest())
  im.thumbnail((1100,1100),Image.Resampling.LANCZOS)
  return row,im
 except Exception as e:return dict(row,error=str(e)[:120]),None
def largest(mask):
 labels,n=ndi.label(mask)
 if not n:return mask
 sizes=np.bincount(labels.ravel());sizes[0]=0
 return labels==sizes.argmax()
def candidate(im,mode):
 p=np.array(im);h,w=p.shape[:2];rgb=p[:,:,:3];orig=p[:,:,3]
 if min(h,w)<35:return None
 if (orig<8).mean()>.025 and (orig>240).mean()>.08:
  a=orig.copy()
 else:
  ai=np.array(remove(im.convert("RGB"),session=session,only_mask=True))
  edge=np.concatenate([rgb[:2].reshape(-1,3),rgb[-2:].reshape(-1,3),rgb[:,:2].reshape(-1,3),rgb[:,-2:].reshape(-1,3)])
  bg=np.median(edge,axis=0);delta=np.max(np.abs(rgb.astype(np.int16)-bg),axis=2)
  plain=(np.max(np.abs(edge.astype(np.float32)-bg),axis=1)<35).mean()>.75
  mask=largest(ai>100)
  if mode=="edge" and plain and bg.min()>190:
   # Independent border-connected background segmentation. Preserve printed white areas inside packaging.
   allowed=(delta<28)
   exterior=np.zeros((h,w),bool);exterior[0,:]=allowed[0,:];exterior[-1,:]=allowed[-1,:];exterior[:,0]=allowed[:,0];exterior[:,-1]=allowed[:,-1]
   outer=ndi.binary_propagation(exterior,mask=allowed)
   mask=largest(~outer)
   mask=ndi.binary_fill_holes(ndi.binary_closing(mask,iterations=1))
  elif mode=="shape":
   # Reconstruct the package silhouette from the original photograph, not from an altered preview.
   mask=ndi.binary_fill_holes(ndi.binary_closing(mask,iterations=max(1,round(min(w,h)*.012))))
   # Preserve concave edges but recover holes and missing printed artwork in rectangular packaging.
   yy,xx=np.where(mask)
   if len(xx)>100:
    hull=cv2.convexHull(np.stack([xx,yy],axis=1).astype(np.int32));hm=np.zeros((h,w),np.uint8);cv2.fillConvexPoly(hm,hull,1)
    if hm.sum()<=mask.sum()*1.38:mask=hm.astype(bool)
  else:
   # Full-bleed images of packaging often have no exterior background in the original.
   # Keep original pixels; no synthetic missing label reconstruction.
   if not plain and (ai>100).mean()>.25:mask=np.ones((h,w),bool)
   else:mask=largest(ai>80);mask=ndi.binary_fill_holes(mask)
  if mask.sum()<h*w*.035:return None
  # Soft edge limited to 1px, with opaque interior; don't erase internal white printing.
  a=np.asarray(Image.fromarray((mask*255).astype(np.uint8)).filter(__import__("PIL.ImageFilter",fromlist=["GaussianBlur"]).GaussianBlur(.45))).copy()
  a[a<12]=0;a[a>242]=255
 # Remove only thin, light, exterior-connected halos; preserve printed white artwork.
 boundary=(a>100)&~ndi.binary_erosion(a>100,iterations=2)
 bright=(rgb.min(axis=2)>225)&((rgb.max(axis=2).astype(int)-rgb.min(axis=2))<24)
 a[boundary&bright]=0
 p[:,:,3]=a
 im=Image.fromarray(p,"RGBA");box=im.getchannel("A").getbbox()
 if not box:return None
 im=im.crop(box);s=960/max(im.size);im=im.resize((max(1,round(im.width*s)),max(1,round(im.height*s))),Image.Resampling.LANCZOS)
 c=Image.new("RGBA",(im.width+32,im.height+32));c.alpha_composite(im,(16,16))
 return c
results=[]
for start in range(0,len(rows),10):
 sheet=Image.new("RGB",(1440,1250),"#e3e8e4");d=ImageDraw.Draw(sheet)
 with ThreadPoolExecutor(max_workers=8) as pool: loaded=list(pool.map(load,rows[start:start+10]))
 for i,(r,im) in enumerate(loaded):
  x=(i%2)*720;y=(i//2)*250
  d.text((x+7,y+5),str(r["number"])+" "+r["name"][:70]+" "+str(r.get("packSize","")),fill="#14251d")
  candidates=[]
  for j,mode in enumerate(["edge","shape","full"]):
   if im is None:continue
   try:
    c=candidate(im,mode)
    if c is None:continue
    f=io.BytesIO();c.save(f,"WEBP",quality=95,method=4);blob=f.getvalue();name=r["id"]+"-"+mode+".webp";(out/name).write_bytes(blob)
    candidates.append(dict(mode=mode,path=name,sha256=hashlib.sha256(blob).hexdigest(),width=c.width,height=c.height,bytes=len(blob)))
   except Exception as e:print(r["number"],mode,str(e)[:120],flush=True);continue
  r["candidates"]=candidates;results.append(r)
  ims=[im]+[Image.open(out/z["path"]).convert("RGBA") if z else None for z in [next((k for k in candidates if k["mode"]==mode),None) for mode in ["edge","shape","full"]]]
  for j,(obj,label) in enumerate(zip(ims,["original","edge","shape","full"])):
   bx=x+8+j*178;by=y+28;d.rectangle((bx,by,bx+169,by+200),fill="#f4f4f4" if j==0 else "#14251d");d.text((bx+3,by+201),label,fill="#14251d")
   if obj is None:continue
   obj=obj.copy();obj.thumbnail((162,192),Image.Resampling.LANCZOS);sheet.paste(obj,(bx+(169-obj.width)//2,by+(200-obj.height)//2),obj if obj.mode=="RGBA" else None)
 sheet.save(out/("review-%02d.jpg"%(start//10+1)),quality=90)
 (out/"manifest.json").write_text(json.dumps(results,indent=2))
 print("BATCH",start//10+1,"candidates",sum(len(r["candidates"]) for r in results),flush=True)
