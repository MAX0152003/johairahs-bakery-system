# Plan
1. Base on vision candidate 948e26fb0f789265ffe412567e067d32a375f347, which includes photo integrity safeguards. Incorporate Motion candidate c689d1311d780dcf1782e9b2d2a1348c1105f8cf, resolve only the audited service-worker and feedback ledger conflicts. Do not merge failed Soda branch.
2. Apply responsive rules for wide and compact viewports and adaptive shared motion; preserve existing renderers and backend. Run original tests plus photo-integrity and motion policy tests, expand existing browser shell matrix.
3. Review actual preview build and smoke evidence before integrating additional local AURA candidate features; authenticated and physical device acceptance must not be inferred. No production version bump until release gates pass.

4. Read root DESIGN.md; maintain token parity and use the pinned Google DESIGN.md CLI as a development-only lint gate. Preview build identities advance independently of V1050 acceptance.

5. V1004: device-local aggregate handover and isolated customer screen. No server persistence or new financial mutations; verify scoped storage, expiry, cart accuracy, window revocation, and responsive preview.

6. V1005: audit live catalog metadata and RLS read-only; make existing diagnostic photo counts actionable without mutating source images. Extend renderer/device regression and label associations.
