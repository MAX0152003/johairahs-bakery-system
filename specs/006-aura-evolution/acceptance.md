# AURA release acceptance
This is a preview checklist, not a V1050 completion claim. Do not test write workflows against the production store database.

## Verified predecessor
The integrated V1005 drawer preview `d4056c8226f0e619df2936a35dccb8dfce5d4a39` was READY on Vercel. Its ancestry includes navigation / responsiveness and photo evidence `f9722b3`, checkout/tablet `da9cf65`, photo safety `a612f28`, receiving `99e83e7`, GCash `513213a`, aisle `fc98be5`, offline `18665f1`, and keyboard drawer `d4056c8`. Verified predecessor evidence includes 84 shell combinations and 126 synthetic loaded render combinations. Milestone, physical-device and catalog-pixel acceptance are not inferred from those counts.

## Run the acceptance check
In a clean checkout of the candidate, run `npm install --package-lock=false --no-audit --no-fund` and `npm run qa:release-candidate`. This builds and tests the actual app entry on loopback, using separate simulated signed-in Owner and Staff browser contexts. All outside requests and same-origin API endpoints are blocked. Do not enter production credentials. Look for both `AURA signed-in fixture owner passed` and `AURA signed-in fixture staff passed`. These cover Owner receiving context/cancel, restricted Staff routes, approved barcode through Staff cart, blocked underpaid cash, and one mock cashier call. GCash cases and receipt-post duplicate handling are exercised in separate simulated browser fixtures. This does not establish real authentication, database policy, payment safety, or physical-device compatibility.

## Before production
1. Provision a separate test backend and owner/staff fixture accounts, with synthetic products and receipts only. In the test preview make sure the verified project identifier differs from production. If that cannot be confirmed, stop before any workflow that changes data. Never use actual customer receipts or send money.
2. **Windows:** sign in as Owner and Staff separately. Verify routes and keyboard behavior, scan/manual entry fallback, and one mocked checkout using fixture cash. A wrong-role surface or duplicate write stops release.
3. **Tablet:** test portrait/landscape inventory scrolling. Review a synthetic receipt, cancel, confirm stock is unchanged, then post the fixture once and verify exact resulting units.
4. **Phone:** exercise camera permission, scan/manual fallback, offline cache/current lookup, GCash mismatch/duplicate and matched evidence, and synthetic offline cash replay after reconnect. Never release cash; stop if any physical or account evidence is ambiguous.
5. Review the staged photo candidates versus originals in Light and Dark for white packaging, genuine marks, identity, clipping, and halos. Never replace protected or uncertain originals. The review UI is not catalog-wide pixel proof.
6. Record device/browser, role, commit, timestamp, expected vs observed behavior and screenshot or test receipt identifier where safe. Confirm all still-open scope in tasks.md with evidence. Production promotion is separate and only after sign-off.
