"""Hand-reviewed product outlines on exact original photos, never neural-mask pixels.
Coordinates are measured in the 220x220 ORIGINAL-image panels of V564 contact sheets.
All outputs are review candidates; no prices, catalog records or approved masters are changed.
"""
import io, json, hashlib, pathlib, urllib.request, urllib.parse, concurrent.futures
from PIL import Image, ImageOps, ImageDraw, ImageFilter
ROOT=pathlib.Path(__file__).resolve().parent.parent
D=ROOT/"catalog-repair-v564"; OUT=D/"third-pass"; OUT.mkdir(exist_ok=True)
rows=json.loads((D/"second-pass/results.json").read_text())["results"]
approved={x["id"] for x in json.loads((ROOT/"catalog-repaired-assets/manifest.json").read_text()) if x.get("ownerReview")=="approved-locked"}
# Coordinates in the ORIGINAL panel (0..219). Keep actual seals and printed labels;
# omit the surrounding retailer card. Hold explicit size/variant conflicts.
outlines={
 6:[(82,68),(135,68),(135,169),(82,169)],
 8:[(80,65),(148,65),(148,159),(80,159)],
 9:[(6,36),(214,36),(214,185),(6,185)],
 13:[(7,31),(213,31),(213,176),(7,176)],
 14:[(6,47),(213,47),(213,173),(6,173)],
 15:[(7,32),(213,32),(213,182),(7,182)],
 16:[(22,7),(191,6),(193,213),(23,213)],
 22:[(22,6),(199,6),(195,212),(17,212)],
 26:[(83,64),(131,63),(135,69),(137,163),(132,173),(83,173),(79,164),(79,72)],
 39:[(26,6),(193,6),(185,45),(177,176),(192,214),(24,214),(40,176),(40,44)],
 52:[(7,49),(212,47),(213,169),(203,174),(15,174),(7,166)],
 57:[(7,39),(213,39),(213,181),(7,181)],
 58:[(7,40),(214,40),(214,183),(7,183)],
 61:[(6,33),(213,33),(213,190),(6,190)],
 62:[(32,21),(189,21),(189,200),(32,200)],
 63:[(40,36),(117,36),(117,181),(40,181)],
 64:[(18,7),(202,7),(202,213),(18,213)]
}
# A variant discrepancy never becomes an approved image.
hold={58:"catalog name 40g vs stored 50g",61:"catalog name 40g vs stored 52g"}
hosts={"encrypted-tbn0.gstatic.com","images.openfoodfacts.org","sukigrocer.com"}
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener=urllib.request.build_opener(NoRedirect)
Image.MAX_IMAGE_PIXELS=20_000_000
def load(row):
    u=row["actualSource"];p=urllib.parse.urlparse(u)
    if p.scheme!="https" or p.hostname not in hosts or p.username or p.password or p.port:raise ValueError("source host")
    req=urllib.request.Request(u,headers={"User-Agent":"Johairah-Catalog-QC/1.0","Accept":"image/*"})
    with opener.open(req,timeout=15) as resp:
        if not resp.headers.get("Content-Type","").startswith("image/"):raise ValueError("mime")
        b=resp.read(8_000_001)
    if len(b)>8_000_000 or hashlib.sha256(b).hexdigest()!=row["originalSha256"]:raise ValueError("source changed")
    im=ImageOps.exif_transpose(Image.open(io.BytesIO(b))).convert("RGBA")
    if list(im.size)!=row["originalDimensions"]:raise ValueError("source dimensions changed")
    return im
def cut(row):
    im=load(row);w,h=im.size
    scale=min(208/w,208/h,1);pw,ph=round(w*scale),round(h*scale)
    x0,y0=(220-pw)//2,(220-ph)//2
    polygon=[(max(0,min(w,(x-x0)*w/pw)),max(0,min(h,(y-y0)*h/ph))) for x,y in outlines[row["n"]]]
    # Supersampled source-resolution polygon yields antialiasing without
    # recoloring. No neural masking of product logos or interior packaging.
    mask=Image.new("L",(w*2,h*2),0);ImageDraw.Draw(mask).polygon([(round(x*2),round(y*2)) for x,y in polygon],fill=255)
    mask=mask.resize((w,h),Image.Resampling.LANCZOS)
    from PIL import ImageChops
    im.putalpha(ImageChops.darker(im.getchannel("A"),mask))
    box=mask.getbbox()
    if not box:raise ValueError("empty outline")
    im=im.crop(box)
    scale=900/max(im.size);im=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
    out=Image.new("RGBA",(1040,1040),(0,0,0,0));out.alpha_composite(im,((1040-im.width)//2,(1040-im.height)//2))
    b=io.BytesIO();out.save(b,format="WEBP",quality=95,method=4);data=b.getvalue();sha=hashlib.sha256(data).hexdigest();file=row["id"]+"-"+sha[:12]+".webp";(OUT/file).write_bytes(data)
    return out,file,sha
def preview(im,bg):
    c=Image.new("RGBA",(220,220),bg);im=im.copy();im.thumbnail((208,208),Image.Resampling.LANCZOS);c.alpha_composite(im,((220-im.width)//2,(220-im.height)//2));return c.convert("RGB")
selected=[r for r in rows if r["n"] in outlines]
reports=[];items=[]
for row in selected:
    assert row["id"] not in approved
    r={k:row[k] for k in ["n","id","name","pack","actualSource","originalSha256","legacyLock"]}
    try:
        out,file,sha=cut(row)
        r.update(file=file,sha256=sha,status="candidate-review-required",method="source-coordinate-outline",issues=[hold[row["n"]]] if row["n"] in hold else [],gemini="not-run")
        items.append((r,out))
    except Exception as e:r.update(status="needs-source",issues=[str(e)])
    reports.append(r);print(row["name"],r["status"],flush=True)
for i in range(0,len(items),8):
    batch=items[i:i+8];sheet=Image.new("RGB",(880,255*((len(batch)+1)//2)),"#171c19");d=ImageDraw.Draw(sheet)
    for j,(r,im) in enumerate(batch):
        x=(j%2)*440;y=(j//2)*255;d.text((x+5,y+6),f'{r["n"]:03} {r["name"]}'[:60],fill="white");sheet.paste(preview(im,"#171c19"),(x,y+25));sheet.paste(preview(im,"white"),(x+220,y+25))
    sheet.save(OUT/f"sheet-{i//8+1:02}.jpg",quality=90)
(OUT/"results.json").write_text(json.dumps({"total":len(reports),"candidates":sum("file" in r for r in reports),"approvedModified":0,"results":reports},indent=2,ensure_ascii=False)+"\n")
