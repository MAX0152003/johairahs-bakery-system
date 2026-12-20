# V1037 preview evidence

20 December 2026, Asia/Manila. Base commit `ac7d6365197a315d3767da3c15a71b15f50454a7` on main matched the active production deployment. The review target is the commit containing this record on `design/cinematic-store-2027`. A preview number identifies the cache and shell revision. It does not certify completion of the V1050 roadmap.

## Reproducible repository checks

Run `npm ci` followed by `npm run build` on Node 22 or newer. The build includes the four tests in `tests/cinema.test.mjs` and a Chromium regression in `scripts/browser-living-v900.cjs` that measures the whole showroom stage with short and long product names at 320, 390 and 440 pixels. The design linter reported zero errors and zero warnings. The bundled React components still emit nonfatal Vite warnings about their existing client directives.

## Additional local review

The assembled client ran on loopback in headless Chromium with mock sign-in and database responses, isolated sample records and local product assets. No credentials, customer transactions, real claims or supplier writes were used. The supplemental sweep and interaction checks were local review exercises, separate from the build.

- Compared screenshots of sign-in and all 18 work areas before and after the redesign. The sample account labels, stock, transactions and costs are test data.
- Loaded each view in light and dark at 320×640, 360×780, 390×844, 440×956, 768×1024, 820×1180, 1024×768, 1280×720, 1366×768, 1440×900, 1920×1080, 2560×1440, 844×390 and 956×440. Across 532 combinations there were no missing work areas, page-level horizontal overflow, uncaught page exceptions or horizontal overflows in the measured labels, counters and totals. Horizontal browsing and scrollable tables are intentional.
- Repeated all 56 Owner and Staff catalog combinations after the gallery correction. Checked 20 items at seven widths. Arrow keys and a simulated touch swipe changed the item while keeping the frame fixed and the side drawer closed.
- Exercised 11 interaction groups. These covered password visibility, Staff registration navigation and appearance, phone drawer, desktop sidebar and quick links, receipt draft retention across tabs, inventory ledger, supplier directory, lookup and clear, cart quantity changes, large text and motion settings, the single review queue, and the customer display with a synthetic unpaid cart and disconnect.
- Checked offline indicators and long names, missing, opaque and transparent photos at 320 pixels in both themes for lookup, cashier, catalog, inventory and pricing. Preserved approved photo sources and the product and offline data cache namespaces.
- The existing build also checked 84 shell combinations, 126 renderer combinations, large-text register layouts, reduced motion, supplier evidence, photo locks and synthetic GCash outcomes.

## Release boundaries

The customer display only mirrors an unpaid cart. A scan does not record a sale or a payment. These checks do not exercise live authentication, physical cameras, native installation, actual offline synchronization or a live payment. Verify those with authorized test accounts on target hardware before production acceptance. No migration, account change, paid dependency, image repair or production promotion is included.
