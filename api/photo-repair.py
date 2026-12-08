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
        b=io.BytesIO();im.save(b,format="JPEG",quality=90)
        return {"w":im.width,"h":im.height,"sha":hashlib.sha256(raw).hexdigest(),"jpeg":base64.b64encode(b.getvalue()).decode()}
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
