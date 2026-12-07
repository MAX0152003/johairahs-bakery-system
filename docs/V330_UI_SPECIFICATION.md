# Johairah's Bakery — Studio 2027 / V330
## 1. Design direction
Light-only neutral retail interface. White surfaces, graphite controls, silver grouping, green reserved for approved prices and success; amber for review, red for conflicts. No brown palette or dark-mode option.
## 2. Design system
System type; page title 20–30px, section 18–19px, body 14px, metadata 11–12px, price 20–44px tabular. 8–16px spacing, 16–26px radius, restrained elevation. Keep full transaction references readable. Minimum 44px control target where practical.
## 3. Navigation
Monochrome drawer, two-line toggle, selected white row, workspace switch only in drawer, desktop collapse and mobile/tablet drawer. Floating bottom dock uses an icon highlight. Keep existing permission checks, back/scroll and offline navigation.
## 4. Dashboards
Admin metrics first: products, reviews, drafts, low stock; quick actions, priorities and recent stored sales/receipts. AI diagnostics remain expandable. Owner has sales hero, profit, stock value, refunds, GCash summary and recent stored activity. Never animate fictitious financial totals.
## 5. Catalog
Image-first gallery, large contained product photos, name/size/approved price, sticky filters, categories and list/grid. Tap tile to manage. No archive/delete on cards; no show-more gating. Preserve exact packaging, owner image locks, cached original images.
## 6. Manage Product
Photo and identity header, section shortcuts Details/Price/Photo/Actions, single scrollable form, fixed Save button. Keep required SKU/barcode validation, source price and future-sale rules. Contextual archive/restore/remove only with existing confirmations.
## 7. Lookup
Search command, scan and saved scans, short approved result list, separate public reference group collapses only when approved matches exist. Keep unverified indication. Bounded loading effect reflects actual network request. Voice input is not introduced in this release.
## 8. Scanners and crop
Camera corner guides, shutter/dock, ready-state scan beam and actual added-item feedback. Manual barcode retained. Receipt editor has enlarged canvas, cached rotated base, frame-coalesced crop updates, Auto crop, rotate, reset, original and apply. Keep local OCR and original image; no private receipt transmission.
## 9. GCash
Separate capture from transaction details, prominent scan/upload, large amount and color-coded verified/claimed/unclaimed/conflict result. Never imply funds received from OCR alone. Claim protection and receipt warnings retained.
## 10. Motion
160ms page entry, 220ms dialogs, 100–140ms interaction/image feedback; native navigation transitions with instant fallback. Motion Off and OS reduced-motion honored. No new animation framework.
## 11. Effects
One-time image arrival, bounded loading shimmer, transient ready-state beam, feedback on actual scanner success. Do not block navigation, hide cached content, or use endless decorative effects.
## 12. UX
Sticky catalog controls, fewer labels, responsive single-column mobile and split desktop, landscape height handling, focus containment for custom manager and scanner. No new paid services.
## 13. Other modules
Product review: compact existing expansion/approval; receipts: grouped capture; inventory and sales: scroll-safe tables; profile: motion and text-size options. Cashier, pricing, suppliers, team and reports inherit shared design with workflows preserved. These are refinements, not complete new implementations.
## 14. V314–V330 roadmap coverage
V314 neutral tokens; V315 navigation; V316 bento metrics/activity; V317 gallery; V318 manager sections; V319 lookup; V320 camera feedback; V321 crop responsiveness; V322 GCash capture/form; V323 motion helpers; V324 press interactions; V325 bounded loading indicator; V326 image presentation; V327 responsive rules; V328 focus/reduced motion; V329 consistency; V330 checks/deployment. Animated counters, voice search and full physical-device QA remain outside the completed changes.
## 15. Acceptance criteria
Test 320/390/768/1024/1440px widths, portrait/landscape, large text, reduced motion, keyboard traversal, actual product photo and barcode, receipt crop/rotation, safe GCash verification, archive/restore, owner/staff access, offline reload and reconnect. Benchmark actual OCR and interaction latency. These are acceptance targets rather than completed device-test claims.
## Screen concepts
Open /design-preview-v330.html for independent interactive sample screens. Fictional data only, no authentication, camera, payment, AI or database connection.
