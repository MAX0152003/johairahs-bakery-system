# Native App Experience and System Refinement Upgrade

Release sequence: V604–V630. V610 first integration milestone; not a claim that all 27 versions are complete.

- V604: scoped browser navigation history, role and offline gates; guarded handling of in-app back events.
- V605: independent in-session navigation filter memory; no sensitive receipt/checkout fields in browser history.
- V606: guarded pull-to-refresh on safe online pages; existing refresh logic reused.
- V607: drag-down dismissal on approved read-only product details and photo previews.
- V608: direction, distance, time, single-touch and editable-target guards.
- V609: best-effort scan and user-associated success haptics; unsupported platforms fall back to existing visual feedback.
- V610: visual viewport keyboard detection and temporary mobile dock hiding.

Remaining sequential milestones: V611–V617 visual refinement; V618–V623 performance/state continuity; V624–V630 device integration and full physical-device verification. V610 unit and integration source tests do not substitute for real-device testing. Browser history cannot intercept leaving the app at the browser's initial entry. Pull refresh intentionally excludes transaction drafts and editing workflows.

V610 stabilization: retain previous dock/sidebar initialization order; validate cached shell before serving it; guard unavailable browser history. Full historical regression suite still has failures in prior photo, barcode and UI contracts; cross-browser and real-device testing are not certified. Do not mark V611–V630 complete until further implementation and verification.

## V611–V617 visual milestone
Shared spacing, radius and touch-size tokens use the existing palette (V611). Opaque translate-only page entries (V612). Existing bounded product photo flight retained with focus/press feedback (V613). Read-only catalog detail uses mobile bottom sheet and drag handle (V614). Dock safe-area horizontal clearance and keyboard behavior (V615). Initial empty catalog uses loading skeleton only during real catalog load (V616). Cancellable press feedback (V617). No photo pixels, locked images or transaction logic modified. Physical device visual review pending.

## V618–V623 performance milestone
V618 updates catalog and cart sections instead of the shell and retains manual payment inputs; transaction RPC unchanged. V619 uses rate-limited idle warming of existing approved catalog records. V620 saves exact-source ready cloud preview references into the existing private catalog snapshot; actual image bytes remain cached by the existing worker. V621 batches virtual catalog mount callbacks and nearby-photo warming. V622 stores new-product and supplier-receipt text drafts per account/workspace in session storage; selected files remain explicit and payment values are not saved. V623 defers catalog redraws while editing, keeps existing server repair queue and uses lightweight lookup refresh. Targets require device benchmarks; no claim of instant network or physical device verification.

## V624–V630 device milestone
V624 installed PWA launch logo and explicit installation controls. V625 role-checked Lookup, Scanner and GCash shortcuts. V626 opt-in Web Push subscriptions, service-only scheduler and VAPID vault keys; notifications are generic and triggered by new staff estimates or review updates. App icon badges are feature-detected. V627 tablet checkout split layout and desktop detail side sheet. V628 touch/focus/large-text/contrast refinements. V629 bounded local render/cart/catalog timing diagnostics and reduced-effect support. V630 targeted release regression tests; legacy full suite and physical device/end-to-end permission verification remain separate release certification requirements. No paid services or sale/receipt validation changes.
