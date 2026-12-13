---
version: alpha
name: Johairah's AURA Evolution 2027
description: Futuristic spatial retail with adaptive density and purposeful 2.5D motion.
colors:
  primary: "#00665B"
  on-primary: "#FFFFFF"
  secondary: "#425F58"
  tertiary: "#8D6536"
  neutral: "#F1F5F3"
  surface: "#FBFDFC"
  on-surface: "#142E2A"
  surface-well: "#E1EBE7"
  border: "#C4D6CF"
  selected: "#D6EBE4"
  stage: "#DBECE5"
  stage-edge: "#8BAEA1"
  navigation: "#EDF4F0"
  dark-primary: "#9CE5D3"
  dark-on-primary: "#142E2A"
  dark-secondary: "#B4CDC6"
  dark-tertiary: "#D4B58B"
  dark-neutral: "#101B1C"
  dark-surface: "#192A2B"
  dark-on-surface: "#EEF8F4"
  dark-surface-well: "#233738"
  dark-border: "#3B5754"
  dark-selected: "#284541"
  dark-stage: "#203D37"
  dark-stage-edge: "#608E80"
  dark-navigation: "#152725"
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

### Receiving approval
At review, show one primary entry to posting. The final dialog names the supplier and invoice and shows the verified line count, sellable units and total on the same screen. A prior posted invoice requires an explicit separate-purchase acknowledgement. Escape and Cancel never post. Keep the review action reachable on small screens without covering receipt evidence or the dock.

### GCash receipt decision
Show what to do next above the receipt detail. Duplicates and conflicting evidence override a positive receiving flag in the visual verdict. Label the receipt amount and server-reported amount separately; unavailable values remain unavailable. Preserve accessible evidence and transaction history disclosures and existing claim safeguards.

### Catalog aisle focus
The existing aisle selector, feature-stage light and product caption reflect the same focused merchandise on touch and keyboard. Each aisle uses the established category color family; Baby Care uses lilac rather than generic green. Preserve fixed stage dimensions and one existing Details action. Keep price and numeric stock in the same reserved row; unknown stock stays hidden.

### TUFT-inspired showroom
Use a shallow merchandise orbit on the featured catalog stage: enlarged center product and quieter neighbors, a subtle Johairah’s wordmark, and bounded category light. This is a local styling treatment, not a new page or motion requirement. The optional product lens enlarges the displayed approved photo without editing it, offers touch and keyboard navigation, and returns focus on dismissal. Retain direct Details, category access, fixed stage height and the checkout layout.

### Offline lookups
Keep the current query when the network drops and show only the device’s saved evidence for that search. Distinguish saved public prices from fresh references, and show a clear no-saved-result state. The readiness summary counts the photo currently selected for each active catalog product, not an unrelated previous URL.

### Mobile menu navigation
The drawer receives visible keyboard focus while open; Tab stays within it and Escape or Close restores the menu trigger. The query may consume the first Escape to clear it. Offline-only restrictions stay visible beside affected actions; allowed routes and the dock’s safe-area footprint remain unchanged.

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

### TUFT-inspired workspaces
The showroom's bakery-paper material and editorial heading extend to the existing sidebar, dock, sign-in and all authorized screens. Use the runtime --tuft-linen, --tuft-surface, --tuft-edge, --tuft-type, --tuft-pine and --tuft-on tokens for neutral surfaces only. Use the curved interactive rack only for browsing and close inspection. Use short, flat, obvious interaction paths at the cashier and verification counter; use a paper-rim workbench for receiving and quiet ruled data surfaces for operational views. Do not copy the showroom lens or add decorative motion to consequential forms, statuses or record actions.

### Audit acceptance: legible and reachable
Pair complete foreground/background tokens on default, hover and focus states. Audit rendered ordinary text at 4.5:1, especially totals and primary button labels in both themes. At phone widths scan/search and one direct cashier path come before optional held baskets; fixed navigation must not obstruct receipt actions or focused controls. Keep intentional local scroll areas keyboard-operable. Remove duplicate compact-screen shortcuts only if the same roles still have a direct dock and sidebar route.

### GCash claim verdict
Use a focused, high-contrast result with claim status, incoming funds, and the next safe action above optional evidence. Reserve the blocked variant for duplicates or server-flagged/conflicting receipts, with distinct words for each. A repeat claim is not fraud. An unverified payment is not claimable automatically, and a recorded claim is not proof of funds. Never use the receipt amount as the headline or change authoritative claim permissions through presentation.

### Station Floor wayfinding
A spatial map groups destinations by task, not by technical feature. It inherits the user's actual workspace and offline permissions. Selecting a zone changes the task list, selecting a station updates the details, and a single Open button confirms navigation. The same labels and area marks carry into the sidebar, dock and compact mast. The map uses spatial depth only in navigation and never overlays an active modal, scan, or receipt action. Keep a text route through the existing sidebar and preserve its keyboard controls. No paid assets are required.
