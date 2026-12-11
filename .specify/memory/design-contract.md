# Persistent design contract
Status: living requirements; acceptance requires evidence, not a version number.

## Visual language
- Premium editorial retail, coherent colors and typography, fewer rectangular boxes and decorative dividers. Use real merchandise and useful physical metaphors rather than generic cards.
- Catalog: one featured rack above Shop aisles, no redundant Rack control, swipeable products/categories, constant outer dimensions, center image larger than side images; preserve packaging proportions and category-colored stages. Avoid accidental sidebar swipe conflicts.
- Checkout: cashier counter, contained merchandise and readable prices, cart feedback, next-cart transition where supported; speed and reliability take priority. Optional scanner sound, adaptive Rush Mode.
- Receiving: capture and draft, verify sellable units, post only after approval; delivery/receiving desk metaphor. Supplier directory: real supplier identities and purchase histories, not a KPI wall.
- Inventory: stockroom/shelf visualization with actual product photos, restrained status accents, no wall of red/pink squares; quantities and stock adjustment accessible.
- Price lookup: scanner/computer station; GCash: verification counter, no false confirmation; Team: staff identity/profile imagery; Admin and other operations: same coherent visual grammar with domain-specific hierarchy.
- Use progressive disclosure, clear primary action, restrained motion, touch targets at least 44 CSS px where feasible, visible focus, no text/image overlap or horizontal page overflow.
- Distinct desktop and mobile compositions, Light/Dark/Auto contrast, reduced-motion fallback. Keep perfect approved images locked and do not alter source files in cosmetic work.

## What “premium” means in a spec
Name the existing visual defect, target composition, content priority, interaction, responsive behavior and what will be removed. Attach or reference the user's latest screenshot or reference video when available. Compare before and after at the same viewport, same theme, same data. Record absent references or unavailable screenshots; do not invent visual confirmation. A proposed measurable acceptance threshold is an engineering assumption until approved. No fake transaction, price, stock, or image quality claims.

## Evidence
Read docs/V950_REBIRTH.md, docs/LIVING_STORE_V871_V900.md and the actual source before modifying a module. Those documents describe historical releases, not proof of current deployed behavior.
