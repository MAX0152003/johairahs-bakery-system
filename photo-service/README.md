# V579 local-first photo automation
Production web app uses existing browser U²-Net/ONNX Runtime, OpenCV trimap, and BiRefNet Lite where device resources permit. A source analyzer runs first, routes studio vs clutter, protects pale/transparent packaging, removes only confidently detached artwork, compares candidate to original, decontaminates exterior fractional alpha, adds 7.5% transparent padding and validates again. Raw staff and discovery uploads are retained; processed preview is display-only until catalog QC. Existing verified locks are untouched. No paid API introduced.

## Optional local CPU FastAPI service
Python 3.11+ in a virtual environment: pip install -r requirements.txt. Set JHB_MODEL_DIR to a local directory with manifest.json and audited ONNX weights. Start `uvicorn main:app --host 127.0.0.1 --port 8765 --workers 1`. POST raw image body to /v1/product-photo. Example: curl -H "Content-Type: image/jpeg" --data-binary @photo.jpg http://127.0.0.1:8765/v1/product-photo -o cutout.png. A 422 means retain original, not a transparent success. This standalone endpoint is NOT called by the hosted web app until a secure server-side bridge is configured. No public listener or paid compute required. Never expose it directly to the internet.

Model manifest entries require file, sha256, license, size, output. U2NETP: size 320, output minmax, Apache-2.0. BiRefNet Lite: size as exported (usually 1024), output logits, MIT. Verify actual checkpoint and export licenses, and SHA256 locally; no silent remote downloads. Prefer calibrated INT8 QDQ for CNN, benchmark dynamic INT8 for transformer layers; only replace a model after validation of pale, clear, grouped and glossy packaging. No quantized checkpoint bundled. Pillow (HPND) and NumPy (BSD-3-Clause) are permissive commercial dependencies but not literally MIT/Apache; audit transitive licenses. OCR and LaMa are not activated: automatic inpainting of stickers on authentic packaging can fabricate claims or destroy barcodes. No zero-damage guarantee; ambiguous sources retained. Actual latency and full catalog visual/device QA still required.

## License sources
https://github.com/xuebinqin/U-2-Net/blob/master/LICENSE
https://huggingface.co/ZhengPeng7/BiRefNet_lite
https://huggingface.co/onnx-community/BiRefNet_lite-ONNX
https://opencv.org/license/
https://github.com/microsoft/onnxruntime
https://github.com/PaddlePaddle/PaddleOCR/blob/main/LICENSE
https://github.com/advimman/lama/blob/main/LICENSE
