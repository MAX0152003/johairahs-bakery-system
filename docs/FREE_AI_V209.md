# V209
- MiniSearch 7.2.0 and Fuse.js 7.1.0 are optional pinned local search libraries. Existing deterministic fallback works when public module downloads fail, including offline. The service worker warms both dependency graphs; no catalog data leaves the device.
- MobileNet V4 uses the Apache-2.0 timm checkpoint converted by ONNX Community, pinned at 4d0797f. It is an experimental generic classification fallback for photo lookup, never a confirmed product match. Heavy CLIP remains for capable desktop devices.
- PaddleOCR now also reads unclear product labels as advisory suggestions. It never auto-assigns the secondary OCR barcode or changes approved product details.
- Cloud routing rotates available no-billing providers across queries and makes at most two attempts per request. No credentials configured means zero cloud calls.
- MobileCLIP research weights remain excluded from retail use; IS-Net AGPL obligations need review, and BiRefNet/U2-Net serve as alternatives. Native ML Kit requires a native application. 
