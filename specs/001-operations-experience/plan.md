# Implementation Plan — operations experience convergence
Baseline: inspect main and production before work; V986 candidate recorded in conversation, not independently verified by this spec.

1. Capture current screenshots/DOM geometry in receiving, supplier and inventory routes at equivalent phone/desktop widths and both themes. Map screenshot defects to FR/AC IDs.
2. Review app.js renderers and bind functions, ui-rebirth-v950.css and older competing CSS. Identify safe reusable components; avoid stacking unbounded overrides.
3. Build task-focused composition using existing real data and existing handlers. Preserve DOM state during tab/view switching and ensure hidden/filter states work with all themes.
4. Verify receiving review after draft creation, supplier history link, stock shelf-to-ledger selection and unchanged permissions/business actions using fixtures plus authenticated QA when available.
5. Run npm run build; add focused regression checks for layout, responsive geometry, tab state and filters. Verify production status and compare actual screenshots if accessible.
6. Keep rollback scoped to front-end changes; do not roll back catalog data or photo repair jobs. Record evidence and unresolved owner acceptance.

No new runtime dependencies, DB migration or paid services planned.
