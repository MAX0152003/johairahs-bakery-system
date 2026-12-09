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
