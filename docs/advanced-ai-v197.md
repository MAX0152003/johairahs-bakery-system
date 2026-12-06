# Advanced AI integration (V197 experimental)
- OpenCV.js 4.10 image sharpness/edge analysis, existing local pixel analyzer fallback.
- Optional U²-Net-p ONNX background-removal preview, with a pinned model revision and SHA-256 validation. BiRefNet lite was rejected because the q8 weights were not available. No automatic photo replacement.
- Optional PaddleOCR.js 0.4.2 read-only OCR in Lookup and GCash; the original verification pipeline is untouched.
- Optional CLIP (OpenAI CLIP, not the OpenCLIP library) candidate ranking and SentenceTransformers MiniLM semantic search, via Transformers.js 3.8.1.
- Model downloads are initiated by user action only; no API tokens or server inference. The runtime cache does not imply all weights are available offline; model caching is optional for Transformers.
- No inference result modifies prices, product identity, inventory, payment claims or original owner photos.
- Heavy models may fail on phones, browser/runtime support and storage differ. Model adapters need real end-to-end tests; unit/browser UI smoke is not proof of inference.
- Sources: https://techstark.github.io/opencv-js/ ; https://www.paddleocr.ai/latest/en/version3.x/inference_deployment/cross_platform/browser.html ; https://github.com/danielgatis/rembg/blob/main/rembg/sessions/u2netp.py ; https://huggingface.co/Xenova/clip-vit-base-patch32 ; https://huggingface.co/Xenova/all-MiniLM-L6-v2 .
