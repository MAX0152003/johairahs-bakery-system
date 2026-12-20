---
version: alpha
name: Johairah's AURA Evolution 2027
description: Cinematic bakery retail with warm light, local typography and adaptive 2.5D motion.
colors:
  primary: "#6E4833"
  on-primary: "#FFF9F2"
  secondary: "#5D5951"
  tertiary: "#795335"
  neutral: "#F5F4F1"
  surface: "#FFFDF9"
  on-surface: "#252421"
  surface-well: "#ECEAE5"
  border: "#C8C1B7"
  selected: "#EEE2D7"
  stage: "#E6D6C1"
  stage-edge: "#A4866C"
  navigation: "#F3F1EC"
  dark-primary: "#E5BD9A"
  dark-on-primary: "#271B15"
  dark-secondary: "#C9C1B6"
  dark-tertiary: "#D7AC88"
  dark-neutral: "#181819"
  dark-surface: "#232324"
  dark-on-surface: "#F7F3ED"
  dark-surface-well: "#2A2A2C"
  dark-border: "#635C55"
  dark-selected: "#3D3028"
  dark-stage: "#49392E"
  dark-stage-edge: "#9B7D65"
  dark-navigation: "#202021"
  espresso: "#211E1B"
  cream: "#FFF8ED"
  honey: "#F3C890"
  entrance-action: "#35271F"
  dark-entrance-action: "#EDC49D"
typography:
  headline-lg:
    fontFamily: Fraunces
    fontSize: 2rem
    fontWeight: 520
    lineHeight: 1.1
    letterSpacing: -0.045em
  headline-md:
    fontFamily: Fraunces
    fontSize: 1.5rem
    fontWeight: 520
    lineHeight: 1.2
  body-md:
    fontFamily: DM Sans
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: DM Sans
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.3
  label-sm:
    fontFamily: DM Sans
    fontSize: 0.75rem
    fontWeight: 500
    lineHeight: 1.3
rounded:
  sm: 8px
  md: 13px
  lg: 18px
  xl: 24px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  touch: 44px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 44px
  button-primary-dark:
    backgroundColor: "{colors.dark-primary}"
    textColor: "{colors.dark-on-primary}"
    rounded: "{rounded.md}"
    height: 44px
  workspace:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    padding: "{spacing.md}"
  navigation-selected:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
  product-stage:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.xl}"
  entrance:
    backgroundColor: "{colors.entrance-action}"
    textColor: "{colors.on-primary}"
  entrance-dark:
    backgroundColor: "{colors.dark-entrance-action}"
    textColor: "{colors.dark-on-primary}"
  workspace-dark:
    backgroundColor: "{colors.dark-neutral}"
    textColor: "{colors.dark-on-surface}"
  workspace-nav:
    backgroundColor: "{colors.navigation}"
    textColor: "{colors.secondary}"
  workspace-nav-dark:
    backgroundColor: "{colors.dark-navigation}"
    textColor: "{colors.dark-secondary}"
  navigation-selected-dark:
    backgroundColor: "{colors.dark-selected}"
    textColor: "{colors.dark-primary}"
  register-total:
    backgroundColor: "{colors.espresso}"
    textColor: "{colors.cream}"
  register-amount:
    backgroundColor: "{colors.espresso}"
    textColor: "{colors.honey}"
  panel-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-on-surface}"
  secondary-action:
    backgroundColor: "{colors.surface-well}"
    textColor: "{colors.on-surface}"
  secondary-action-dark:
    backgroundColor: "{colors.dark-surface-well}"
    textColor: "{colors.dark-on-surface}"
  product-stage-dark:
    backgroundColor: "{colors.dark-stage}"
    textColor: "{colors.dark-on-surface}"
  product-edge:
    backgroundColor: "{colors.stage-edge}"
  product-edge-dark:
    backgroundColor: "{colors.dark-stage-edge}"
  divider:
    backgroundColor: "{colors.border}"
  divider-dark:
    backgroundColor: "{colors.dark-border}"
  cost-label-dark:
    backgroundColor: "{colors.dark-surface}"
    textColor: "{colors.dark-tertiary}"
