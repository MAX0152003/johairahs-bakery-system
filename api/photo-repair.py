"""Authenticated, bounded Vercel CPU candidate endpoint. No catalog writes."""
from http.server import BaseHTTPRequestHandler
import hashlib
import json
import os
from pathlib import Path
import sys
import tempfile
import urllib.request

SERVICE = Path(__file__).resolve().parent.parent / "photo-service"
sys.path.insert(0, str(SERVICE))
os.environ["JHB_PUBLIC_HOST"] = "1"
os.environ["JHB_MODEL_DIR"] = str(Path(tempfile.gettempdir()) / "jhb-v594-models")
# LaMa needs a separately measured memory budget; never enable automatically here.
os.environ["JHB_ENABLE_LAMA"] = "0"
import vercel_light as base
import time
from urllib.parse import urlsplit,parse_qs
_test_at={}
_test_results={}

MAX_INPUT = 4_000_000
MAX_OUTPUT = 3_800_000
# Temporary fixed public-source inspection, preview only. Removed before release.
V595_SOURCES={"lampein":"https://ph-test-11.slatic.net/p/mdc/a154355b27ceeb0c7fde5087415f720d.jpg","mega":"https://ever.ph/cdn/shop/files/100000074767-Mega-Sardines-in-Tomato-Sauce-5x155g-SAVE-210317.jpg?v=1616743581","mi":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTvMBrKK6Gf6uCVeIO8IpMRbncGbCOug9_MWDztILSNmw&s=10","nutella":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQVs_D31puk-YELqDNIduqJODWrjuhEySMbWWQK1vRY_w&s=10","sorbetes":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQe5xroNbz3s7LDNVOsC-r1qPBa5k6ha8JG1KFzTtG2uQ&s=10","vanilla":"https://down-vn.img.susercontent.com/file/vn-11134207-820l4-mhgj42bvwrurdf","vitamilk":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSbZ2dvXKf6RnoNRKdIhjB-WxHPXP0AlVNg6i0ym7f4TA&s","sundae":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPYpzf_kV6losHwI4lDGe2ooNuvmPLYUmhEJ0BM39oZw&s=10"}
V595_MASKS=json.loads("{\"lampein\":{\"sha\":\"764f22a3ddd92d8e41b529a6ed63bf6666bd2dff2ea779b258e6a589ba18fd47\",\"size\":[640,640],\"poly\":[[72,239],[77,226],[126,215],[126,213],[552,162],[552,180],[570,208],[573,220],[572,430],[570,438],[172,491],[160,490],[79,456],[72,447]]},\"mega\":{\"sha\":\"ad58c91620c438e9ec8b21afb0731848cf81915de7f15232c1c8fcd99019709b\",\"size\":[640,640],\"poly\":[[45,186],[594,186],[595,250],[602,261],[600,289],[601,453],[38,453],[38,286],[40,272],[45,258]],\"holes\":[[[251,239],[255,233],[267,228],[289,225],[351,226],[373,231],[386,237],[385,245],[376,249],[355,252],[291,251],[271,248],[258,245]]]},\"nutella\":{\"sha\":\"b345413cbd577ac1d59d97d13ab8415dd33220895c84abb545ac86056b939645\",\"size\":[447,447],\"poly\":[[149,111],[153,105],[169,101],[197,99],[249,99],[279,102],[295,106],[299,111],[299,140],[294,147],[301,159],[313,181],[320,198],[322,207],[322,307],[318,326],[308,343],[293,353],[278,358],[244,361],[203,361],[171,359],[152,352],[139,342],[132,327],[127,311],[127,207],[129,198],[137,179],[150,156],[155,147],[149,142]]},\"sorbetes\":{\"sha\":\"1e130612f7f802b58f1877bc1e1f360c52849adcfa0fec7710576c21404cfec2\",\"size\":[359,640],\"poly\":[[35,478],[38,472],[49,467],[66,463],[92,461],[119,461],[143,464],[161,469],[173,475],[178,480],[178,490],[174,498],[167,501],[165,521],[161,539],[156,548],[145,555],[128,561],[107,565],[85,563],[66,558],[56,550],[50,540],[46,514],[44,501],[38,496],[35,488]]},\"vanilla\":{\"sha\":\"8626a8cdd0948ba4e973991d3b3348debc2e29565d12577a96a76a544c9d6eed\",\"size\":[639,639],\"poly\":[[81,182],[85,161],[98,153],[104,125],[110,113],[128,106],[167,100],[220,94],[280,91],[356,91],[426,94],[480,99],[513,106],[529,114],[535,124],[538,155],[551,161],[559,169],[559,186],[566,191],[566,197],[550,203],[533,207],[530,243],[526,282],[520,327],[514,379],[508,426],[502,478],[499,521],[496,535],[486,545],[462,556],[433,563],[390,570],[340,573],[286,572],[231,568],[185,560],[154,550],[140,542],[136,530],[130,475],[124,414],[120,360],[114,300],[109,250],[106,207],[91,203],[76,197],[75,191]]},\"vitamilk\":{\"sha\":\"bc655cd3885da07127bbd8042ad337c685715d83071dceeba5c142c23a39d999\",\"size\":[225,225],\"poly\":[[98,29],[99,25],[104,24],[116,24],[122,26],[123,30],[122,34],[122,43],[125,55],[127,65],[134,80],[137,91],[138,109],[138,182],[136,193],[133,198],[124,202],[101,202],[92,199],[88,194],[87,186],[86,108],[86,95],[88,85],[94,72],[97,59],[99,45],[99,35]]},\"sundae\":{\"sha\":\"01ccd5bd1379462ae88266aa53d5fb5dc7ba09370a082118d65cbe126b6dcd69\",\"size\":[381,524],\"poly\":[[20,186],[26,176],[40,168],[43,152],[46,111],[50,99],[60,92],[78,87],[100,82],[132,79],[164,77],[176,74],[185,79],[219,78],[248,82],[266,77],[273,84],[295,85],[308,90],[318,97],[323,109],[329,155],[336,168],[349,174],[357,182],[359,191],[357,204],[360,213],[358,223],[348,230],[329,237],[317,241],[313,275],[309,309],[305,334],[302,352],[295,369],[285,387],[283,405],[277,419],[260,429],[238,438],[207,445],[175,448],[143,442],[114,434],[98,425],[87,415],[85,398],[79,382],[72,359],[65,326],[61,296],[55,259],[52,240],[37,234],[26,227],[20,217],[20,206],[17,197]]}}")
V595_SOURCES["nescafe"]="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFJYCDQPCZO9nkeypoCcQUQr_uK64FnmGI8EoQPNFVNg&s=10"
V595_MASKS["mi"]=json.loads("{\"sha\":\"3e3609470e5fcbdd88213ff25ae34c7a87a7155d84c6bc73a1fdb4f40e7b688d\",\"size\":[512,512],\"poly\":[[80,34],[428,27],[428,58],[511,143],[511,405],[509,432],[158,486],[1,430],[0,146],[80,63]]}")
V595_MASKS["nescafe"]=json.loads("{\"sha\":\"afa2b00eca73f7dbd4f9d798a7be89654577ed41b91e7707f77ce7985e412d6d\",\"size\":[512,512],\"poly\":[[0,25],[511,25],[511,486],[0,486]]}")
def inspect_public_source(key,cut=False):
    import base64,io
    from PIL import Image,ImageOps
    url=V595_SOURCES[key]
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kw):return None
    opener=urllib.request.build_opener(NoRedirect())
    req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0","Accept":"image/*"})
    with opener.open(req,timeout=12) as r:raw=r.read(3800001)
    if len(raw)>3800000:raise ValueError("source too large")
    with Image.open(io.BytesIO(raw)) as im:
        if im.width*im.height>20000000:raise ValueError("large image")
        im=ImageOps.exif_transpose(im).convert("RGB")
        im.thumbnail((640,640))
        if cut:
            from PIL import ImageDraw
            spec=V595_MASKS[key]
            sha=hashlib.sha256(raw).hexdigest()
            if sha!=spec["sha"] or list(im.size)!=spec["size"]:raise ValueError("Source changed; refuse stale mask")
            factor=4
            a=Image.new("L",(im.width*factor,im.height*factor))
            draw=ImageDraw.Draw(a)
            draw.polygon([(x*factor,y*factor) for x,y in spec["poly"]],fill=255)
            for hole in spec.get("holes",[]):draw.polygon([(x*factor,y*factor) for x,y in hole],fill=0)
            a=a.resize(im.size,Image.Resampling.LANCZOS)
            box=a.getbbox()
            im=im.convert("RGBA");im.putalpha(a);im=im.crop(box)
            pad=max(4,round(max(im.size)*.065))
            canvas=Image.new("RGBA",(im.width+pad*2,im.height+pad*2));canvas.paste(im,(pad,pad))
            # Zero hidden RGB and verify exact alpha roundtrip. Render a separate dark proof.
            import numpy as np
            arr=np.array(canvas);arr[arr[:,:,3]==0,:3]=0
            canvas=Image.fromarray(arr,"RGBA")
            b=io.BytesIO();canvas.save(b,format="PNG",compress_level=6)
            roundtrip=np.array(Image.open(io.BytesIO(b.getvalue())).convert("RGBA"))
            if not np.array_equal(roundtrip,arr):raise ValueError("PNG roundtrip mismatch")
            proof=Image.new("RGBA",canvas.size,(23,27,25,255));proof.alpha_composite(canvas)
            j=io.BytesIO();proof.convert("RGB").save(j,format="JPEG",quality=90)
            return {"width":canvas.width,"height":canvas.height,"source_sha256":sha,"transparent_fraction":round(float(np.mean(arr[:,:,3]==0)),4),"all_borders_clear":bool(np.all(arr[0,:,3]==0) and np.all(arr[-1,:,3]==0) and np.all(arr[:,0,3]==0) and np.all(arr[:,-1,3]==0)),"png":base64.b64encode(b.getvalue()).decode(),"proof":base64.b64encode(j.getvalue()).decode()}
        b=io.BytesIO();im.save(b,format="JPEG",quality=88)
        return {"width":im.width,"height":im.height,"source_sha256":hashlib.sha256(raw).hexdigest(),"jpeg":base64.b64encode(b.getvalue()).decode()}

class handler(BaseHTTPRequestHandler):
    def respond(self, status, data, mime="application/json", engine=None):
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if engine:
            self.send_header("X-Photo-Engine", engine)
        self.end_headers()
        self.wfile.write(data)

    def error(self, status, reason):
        self.respond(status, json.dumps({"status":"retain-original", "reason":reason}).encode())

    def do_GET(self):
        key=parse_qs(urlsplit(self.path).query).get("inspect595",[""])[0]
        if key:
            if os.environ.get("VERCEL_ENV")!="preview" or key not in V595_SOURCES:return self.error(404,"not-found")
            if not base.gate.acquire(blocking=False):return self.error(429,"processor-busy")
            try:return self.respond(200,json.dumps(inspect_public_source(key,parse_qs(urlsplit(self.path).query).get("cut",[""])[0]=="1")).encode())
            except Exception as e:return self.respond(200,json.dumps({"error":str(e)[:160]}).encode())
            finally:base.gate.release()
        name=parse_qs(urlsplit(self.path).query).get("selftest",[""])[0]
        if name:
            # Fixed synthetic inputs, preview only; no image or URL supplied by callers.
            if os.environ.get("VERCEL_ENV")!="preview" or name not in ("geometry","ocr","lama","segment"):
                return self.error(404,"not-found")
            if name in _test_results:return self.respond(200,json.dumps(_test_results[name]).encode())
            if time.monotonic()<_test_at.get(name,0):return self.error(429,"test-cooldown")
            if not base.gate.acquire(blocking=False):return self.error(429,"processor-busy")
            _test_at[name]=time.monotonic()+120
            try:
                import vercel_advanced as worker
                result=worker.selftest(name);result["test"]=name;_test_results[name]=result
                return self.respond(200,json.dumps(result).encode())
            except Exception as e:
                return self.respond(200,json.dumps({"test":name,"passed":False,"reason":str(e)[:180]}).encode())
            finally:base.gate.release()
        self.respond(200,json.dumps({"status":"endpoint-available","provider":"CPUExecutionProvider","model":"u2netp","advanced":"PP-OCRv4 and guarded LaMa INT8","model_loaded_in_this_instance":"u2netp" in base.sessions,"requires_membership":True}).encode())

    def do_POST(self):
        # Force existing Supabase membership checks before model loading or image reads.
        if not base.authorized(self):
            return self.error(401, "active-store-membership-required")
        if self.headers.get("Content-Type", "").split(";")[0] not in ("image/jpeg","image/png","image/webp"):
            return self.error(415, "unsupported-photo")
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self.error(400, "invalid-length")
        if not 0 < length <= MAX_INPUT:
            return self.error(413, "photo-size-limit")
        if not base.gate.acquire(blocking=False):
            return self.error(429, "processor-busy")
        try:
            raw = self.rfile.read(length)
            if len(raw) != length:
                return self.error(400, "incomplete-photo")
            # Check dimensions/type before downloading weights or invoking inference.
            try:
                base.decode(raw)
            except Exception:
                return self.error(422, "invalid-photo")
            try:
                import vercel_advanced as worker
                if parse_qs(urlsplit(self.path).query).get("engine",[""])[0]=="advanced":
                    out,engine=worker.process(raw)
                else:
                    worker.model("u2netp")
                    root=base.ROOT
                    (root/"manifest.json").write_text(json.dumps({"u2netp":{"file":"u2netp.onnx","sha256":worker.MODELS["u2netp"][1],"license":"Apache-2.0","size":320,"output":"minmax"}}))
                    out,engine=base.process(raw)
            except Exception:
                return self.error(422, "candidate-not-verified")
            if len(out) > MAX_OUTPUT:
                return self.error(422, "candidate-too-large")
            return self.respond(200, out, "image/png", engine)
        finally:
            base.gate.release()
