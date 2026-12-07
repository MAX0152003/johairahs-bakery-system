import io,json,os,hashlib,requests
os.environ["OMP_NUM_THREADS"]="2"
os.environ["OPENBLAS_NUM_THREADS"]="2"
import numpy as np
from PIL import Image,ImageOps,ImageDraw
from scipy import ndimage as ndi
from rembg import remove,new_session
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
out=Path("catalog-second-pass");out.mkdir(exist_ok=True)
rows=json.loads(Path("tools/catalog-photo-source-batch.json").read_text())
prior={r["id"]:r for r in json.loads(Path("catalog-repaired-assets/manifest.json").read_text())}
# Product evidence for two manually located exact-pack replacement sources.
alternates={
"d5b3fbc6-5879-4e74-b0ae-16f5667cf3fa":{"url":"https://admin.merrymartwholesale.com/storage/upload/assets/JhdwKqncUMadj45UEohQeZAo2UnhH0zrNvZZB5fZ.jpg","evidence":"https://www.merrymartwholesale.com/products/lampein-baby-comfort-medium-15s-1-case-includes-12-pcs-15s"},
"4df68812-bbf1-42d8-b10a-26aa1b977f4f":{"url":"https://www.parenteam.com.ph/sites/default/files/content_image/nestogen_classic_110g_new_formula.png","evidence":"https://www.parenteam.com.ph/products/nestogen/nestogen-classic"}
}
session=new_session("u2netp",providers=["CPUExecutionProvider"])
def sha(b):return hashlib.sha256(b).hexdigest()
def fetch(row):
 alt=alternates.get(row["id"],{})
 url=alt.get("url",row["image_url"])
 base={"id":row["id"],"name":row["name"],"packSize":row.get("pack_size"),"barcode":row.get("barcode"),"source":row["image_url"],"actualSource":url,"sourceEvidence":alt.get("evidence","")}
 try:
  with requests.get(url,timeout=(6,15),allow_redirects=False,stream=True,headers={"User-Agent":"Mozilla/5.0"}) as resp:
   resp.raise_for_status()
   if resp.status_code!=200:raise ValueError("HTTP "+str(resp.status_code))
   data=bytearray()
   for c in resp.iter_content(65536):
    data.extend(c)
    if len(data)>5000000:raise ValueError("source too large")
  Image.MAX_IMAGE_PIXELS=20000000
  im=ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGBA")
  base.update(originalWidth=im.width,originalHeight=im.height,originalSha256=sha(data))
  im.thumbnail((1000,1000),Image.Resampling.LANCZOS)
  return base,im
 except Exception as e:
  base.update(status="not-replaced",reason=str(e)[:180]);return base,None