---
# AURA Evolution 2027

## Overview
The entrance and daily overview establish the bakery identity. On working screens, prioritize an unobstructed product, the correct price and one clear action. Keep the approved adaptive density, restrained 2.5D depth and role separation. Track milestone acceptance separately.

## Colors
Use oat, cream and espresso for the two work surfaces and navigation. Reserve honey for highlights and use copper for selected controls. The cinema layer maps espresso, cream, honey and the entrance actions to --night, --cream, --honey and --entry-action. Preserve category-specific atmospheres such as Baby Care, Coffee and Drinks. Semantic warning, fraud, low-stock and success states need explicit labels rather than color alone. Use the matching on-color; normal text contrast target 4.5:1. Runtime shell tokens map to --rb-canvas, --rb-paper, --rb-well, --rb-ink, --rb-muted, --rb-rule, --rb-accent, --rb-on, --rb-active, --rb-stage, --rb-stage-edge and --rb-nav.

## Typography
Serve Fraunces locally for large headings, DM Sans for controls and body copy, and the Inter symbol subset for the peso sign. Use native fallbacks during loading. Use tabular figures for prices, totals and quantities. Scale headings with viewport width and wrap long product names. Never hide critical prices or payment states.

## Layout
Use full available workstation width with bounded task-specific columns, not a fixed global desktop max-width. Test 320, 360, 390, 440, 768, 820, 1024, 1280, 1366, 1440, 1920 and 2560 CSS px and landscape 844x390 and 956x440. Desktop sidebar, mobile dock, tablet adaptive workspace. Keep one safe-area reservation, local table scroll, visible focus and 44px targets where feasible. Avoid empty placeholder cards and duplicate navigation. Do not stretch sparse content or manufacture records just to fill space.

## Elevation & Depth
Use tonal layers, soft shadows only for real hierarchy and merchandise with verified transparency. Keep product stage geometry fixed during swipes; center photograph appears larger, side photographs smaller. Retain original aspect ratio and category backdrops. No heavy WebGL or invented packaging. Motion is adaptive: shared operational accents <=100ms, browsing accents <=260ms, existing gesture handling authoritative. Honor reduced motion, hidden documents, low-power modes and Rush Mode.

## Shapes
Use the shared radius scale. Avoid unnecessary boxes; tables and rows should be compact, with separators only for useful grouping. No square photo frames over genuine transparent product images.

## Components
Catalog: unified featured rack and swipeable aisles, inspector with actual photos, comparison and preview-only bundles. Cashier: fast scan/search, stable merchandise stage, cart and explicit checkout. Price lookup: barcode-first console. GCash: capture, extract, compare, then explicit claim; no simulated success. Inventory: visual shelf and precise stock ledger; unknown is not zero. Receiving: capture, review, post only after authorized verification. Supplier directory and comparison: actual posted unit costs. Pricing: only owner-approved final prices. Product review/photo lab: preserve approved originals, separate derivatives and safe rejection. Owner, Admin, Smart Operations and journals: actionable priorities and real data. Team: actual profile identity with role controls. Profile and login: accessible, secure, coherent themes. All interfaces must preserve offline, keyboard and touch interactions.

## Do's and Don'ts
- Do read this file, AGENTS.md, Spec Kit constitution, feedback ledger and active spec before editing.
- Do use original design adaptations from Motion, UI/UX Pro Max, 21st.dev and GetLayers; review licenses before importing code.
- Do keep business logic, role boundaries, approved photo locks, barcode identities and database records intact.
- Do use existing free-tier architecture, check actual device behavior and pass regressions before release.
- Don't add decorative controls, competing gesture listeners, paid services, fake records, or expensive runtime dependencies.
- Don't remove printed packaging, white lids or true product details; don't overwrite locked images.
- Don't claim visual approval, authenticated acceptance, all-device support, full AI activation or V1050 readiness without evidence.

