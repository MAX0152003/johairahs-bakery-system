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
os.environ["JHB_MODEL_DIR"] = str(Path(tempfile.gettempdir()) / "jhb-v586-models")
# LaMa needs a separately measured memory budget; never enable automatically here.
os.environ["JHB_ENABLE_LAMA"] = "0"
import vercel_light as worker

MAX_INPUT = 4_000_000
MAX_OUTPUT = 3_800_000
URL = "https://huggingface.co/tomjackson2023/rembg/resolve/cd3a3d6767a7859efea31ef0f2f373582cf06d82/u2netp.onnx"
CHECKSUM = "309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8"

def ensure_model():
    root = worker.ROOT
    root.mkdir(parents=True, exist_ok=True)
    path = root / "u2netp.onnx"
    manifest = root / "manifest.json"
    if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != CHECKSUM:
        with urllib.request.urlopen(URL, timeout=12) as response:
            data = response.read(6_000_001)
        if len(data) > 6_000_000 or hashlib.sha256(data).hexdigest() != CHECKSUM:
            raise ValueError("Checkpoint verification failed")
        temporary = path.with_suffix(".tmp")
        temporary.write_bytes(data)
        temporary.replace(path)
    spec = {"u2netp": {"file": path.name, "sha256": CHECKSUM,
            "license": "Apache-2.0", "size": 320, "output": "minmax"}}
    temporary = manifest.with_suffix(".tmp")
    temporary.write_text(json.dumps(spec))
    temporary.replace(manifest)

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
        self.respond(200, json.dumps({"status":"endpoint-available",
          "model_loaded_in_this_instance":"u2netp" in worker.sessions,
          "provider":"CPUExecutionProvider", "lama_enabled":False,
          "model":"u2netp", "ocr":"browser fallback only"}).encode())

    def do_POST(self):
        # Force existing Supabase membership checks before model loading or image reads.
        if not worker.authorized(self):
            return self.error(401, "active-store-membership-required")
        if self.headers.get("Content-Type", "").split(";")[0] not in ("image/jpeg","image/png","image/webp"):
            return self.error(415, "unsupported-photo")
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return self.error(400, "invalid-length")
        if not 0 < length <= MAX_INPUT:
            return self.error(413, "photo-size-limit")
        if not worker.gate.acquire(blocking=False):
            return self.error(429, "processor-busy")
        try:
            raw = self.rfile.read(length)
            if len(raw) != length:
                return self.error(400, "incomplete-photo")
            # Check dimensions/type before downloading weights or invoking inference.
            try:
                worker.decode(raw)
            except Exception:
                return self.error(422, "invalid-photo")
            try:
                ensure_model()
            except Exception:
                return self.error(503, "model-unavailable")
            try:
                out, engine = worker.process(raw)
            except Exception:
                return self.error(422, "candidate-not-verified")
            if len(out) > MAX_OUTPUT:
                return self.error(422, "candidate-too-large")
            return self.respond(200, out, "image/png", engine)
        finally:
            worker.gate.release()
