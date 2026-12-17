---
version: alpha
name: Johairah's AURA Evolution 2027
description: Futuristic spatial retail with adaptive density and purposeful 2.5D motion.
colors:
  primary: "#B21F2D"
  on-primary: "#FFFFFE"
  secondary: "#525459"
  tertiary: "#841B27"
  neutral: "#F7F7F7"
  surface: "#FFFFFF"
  on-surface: "#1D1F21"
  surface-well: "#EDEDEF"
  border: "#D4D5D8"
  selected: "#F9E7E9"
  stage: "#F0F0F2"
  stage-edge: "#B1B2B7"
  navigation: "#F1F1F3"
  dark-primary: "#FF8792"
  dark-on-primary: "#211316"
  dark-secondary: "#CBCCD1"
  dark-tertiary: "#FFADB6"
  dark-neutral: "#18191B"
  dark-surface: "#222326"
  dark-on-surface: "#F6F6F7"
  dark-surface-well: "#2E2F33"
  dark-border: "#525357"
  dark-selected: "#492B31"
  dark-stage: "#292A2E"
  dark-stage-edge: "#717278"
  dark-navigation: "#1E1F21"
typography:
  headline-lg:
    fontFamily: system-ui
    fontSize: 2rem
    fontWeight: 760
    lineHeight: 1.1
    letterSpacing: -0.045em
  headline-md:
    fontFamily: system-ui
    fontSize: 1.5rem
    fontWeight: 700
    lineHeight: 1.2
  body-md:
    fontFamily: system-ui
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.5
  label-md:
    fontFamily: system-ui
    fontSize: 0.875rem
    fontWeight: 600
    lineHeight: 1.3
  label-sm:
    fontFamily: system-ui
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
---
# AURA Evolution 2027

## Overview
A cohesive futuristic retail environment, not a generic dashboard. Owner and Staff perform real tasks with authentic product photography, restrained spatial depth and a clear primary action. The approved visual direction is futuristic, adaptive motion and density, realistic 2.5D. This file is the durable design source for new UI work, not evidence that all V1050 milestones are done.

## Colors
Use ice and obsidian as light/dark canvases; teal and aurora for active controls. Champagne accents are sparse. Preserve category-specific atmospheres such as Baby Care, Coffee and Drinks. Semantic warning, fraud, low-stock and success states need explicit labels rather than color alone. Use the matching on-color; normal text contrast target 4.5:1. Runtime shell tokens map to --rb-canvas, --rb-paper, --rb-well, --rb-ink, --rb-muted, --rb-rule, --rb-accent, --rb-on, --rb-active, --rb-stage, --rb-stage-edge and --rb-nav.

## Typography
Use the native system font stack, clear headings and tabular figures for prices, totals and quantities. Scale headings with viewport width; wrap long product names instead of clipping controls. Never hide critical prices or payment states.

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

### V1032 Tidal theme

The supplied teal references supersede the V1031 palette. Use deep teal for strong ink and focused actions, cool near-white for reading in Light, and layered petrol tones in Dark. Aqua belongs on active controls and focus indicators, not every surface. Copper is an identity detail on the portrait ID, not a second interface accent. Keep claim and duplicate colors, product packaging, and photo locks independent of the theme.

### V1033 three-color foundation

The selected palette supersedes the pale V1032 Light preview. Slate teal (#274D60), deep teal (#032F30), and active teal (#0A7075) are physical surfaces in both modes. Use white and soft aqua for text or focus, with a separate high-contrast active control pair. Keep surface shapes, spacing and product identity intact; neither mode uses an icy page background.

### V1034 logo-derived palette

This replaces the rejected teal previews. The existing bread mark supplies crust brown #B21F2D, wheat #FFADB6 and bread cream #FF8792. Flour-paper Light and roasted-coffee Dark share that visual identity but use independent contrast pairs. Use warm off-white or deep brown for working surfaces, wheat for display highlights, and a single prominent action per group. GCash outcome colors remain semantic and independent. The photo, badge, layout and workflow stay intact.

### V1035 red and graphite

The red campaign reference supersedes the brown theme. Keep white and near-white paper in Light and graphite layers in Dark. Use #B21F2D for important action fills, independent high-contrast text in both themes, and red lighting below the charcoal featured product stage. Product art, logo artwork, navigation and transaction status semantics retain their roles.