def process(base,im):
 if im is None:return base,None
 try:
  p=np.array(im);h,w=p.shape[:2];rgb=p[:,:,:3]
  if min(h,w)<36:raise ValueError("source too small")
  olda=p[:,:,3]
  has_alpha=(olda<16).mean()>.04 and (olda>240).mean()>.05
  a=np.array(remove(im.convert("RGB"),session=session,only_mask=True),dtype=np.uint8)
  if a.shape!=(h,w):raise ValueError("mask dimensions")
  # A high-confidence silhouette, not a generated packaging photograph.
  fg=a>=160; seeds=a>=240; coverage=fg.mean()
  if coverage<.05 or coverage>.95 or seeds.sum()<fg.sum()*.55:raise ValueError("uncertain foreground")
  # Keep low-confidence pixels only around the high-confidence object.
  # Reject likely lost colored foreground in the inner source area.
  core=ndi.binary_erosion(fg,iterations=2)
  if core.sum()<100:raise ValueError("tiny silhouette")
  filled=ndi.binary_fill_holes(fg)
  gap=filled & ~fg
  if gap.sum()<=fg.sum()*.12:a[gap]=255
  # Preserve original alpha when it was truly transparent.
  if has_alpha:
   if ((olda>220)&(a<100)).sum()>(olda>220).sum()*.08:raise ValueError("model disagrees with source transparency")
   a=np.minimum(a,olda)
  # Bright background matting can leave visible white fringes on dark mode.
  # Remove only near-white pixels connected to the exterior within a narrow silhouette boundary.
  bright=(rgb.min(axis=2)>232)&((rgb.max(axis=2).astype(int)-rgb.min(axis=2))<22)
  outer=~ndi.binary_erosion(a>120,iterations=max(1,round(min(w,h)/180)))
  ext=ndi.binary_propagation(a<20,mask=(a<20)|(bright&outer))
  a[ext&bright&outer]=0
  a[a<14]=0;a[a>244]=255
  # Verify meaningful foreground, limited erosion, and clear alpha at perimeter.
  keep=a>100
  if (fg&~keep).sum()>fg.sum()*.08:raise ValueError("edge removal too aggressive")
  if keep.mean()<.045:raise ValueError("mask area too small")
  if ((a>100)&(olda<8)).sum()>0 and has_alpha:raise ValueError("source alpha changed")
  # Substantial foreground in corners is usually a failed cutout or an edge-clipped source.
  k=max(2,round(min(w,h)*.025))
  corners=np.concatenate([a[:k,:k].ravel(),a[:k,-k:].ravel(),a[-k:,:k].ravel(),a[-k:,-k:].ravel()])
  if (corners>120).mean()>.2:raise ValueError("uncertain corners")
  # Reject removal of colored high-confidence regions that were preserved in a first-pass cutout.
  if base["id"] in prior and prior[base["id"]].get("status")=="asset-created" and base["id"] not in alternates:
   # First pass does not prove the identity, but its opaque area is useful as a guard.
   prev=Image.open("catalog-repaired-assets/"+prior[base["id"]]["path"]).convert("RGBA")
   oldbox=prev.getchannel("A").getbbox();newbox=Image.fromarray(a).getbbox()
   if not oldbox or not newbox:raise ValueError("empty output")
   oldratio=(oldbox[2]-oldbox[0])/(oldbox[3]-oldbox[1]);newratio=(newbox[2]-newbox[0])/(newbox[3]-newbox[1])
   if abs(np.log(oldratio/newratio))>.25:raise ValueError("aspect differs from prior silhouette")
  # No interior label or product color rewriting.
  p[:,:,3]=a
  rgba=Image.fromarray(p,"RGBA")
  box=rgba.getchannel("A").getbbox()
  if not box:raise ValueError("no foreground")
  rgba=rgba.crop(box)
  scale=960/max(rgba.size)
  rgba=rgba.resize((max(1,round(rgba.width*scale)),max(1,round(rgba.height*scale))),Image.Resampling.LANCZOS)
  canvas=Image.new("RGBA",(rgba.width+32,rgba.height+32),(0,0,0,0));canvas.alpha_composite(rgba,(16,16))
  f=io.BytesIO();canvas.save(f,"WEBP",quality=94,method=4);bytes_=f.getvalue()
  path=base["id"]+".webp";(out/path).write_bytes(bytes_)
  base.update(status="candidate-created",path=path,sha256=sha(bytes_),width=canvas.width,height=canvas.height,bytes=len(bytes_),method="u2netp mask, source RGB retained, restricted fringe cleanup, Lanczos scaling",foregroundCoverage=round(float(coverage),4))
  return base,canvas
 except Exception as e:base.update(status="not-replaced",reason=str(e)[:180]);return base,None
def contact(batch,index):
 sheet=Image.new("RGB",(1400,1240),"#dfe5e0");d=ImageDraw.Draw(sheet)
 for i,(r,original,candidate) in enumerate(batch):
  x=(i%2)*700;y=(i//2)*248
  d.text((x+8,y+5),r["name"][:72]+" "+str(r.get("packSize",""))[:20],fill="#142a20")
  for j,(im,bg) in enumerate([(original,"#e7e7e7"),(candidate,"#14251d"),(candidate,"#ffffff")]):
   bx=x+8+j*230;by=y+28
   d.rectangle((bx,by,bx+218,by+204),fill=bg)
   if im is None:continue
   im=im.copy();im.thumbnail((210,194),Image.Resampling.LANCZOS)
   sheet.paste(im,(bx+(218-im.width)//2,by+(204-im.height)//2),im if im.mode=="RGBA" else None)
 sheet.save(out/("review-%02d.jpg"%index),quality=86)
results=[]
for start in range(0,len(rows),10):
 batch=[]
 with ThreadPoolExecutor(max_workers=6) as pool:
  loaded=list(pool.map(fetch,rows[start:start+10]))
 for base,im in loaded:
  r,candidate=process(base,im);results.append(r);batch.append((r,im,candidate))
 contact(batch,start//10+1)
 (out/"manifest.json").write_text(json.dumps(results,indent=2)+"\n")
 print("BATCH",start//10+1,json.dumps([{"name":r["name"],"status":r["status"],"reason":r.get("reason","")} for r,_,_ in batch]),flush=True)
print("TOTAL",len(results),sum(r["status"]=="candidate-created" for r in results),flush=True)
