# AURA 2027 — system-wide experience proposal
Status: Owner approved — implementation started
Date: 2026-12-12
Owner input: Suggest an innovative, updated, simple but premium 2027-generation UI and UX across the entire structure and all modules. Owner explicitly approved implementation V987–V1000; production only after relevant tests pass.

## Direction
Quiet luxury, living retail: an editorial retail interface with warm porcelain, forest ink, sage and limited champagne accents. One dominant task per viewport, progressive disclosure, real catalog photos, minimal boxes and purposeful motion. Keep existing visual successes (stable featured rack, category scenes, center image zoom) and avoid fake 3D store gimmicks. Use CSS depth and transforms by default rather than heavy WebGL. All colors and compositions are proposed, not approved. Source inspiration: Shopify modern retail POS (https://www.shopify.com/ae/blog/shopify-pos-design-update), Material adaptive layout (https://developer.android.com/codelabs/adaptive-material-guidance). This is a forward-looking concept, not a prediction of actual 2027 trends.

## Route coverage (verified from signaturePage951 and shell in app.js)
| Route / surface | Proposed interaction |
| --- | --- |
| admin | Store pulse: prioritized operational exceptions, role-authorized task shortcuts, compact overview |
| dashboard | Owner daily brief: recorded revenue, expenses and margins with expandable evidence |
| smart | Action queue: explainable recommendations with confidence/evidence, preview-only actions |
| lookup | Scan-first console: one scanner, instant approved result, reference matches only when needed |
| catalog / products | Stable three-product gallery, continuous category shelves, contextual owner management |
| checkout | Fast register, dedicated cart, scan/add feedback and optional adaptive Rush mode |
| gcash | Evidence-first payment desk; matched/unclaimed/claimed/review results with explicit claims |
| inventory | Category stockroom, real photos, quantity and subtle status, ledger on demand |
| discoveries | Receiving-style review inbox, compare evidence and match/merge before approval |
| pricing | Product-focused pricing studio, cost/price/margin preview, explicit owner save |
| receipts | Capture, review, history; receipt document beside extracted lines on desktop |
| suppliers | Directory-first supplier identity, recent receipts and purchase history |
| compare | Linked product/supplier comparison, unit-cost and pack-size evidence, sticky labels |
| sales | Daily timeline and chart with drill-down to existing records |
| transactions | Searchable receipt journal with filters and explicit existing transaction actions |
| team | Real staff profiles, roles and access details with existing authorization |
| profile | Identity, theme, device, offline, security and maintenance settings grouped by task |
| login | Minimal branded entry, clear status and role entry, existing auth |
| bundles / basket | Secondary catalog flow: contextual composition and existing preview rules |
| dialogs / navigation | Shared product detail sheet, desktop inspector, role-based dock and rail |

## Acceptance
AC-01 Every existing authorized route and embedded flow remains reachable; no duplicated or removed required actions.
AC-02 At 360/390/440 CSS px, tablet, 1280/1440 desktop, both themes: no horizontal page overflow, clipped essentials, overlap, layout jump or inaccessible controls. Distinct desktop pane structure and mobile flow; touch targets >=44 CSS px, text contrast >=4.5:1 for normal text (WCAG AA target).
AC-03 Rack stays the same width and height during swipes across short/long names and categories; center is larger, neighbors around 82–88% of center; real image containment.
AC-04 Motion is interruptible, honors reduced motion, never delays payments or scanning; target 60fps on capable devices, measure rather than claim. No runtime network dependency for core UI; avoid heavy 3D.
AC-05 Existing auth, RLS, stock, pricing, receipts, GCash duplicate checks, locks, offline data and photo queue unchanged. New recommendations preview-only.
AC-06 Compare same-data/same-theme screenshots of each module, with actual user review separate from automated browser testing; mark missing physical/authenticated evidence.
AC-07 Existing regression suite passes. Release number is not proof of feature completion; deployment verified separately.
AC-08 Proposals prioritize clarity and reduced steps; preserve full names/details in accessible detail views, use empty/loading/error/offline states without fake data.

## Non-goals
No new paid service, database changes, autonomous financial actions, invented photos or stock, or bulk rewrite of working transaction logic. Owner authorized implementation on 2026-12-12. Final visual acceptance remains separate.
