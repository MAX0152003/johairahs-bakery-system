# Proposed implementation plan
1. V987–V988: baseline screenshots, audit legacy CSS and routes; shared token, typography, spacing, layout, motion, loading/empty/error states; role-aware mobile dock and desktop rail.
2. V989–V990: stable catalog rack, category shelves, product detail and bundles; scanner and lookup.
3. V991–V992: cashier and GCash, prioritize no-regression transactional speed.
4. V993–V994: inventory, review inbox and pricing.
5. V995–V996: supplier receipt capture/review/history, supplier directory and comparison.
6. V997–V998: Admin, Owner, Smart, Sales and transactions.
7. V999: team, profile, login, offline, keyboard/accessibility, shared overlays.
8. V1000: cross-module convergence, real screenshot comparison and release readiness.
Version labels are proposed UI milestones, not claims that the earlier photo repair milestones are complete. Coordinate naming with latest production and existing photo roadmap before implementation. Use existing JS/CSS and backend; introduce tokens and component primitives incrementally, retire conflicting selectors only with proof. No paid runtime or database change. Validate every milestone using existing build plus focused tests; use physical-device and authenticated QA when available. Do not deploy the entire redesign in one unverified change.
