# V901 — Physical store refinement
- Remove generated section shortcut bars across all station modules. Existing actions and real tabs remain.
- Owner and Staff catalog retain one top category filter; Shop rack swipes all loaded filtered products, comparison remains category scoped.
- Lookup removes the redundant leading search icon and hides the clear action when empty; only one focus outline.
- Rack uses a fixed rail, metal hook and clamp plus separate suspension that rotates around its attachment; bounded damped swipe release, vertical scroll and reduced motion respected.
- Existing station modules use unified panel hierarchy, responsive spacing and in-place disclosure motion. No new business logic or database migrations.
- Product photography is not altered; attachment is a rendered visual support, not physical packaging verification. Physical iOS, Firefox and WebKit acceptance remains outstanding.

- Retire both legacy generated page-section navigation systems (V780 and V870). Actual section headings and semantic station surfaces remain. Scope: all 18 module identities; separate native tabs for genuinely different functions are retained. The Chromium build tests these station controllers with synthetic sections, not authenticated screens.
- Measure loaded transparent imagery locally to extend the hook clamp toward the top-center silhouette (bounded; fallback for unreadable cross-origin pixels). Product images themselves remain unchanged.
