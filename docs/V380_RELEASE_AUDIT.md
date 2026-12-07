# V380 release candidate — acceptance audit
This release advances the roadmap without claiming unsupported completion. No financial records, pricing or approved source URLs are changed. No new paid services.
- Regression repair: V367 633/633 passed. V372 640/640 passed. Current release must independently pass CI.
- Textured GLB: implemented restricted static baked mesh with embedded texture, hash verification, exact identity and automatic fallback. The verified manifest is empty; no genuine model assets supplied.
- Multi-angle: existing approved cloud photos displayed automatically, historical local sequences readable. Single photo yields labeled approximation, never a claimed exact replica.
- Image correction and segmentation: existing safety checks and automatic recovery retained; canvas released after processing. No manual Photo Studio.
- Cross-device: shared approved product photos and repository-hosted verified assets; old local edits/OBJ/spin not uploaded or certified.
- Secondary UI: targeted responsive refinements, not a wholesale structural redesign.
- Gestures: event-driven rotation, pinch, zoom, reset and cleanup.
- Catalog stress: 240 synthetic product checks across five viewport widths. Larger live catalog not load-tested.
- AI quality: existing automatic photo audit, bounded scheduling and quota protection; live Gemini accuracy not certified.
- Offline: shell install and module checks, persistent original/cutout/model caches; complete first-time offline readiness depends on successful initial online download.
- Owner/Staff: synthetic UI, functional regression, isolated database restore drill; no live financial transaction testing.
- Browser: Chromium/Firefox/WebKit matrix must be reviewed from CI.
- Battery/memory: resource cleanup and background throttling, physical battery measurements outstanding.
- Physical device acceptance: /qa-v363.html, requires real device access.
- Final audit: release candidate only until genuine assets, cross-device historical migration decision, actual user workflow and device acceptance are verified.

V379 cross-browser matrix passed all three engines at five viewport sizes. V380 initial CI detected generated server image-engine drift after browser cleanup change; regenerated using the existing deterministic bundle generator rather than changing the test. The next CI run must independently confirm all tests.
