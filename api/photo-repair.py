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
V600_SOURCES={"wilkins":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT5I5DKf9RdOi1D5Q7GvtqyCH6L0NhyEj_7n_rkHCqNEg&s=10","yakult":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSVrfoSb92gUiVKebxBcRckLlhx4x8e2vjzyLEdZrDeLA&s=10","coffee":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQSRiSWOuNl46Sm_13fXBtqHaVFmxn7ooBMFgO4EuOz7Q&s=10","double":"https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShKjSnlbIurlabKHrOTdlc3AS16YSZABlS8pHA6ak-fQ&s=10","gata":"https://p16-oec-sg.ibyteimg.com/tos-alisg-i-aphluv4xwc-sg/2b737b4bfe484f88a56814e39a8ae926~tplv-aphluv4xwc-resize-webp:800:800.webp?dr=15582&t=555f072d&ps=933b5bde&shp=c940a200&shcp=9b759fb9&idc=my&from=3376456192"}
V600_MASKS=json.loads("{\"wilkins\":{\"sha\":\"d08c4adfbaac6806286a04fa9ff289283a67892f7df6ee892af917395234303b\",\"size\":[447,447],\"poly\":[[199,36],[204,31],[215,29],[248,29],[258,32],[263,38],[260,50],[257,60],[251,65],[242,69],[253,81],[269,96],[284,113],[295,131],[300,145],[302,165],[301,251],[296,265],[291,283],[291,301],[297,327],[300,350],[300,376],[296,392],[289,405],[278,414],[263,419],[252,420],[241,418],[231,420],[210,418],[197,419],[180,415],[166,409],[156,400],[150,386],[147,370],[149,345],[154,320],[156,299],[154,280],[149,261],[147,244],[147,157],[148,141],[154,127],[167,111],[181,95],[204,73],[209,68],[203,65],[197,62],[198,48]]},\"yakult\":{\"sha\":\"0f8bfe1e495e701f7d65b49e3f9519b8c9b14b8d1925ca0465c88bda4e083b7c\",\"size\":[447,447],\"poly\":[[27,135],[39,133],[79,134],[88,137],[111,139],[127,134],[161,134],[173,138],[192,139],[205,135],[234,135],[248,138],[267,138],[292,136],[310,135],[333,137],[352,137],[374,136],[403,136],[414,137],[420,145],[428,166],[435,178],[436,190],[434,208],[435,232],[434,273],[435,296],[432,306],[424,312],[401,315],[376,315],[354,311],[340,309],[320,313],[294,314],[272,311],[253,310],[233,313],[210,314],[190,311],[168,308],[147,312],[123,314],[101,311],[79,308],[62,310],[42,314],[23,313],[13,307],[9,299],[10,269],[10,249],[13,231],[9,217],[9,186],[14,174],[20,160],[23,146]]},\"coffee\":{\"sha\":\"9ea7ca8178583d48c66935b887ed9d446966abbf7e779e4d719c955393717b9f\",\"size\":[447,447],\"poly\":[[44,127],[48,111],[55,98],[67,88],[85,81],[107,77],[133,76],[316,76],[342,79],[363,86],[380,98],[390,115],[396,136],[400,166],[405,208],[413,250],[416,270],[415,286],[410,300],[402,310],[393,318],[386,339],[379,352],[367,364],[353,370],[341,371],[101,372],[86,369],[73,361],[64,350],[56,330],[51,316],[42,308],[35,297],[31,283],[30,265],[34,236],[37,202],[39,166]]},\"double\":{\"sha\":\"463b26b846c2734aad5a420a69ec7bce1339403edddd982580d22a3622592a01\",\"size\":[447,447],\"poly\":[[44,127],[48,111],[55,98],[67,88],[85,81],[107,77],[133,76],[316,76],[342,79],[363,86],[380,98],[390,115],[396,136],[400,166],[405,208],[413,250],[416,270],[415,286],[410,300],[402,310],[393,318],[386,339],[379,352],[367,364],[353,370],[341,371],[101,372],[86,369],[73,361],[64,350],[56,330],[51,316],[42,308],[35,297],[31,283],[30,265],[34,236],[37,202],[39,166]]},\"gata\":{\"sha\":\"52316157a058fd0d445fd7e7ac6970294a9bd54623cd13684dc345d211dcfbec\",\"size\":[600,450],\"poly\":[[198,23],[217,21],[240,22],[271,21],[300,22],[324,25],[340,25],[350,28],[364,28],[378,40],[390,53],[400,65],[412,77],[420,94],[423,114],[421,134],[415,146],[408,154],[403,181],[399,208],[395,238],[390,265],[387,292],[384,320],[382,348],[381,373],[377,390],[370,403],[359,410],[340,414],[263,414],[245,412],[231,406],[223,398],[217,383],[211,365],[207,354],[208,345],[214,331],[218,309],[219,272],[218,242],[219,206],[221,180],[220,158],[221,137],[218,113],[213,92],[205,79],[198,67],[197,44]]}}")
def inspect600(key):
    import io,base64
    from PIL import Image,ImageOps
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self,*args,**kw):return None
    req=urllib.request.Request(V600_SOURCES[key],headers={"User-Agent":"Mozilla/5.0","Accept":"image/*"})
    with urllib.request.build_opener(NoRedirect).open(req,timeout=10) as r:raw=r.read(3800001)
    if len(raw)>3800000:raise ValueError("source too large")
    with Image.open(io.BytesIO(raw)) as im:
        if im.width*im.height>20000000:raise ValueError("large image")
        im=ImageOps.exif_transpose(im).convert("RGB");im.thumbnail((600,600))
        from PIL import ImageDraw
        import numpy as np
        spec=V600_MASKS[key]
        if hashlib.sha256(raw).hexdigest()!=spec["sha"] or list(im.size)!=spec["size"]:raise ValueError("Source changed")
        a=Image.new("L",(im.width*4,im.height*4));ImageDraw.Draw(a).polygon([(x*4,y*4) for x,y in spec["poly"]],fill=255);a=a.resize(im.size,Image.Resampling.LANCZOS)
        rgba=im.convert("RGBA");rgba.putalpha(a);rgba=rgba.crop(a.getbbox());pad=max(4,round(max(rgba.size)*.075))
        canvas=Image.new("RGBA",(rgba.width+2*pad,rgba.height+2*pad));canvas.paste(rgba,(pad,pad))
        arr=np.array(canvas);arr[arr[:,:,3]==0,:3]=0;canvas=Image.fromarray(arr,"RGBA")
        b=io.BytesIO();canvas.save(b,format="PNG",compress_level=6)
        proof=Image.new("RGBA",canvas.size,(23,27,25,255));proof.alpha_composite(canvas);j=io.BytesIO();proof.convert("RGB").save(j,format="JPEG",quality=92)
        return {"w":canvas.width,"h":canvas.height,"sha":spec["sha"],"png":base64.b64encode(b.getvalue()).decode(),"proof":base64.b64encode(j.getvalue()).decode(),"clear":bool(np.all(arr[0,:,3]==0) and np.all(arr[-1,:,3]==0) and np.all(arr[:,0,3]==0) and np.all(arr[:,-1,3]==0))}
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
        key=parse_qs(urlsplit(self.path).query).get("inspect600",[""])[0]
        if key:
            if os.environ.get("VERCEL_ENV")!="preview" or key not in V600_SOURCES:return self.error(404,"not-found")
            if not base.gate.acquire(blocking=False):return self.error(429,"processor-busy")
            try:return self.respond(200,json.dumps(inspect600(key)).encode())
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
