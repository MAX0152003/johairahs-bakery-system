# AURA release acceptance
This is a preview checklist, not a V1050 completion claim. Do not test write workflows against the production store database.

## Verified predecessor
The integrated V1005 drawer preview `d4056c8226f0e619df2936a35dccb8dfce5d4a39` was READY on Vercel. Its ancestry includes navigation / responsiveness and photo evidence `f9722b3`, checkout/tablet `da9cf65`, photo safety `a612f28`, receiving `99e83e7`, GCash `513213a`, aisle `fc98be5`, offline `18665f1`, and keyboard drawer `d4056c8`. Verified predecessor evidence includes 84 shell combinations and 126 synthetic loaded render combinations. Milestone, physical-device and catalog-pixel acceptance are not inferred from those counts.

## Run the acceptance check
In a clean checkout of the candidate, run `npm install --package-lock=false --no-audit --no-fund` and `npm run qa:release-candidate`. This builds and tests the actual app entry on loopback, using separate simulated signed-in Owner and Staff browser contexts. All outside requests and same-origin API endpoints are blocked. Do not enter production credentials. Look for both `AURA signed-in fixture owner passed` and `AURA signed-in fixture staff passed`. These cover Owner receiving context/cancel, restricted Staff routes, approved barcode through Staff cart, blocked underpaid cash, and one mock cashier call. GCash cases and receipt-post duplicate handling are exercised in separate simulated browser fixtures. This does not establish real authentication, database policy, payment safety, or physical-device compatibility.

## Isolated PostgreSQL check (optional)
From the candidate repository root on a shell with Node.js and npm:

```sh
(
  set -eu
  deps="$(mktemp -d)"
  trap 'rm -rf "$deps"' EXIT
  npm install --prefix "$deps" --cache "$deps/npm-cache" --no-audit --no-fund @electric-sql/pglite@0.6.3
  env -i PATH="$PATH" node scripts/aura-isolated-db.mjs "$deps"
)
```

The dependency installation downloads one pinned package into scratch storage. The QA process itself needs no network, credentials, persistent database, or ports. It applies the checked-in base and explicit legacy prerequisites, including checkout V62/V62d and the GCash chain V103–V123, then the dated GCash SQL through V168. The mixed 20261206123000 migration's GCash statements are applied up to the exact catalog-merge boundary; its data-dependent merge is deliberately not executed. The local-only cron stub does not schedule or execute anything and does not change production migrations.

Expect `PASS isolated PostgreSQL SQL: receiving, checkout, simulated roles, and GCash RPC evidence/replay`. This exercises the actual SQL functions: receiving posts once and rejects replay, Staff cannot post or view supplier costs, cash rejects underpayment and stale prices, checkout replay does not double-deduct stock, and GCash distinguishes conflicting, unverified, matched, and previously claimed evidence using synthetic receipts. This lane stubs JWT claims, Storage, and cron. It does not verify real Supabase Auth, Storage policies, scheduled jobs, the complete migration history, payment release authorization, deployed data, or physical devices.

A fresh Supabase installation is not yet a drop-in staging environment: the first dated GCash migration references tables defined outside the dated migration directory, and the mixed catalog merge expects deployed records. For authenticated acceptance, first validate an isolated backend bootstrap against synthetic data and verify that app/API endpoints are loopback-only or otherwise isolated from production. Stop if the bootstrap would require copying real store data.

## Before production
1. Provision a separate test backend and owner/staff fixture accounts, with synthetic products and receipts only. In the test preview make sure the verified project identifier differs from production. If that cannot be confirmed, stop before any workflow that changes data. Never use actual customer receipts or send money.
2. **Windows:** sign in as Owner and Staff separately. Verify routes and keyboard behavior, scan/manual entry fallback, and one mocked checkout using fixture cash. A wrong-role surface or duplicate write stops release.
3. **Tablet:** test portrait/landscape inventory scrolling. Review a synthetic receipt, cancel, confirm stock is unchanged, then post the fixture once and verify exact resulting units.
4. **Phone:** exercise camera permission, scan/manual fallback, offline cache/current lookup, GCash mismatch/duplicate and matched evidence, and synthetic offline cash replay after reconnect. Never release cash; stop if any physical or account evidence is ambiguous.
5. Review the staged photo candidates versus originals in Light and Dark for white packaging, genuine marks, identity, clipping, and halos. Never replace protected or uncertain originals. The review UI is not catalog-wide pixel proof.
6. Record device/browser, role, commit, timestamp, expected vs observed behavior and screenshot or test receipt identifier where safe. Confirm all still-open scope in tasks.md with evidence. Production promotion is separate and only after sign-off.
