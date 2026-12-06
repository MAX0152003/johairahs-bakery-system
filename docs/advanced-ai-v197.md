# V205 advanced AI integration
- OpenCV.js 4.10 image sharpness/edge analysis, existing local pixel analyzer fallback.
- Optional U²-Net-p ONNX background-removal preview, with a pinned model revision and SHA-256 validation. BiRefNet lite was rejected because the q8 weights were not available. No automatic photo replacement.
- Optional PaddleOCR.js 0.4.2 read-only OCR in Lookup and GCash; the original verification pipeline is untouched.
- Optional CLIP (OpenAI CLIP, not the OpenCLIP library) candidate ranking and SentenceTransformers MiniLM semantic search, via Transformers.js 3.8.1.
- Model downloads are initiated by user action only; no API tokens or server inference. The runtime cache does not imply all weights are available offline; model caching is optional for Transformers.
- No inference result modifies prices, product identity, inventory, payment claims or original owner photos.
- Heavy models may fail on phones, browser/runtime support and storage differ. Actual browser inference smoke tests run against synthetic inputs for all five model families. These do not establish real-world product or receipt accuracy. Full offline model availability and physical-device performance remain separate checks.
- Sources: https://techstark.github.io/opencv-js/ ; https://www.paddleocr.ai/latest/en/version3.x/inference_deployment/cross_platform/browser.html ; https://github.com/danielgatis/rembg/blob/main/rembg/sessions/u2netp.py ; https://huggingface.co/Xenova/clip-vit-base-patch32 ; https://huggingface.co/Xenova/all-MiniLM-L6-v2 .

- Existing product and receipt captures may be reused explicitly. Catalog Manage supports analysis of the existing approved image; a user-confirmed crop may be applied only to the current device's existing revision-specific cutout cache. No cloud source, prices or payment status is changed. OCR suggestions remain advisory. Model cache preference and last run timestamps contain no receipt or product data.
