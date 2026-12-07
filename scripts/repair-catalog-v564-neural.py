"""Second-pass actual photographic segmentation; candidate-only output."""
import io, os, json, hashlib, re, pathlib, urllib.parse, concurrent.futures
os.environ["OMP_NUM_THREADS"]="2"
from PIL import Image, ImageOps, ImageDraw, ImageFont
import numpy as np
import requests
from rembg import new_session, remove
from scipy.ndimage import binary_fill_holes, label, gaussian_filter
ROOT=pathlib.Path(__file__).resolve().parent.parent
D=ROOT/"catalog-repair-v564"; OUT=D/"second-pass"; OUT.mkdir(exist_ok=True)
rows=json.loads((D/"queue.json").read_text())["rows"]
approved={x["id"] for x in json.loads((ROOT/"catalog-repaired-assets/manifest.json").read_text()) if x.get("ownerReview")=="approved-locked"}
assert len(approved)==110 and len(rows)==104 and not (approved&{r["id"] for r in rows})
Image.MAX_IMAGE_PIXELS=20_000_000
alt={
"94dc2d4b-1434-4eca-b707-4a1316b817fb":"https://primomart.ph/cdn/shop/files/4902430178259_24b627a3-3ed0-420f-8b90-f532efb34bce_700x700.jpg?v=1754892886",
"370fb33c-cebb-424a-8453-220df11e570d":"https://primomart.ph/cdn/shop/files/4800344001963_6ef537d4-3606-480d-adf4-fc0d4a31c9fb_700x700.jpg?v=1754894067",
"606d2e22-2d08-4d45-bb9b-50d6c1e0d366":"https://shopsuki.ph/cdn/shop/files/4806506319549a_800x.jpg?v=1718696291"
}
hosts={"encrypted-tbn0.gstatic.com","images.openfoodfacts.org","cdn.store-assets.com","media.staluciagrocers.com","ever.ph","store.iloilosupermart.com","primomart.ph","sukigrocer.com","www.rosepharmacy.com","assets.unileversolutions.com","down-ph.img.susercontent.com","down-vn.img.susercontent.com","admin.merrymartwholesale.com","shopsuki.ph"}
def fetch(url):
    if not url:return None
    p=urllib.parse.urlparse(url)
    if p.scheme!="https" or p.hostname not in hosts or p.username or p.password or p.port:return None
    try:
        with requests.get(url,timeout=(5,12),stream=True,allow_redirects=False,headers={"User-Agent":"Johairah-Catalog-QC/1.0","Accept":"image/*"}) as r:
            if r.status_code!=200 or not r.headers.get("Content-Type","").startswith("image/"):return None
            b=bytearray()
            for part in r.iter_content(65536):
                b.extend(part)
                if len(b)>8000000:return None
            i=ImageOps.exif_transpose(Image.open(io.BytesIO(b))).convert("RGBA")
            if min(i.size)<60:return None
            return i,hashlib.sha256(b).hexdigest(),url
    except Exception:return None
def source(r):
    u=r.get("source")
    if not u and not r.get("alternate"):return None
    if "pngtree.com" in (u or ""):return None
    choices=[alt.get(r["id"]),r.get("alternate"),u]
    if u and "images.openfoodfacts.org" in u and ".400.jpg" in u:choices.insert(1,u.replace(".400.jpg",".full.jpg"))
    for v in dict.fromkeys(x for x in choices if x):
        a=fetch(v)
        if a:return a
    return None