## Quiet interface acceptance
One visible page title and one primary action per task; remove decorative subtitles, repeated logos and meaningless numbering. Preserve navigation, prices, verification, warnings, empty/error/loading states and accessible controls. Do not delete features based on assumed usage; move secondary features into named accessible disclosures or their natural module. Keep one small-screen access path when a duplicate is guaranteed. No usage telemetry is assumed. Authenticated visual and physical-device acceptance remain required.

## Release identity
Keep the HTML app-build, app-release-channel, root asset query versions, service-worker APP_BUILD and shell cache namespace synchronized. Preview build IDs are not milestone completion claims. Product photo and offline business-data caches must not be cleared for a cosmetic release.

### V1023 receipt decisions
Use a static, high-contrast green banner for a newly recorded claim and a red banner for a duplicate ("Already Claimed"). The label and instruction are required even without color. Keep payment verification separate, keep the receipt amount readable, and avoid decorative gates or flashing. The catalog groups owner photo actions under Photo tools and keeps the mobile rack compact without changing its size on swipe.

### V1024 receipt and profile essentials
Let camera and upload start receipt processing immediately. Keep Adjust crop as a recovery tool and preserve original receipt evidence. Use explicitly placed icon, text and close controls so historic grid rules cannot collapse the payment decision into a narrow column. Automated reading and checking do not record a new claim.

### V1025 keep the established forms
Keep the GCash receipt result structure and red/green meaning; refine spacing, emphasis and contrast instead of replacing the receipt. On My Profile retain the visible portrait badge face and remove the rail, clip and strap, not the identity card design.

### V1026 match the supplied reference compositions
Use an editorial product display with existing merchandise, a centered GCash decision above a separate dark receipt panel, and the original portrait badge proportions. The reference is visual only: do not invent balances, third-party receipts, confirmations or product records. Keep confirmation facts, keyboard and checkout behavior intact.

### V1027 detail polish
Keep the floating gallery, centered receipt result and portrait badge. Give receipt metadata compact aligned rows with icon anchors and retain the full evidence as an accessible disclosure. Keep new conflicts expanded. Preserve safety labels, all actions, focus order and the original profile silhouette.

### Latte palette (V1028)

Oat and cream support the work surfaces; espresso carries type, navigation accents, and the register total. Dark appearance uses roasted-coffee surfaces rather than green-gray. The profile badge retains its copper finish; account and payment status colors keep their distinct meanings.

### Profile and receipt capture (V1029)

The copper ID has no edit icon or interaction inside the card. Photo and profile editing stay adjacent, outside the card. The GCash Scan pane starts with capture actions, not a static ready banner. Receipt-specific progress and outcomes appear only after work starts, with existing verification and claim safeguards intact.

### Matching Catalog and GCash surfaces (V1030)

The reference palette is the common base, not an accent used only for product photos. In GCash, cream or espresso surfaces carry ordinary actions. Green and red are reserved for receipt outcomes. Scan and Upload are the top actions, with adjustment as an optional receipt detail. The Catalog inspector opens from the product itself and the gallery does not show a second browse control.

### V1031 neutral foundation

Paper and charcoal establish the app shell. Cognac is an accent, not a solid background on every operational surface. Warmth and depth remain in the merchandise stage and copper badge. Payment decisions retain their semantic colors.

### V1037 cinematic store preview

Use the original bakery still life for the entrance and daily summaries. Keep merchandise and user photos in their existing approved sources. Never use the entrance artwork as a product image. Use the named bakery layer for the new shell, with deliberate precedence over legacy rules. Keep the customer display independently readable in either appearance.

Group the Admin work queue beside common actions. Owner opens on sales and evidence. Staff can inspect an approved item directly from Price lookup. Put capture, review and history above the receipt form and keep its inputs mounted when switching views. Keep Staff estimates in Product review, with the pending count reachable from the catalog. Orient the customer screen around the unpaid total and a visible payment disclaimer.

Motion is optional. Leave swipe gestures with the existing rails. Limit the one-time entrance movement to 260 ms and pointer responses to 100 ms. Honor system and in-app motion preferences, reduced effects and touch-only devices.
