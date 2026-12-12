# AURA 2027 quiet UI source audit
Scope: shared shell and all 18 route renderers; source inspection, not authenticated screenshots or usage analytics. Evaluation criteria: task focus, hierarchy, redundancy, responsiveness, accessibility, motion and data safety. Prior design requires refinement; no measured user score.
| Area | Decision |
|---|---|
| Shell | Remove subtitle, footer, keyboard hint; hide duplicate department and mobile profile; map moved to advanced profile |
| Lookup | Remove repeat greeting and shortcut tiles; collapse quick searches |
| Catalog and products | Simplify rack/category/bundle/compare labels; hide decorative overlays; retain product counts, stage, search, photos, pricing and compare |
| Cashier | Short labels, speed disclosure; retain scanning, checkout, queue |
| GCash | Remove decorative symbol and duplicate warning; retain verification disclaimer and evidence |
| Admin | Compact greeting, secondary management shortcuts |
| Owner | Remove finance eyebrow, collapse shortcuts; preserve financial context |
| Smart | Remove decorative icon and generic description; preserve review and diagnostics |
| Inventory | Retain filters/shelf/ledger and stock states |
| Product review | Separate renderer, owner approval and photo evidence essential; further authenticated review required |
| Receiving | Remove step captions; preserve draft/post warning |
| Suppliers | Retain directory, contacts, create action |
| Comparison | Shorten cost/variant qualification |
| Pricing | Retain cost evidence and approval controls |
| Sales | Retain financial semantics, refund history |
| Staff transactions | Keep refund badge, remove repeated text |
| Team | Remove decorative invitation eyebrow, shorten policy |
| Profile | Backup disclosure, move map to Advanced tools, retain version and access |
| Login | Preserve security and setup |
## Verification
Run original full build plus quiet UI tests and 84 shell combinations verifying removal and mobile profile handling. No live records, photos or permissions altered. Usage frequency, full visual acceptance and all-device certification remain unverified.
