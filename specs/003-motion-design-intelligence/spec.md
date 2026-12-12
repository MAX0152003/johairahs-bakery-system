# AURA motion and design intelligence — candidate
Date: 2026-12-12. Baseline: a42dd7dd6a393520091cf49bf8f575504e3bc364.
Owner requested Motion, UI/UX Pro Max Skill and ideas from 21st.dev. This is a bounded enhancement of V1000, not a claim of whole-system readiness.

## Requirements
- Use Motion 12.23.24 (MIT) via npm and its self-hosted browser distribution; no runtime CDN, paid service, React or Tailwind migration. Use it for a real dock selection accent, retain existing native feedback when the engine is unavailable.
- Honor user and OS reduced motion, hidden tabs, detached elements and repeated selection. Never change outer rack dimensions or intercept gestures, touch, focus, scanning or checkout.
- Integrate pinned upstream UI/UX Pro Max into the developer workflow, separate from runtime assets. Use local guidance and the existing Spec Kit constitution; no third-party project/customer data upload.
- Research concrete 21st.dev components and adapt only suitable visual patterns, not wholesale copy or added redundant controls.
- Preserve the current business logic, auth, receipt/GCash, price/stock, approved photo locks, offline data, current design tokens and all previous regression gates.

## Acceptance
Focused tests exercise engine use, fallback, cleanup, interruption, reduced motion and public asset wiring. Existing npm run build and browser fixtures must pass. Verify actual Vercel preview, 390/1280 light/dark, dock geometry, keyboard, swipe and offline shell. Physical iPhone/Windows and authenticated acceptance remain separate. No main merge or production deployment until applicable checks pass.