ordered=sorted(rows,key=lambda r:(not r["priority"],r["name"].lower()))
session=new_session("u2netp",providers=["CPUExecutionProvider"])
def preview(im, bg, size=(220,220)):
    canvas=Image.new("RGBA",size,bg);im=im.copy();im.thumbnail((size[0]-12,size[1]-12),Image.Resampling.LANCZOS);canvas.alpha_composite(im,((size[0]-im.width)//2,(size[1]-im.height)//2));return canvas.convert("RGB")
def cut(im):
    a=im.copy();a.thumbnail((1200,1200),Image.Resampling.LANCZOS)
    rgb=Image.new("RGB",a.size,"white");rgb.paste(a,mask=a.getchannel("A"))
    mask=remove(rgb,session=session,only_mask=True)
    m=np.asarray(mask,dtype=np.float32)/255
    existing=np.asarray(a.getchannel("A"),dtype=np.float32)/255
    m=np.minimum(m,existing)
    strong=m>.55
    parts,n=label(strong);counts=np.bincount(parts.ravel());counts[0]=0
    if not n or counts.max()<strong.size*.015:return None,["empty-or-small-mask"]
    keep=parts==counts.argmax()
    # Preserve enclosed source pixels, never replace label text or invent details.
    holes=binary_fill_holes(keep)
    m=np.maximum(m,holes.astype(np.float32))
    # Soft edges: retain model antialiasing, remove only isolated tiny specks.
    m[m<.075]=0
    mask=Image.fromarray(np.uint8(np.clip(m,0,1)*255),"L")
    a.putalpha(mask)
    box=mask.point(lambda v:255 if v>18 else 0).getbbox()
    if not box:return None,["empty-mask"]
    x,y,r,b=box;w,h=a.size;issues=[]
    if x<=1 or y<=1 or r>=w-1 or b>=h-1:issues.append("frame-contact-review")
    if (m>.55).mean()>.94:issues.append("likely-opaque")
    if counts.sum()-counts.max()>counts.max()*.025:issues.append("multiple-components-review")
    if min(r-x,b-y)<20:return None,["small-object"]
    a=a.crop(box);a.thumbnail((900,900),Image.Resampling.LANCZOS)
    # Enlarge proportionally, with soft alpha and no recoloring.
    scale=900/max(a.size)
    if scale>1:a=a.resize((round(a.width*scale),round(a.height*scale)),Image.Resampling.LANCZOS)
    out=Image.new("RGBA",(1040,1040),(0,0,0,0));out.alpha_composite(a,((1040-a.width)//2,(1040-a.height)//2))
    return out,issues
reports=[];sheets=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    for i, (row,src) in enumerate(zip(ordered,pool.map(source,ordered)),1):
        record={"n":i,"id":row["id"],"name":row["name"],"pack":row["pack"],"legacyLock":row["legacyLock"],"status":"needs-source","gemini":"not-run"}
        before=Image.new("RGBA",(100,100),"white");after=None
        if src:
            before,original_hash,url=src
            record.update(actualSource=url,originalSha256=original_hash,originalDimensions=list(before.size))
            try:
                after,issues=cut(before)
                if after:
                    if max(before.size)<450:issues.append("low-resolution-source")
                    out=io.BytesIO();after.save(out,format="WEBP",quality=94,method=4);b=out.getvalue();h=hashlib.sha256(b).hexdigest();file=row["id"]+"-"+h[:12]+".webp";(OUT/file).write_bytes(b)
                    record.update(status="candidate-review-required",file=file,sha256=h,issues=issues)
                else:record.update(status="needs-manual-mask",issues=issues)
            except Exception as e:record.update(status="needs-manual-mask",issues=[type(e).__name__])
        else:record["issues"]=["no-matching-source-or-generic-stock-art"]
        reports.append(record);sheets.append((record,before,after))
        print(i,record["status"],row["name"],flush=True)
        if len(sheets)==8 or i==len(ordered):
            sheet=Image.new("RGB",(1320, len(sheets)//2*255+ (255 if len(sheets)%2 else 0)), "#171c19");draw=ImageDraw.Draw(sheet)
            for j,(r,orig,candidate) in enumerate(sheets):
                x=(j%2)*660;y=(j//2)*255;title=f'{r["n"]:03} {r["name"]} {r["pack"] or ""}'[:90]
                draw.text((x+7,y+5),title,fill="white")
                sheet.paste(preview(orig,"white"),(x,y+25))
                if candidate:
                    sheet.paste(preview(candidate,"#171c19"),(x+220,y+25));sheet.paste(preview(candidate,"white"),(x+440,y+25))
                else:draw.text((x+240,y+100),r["status"],fill="white")
            sheet.save(OUT/f"sheet-{(i-1)//8+1:02}.jpg",quality=88);sheets=[]
result={"total":len(reports),"candidates":sum("file" in x for x in reports),"unresolved":sum("file" not in x for x in reports),"approvedModified":0,"results":reports}
(OUT/"results.json").write_text(json.dumps(result,indent=2,ensure_ascii=False)+"\n")
print(json.dumps({k:v for k,v in result.items() if k!="results"}))
