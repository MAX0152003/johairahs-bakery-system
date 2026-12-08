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
def inspect_public_source(key):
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
            try:return self.respond(200,json.dumps(inspect_public_source(key)).encode())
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
