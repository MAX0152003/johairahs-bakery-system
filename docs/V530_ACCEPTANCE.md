# V530 roadmap acceptance — engineering checkpoint V522

No production catalog, payment or stock mutations are performed by these tests. This is not a completed physical-device or authenticated acceptance certificate.

| Phase | Engineering changes | Outstanding acceptance evidence |
|---|---|---|
| V484–490 | Image transparency, cache revision, account isolation, shell recovery | Inspect every actual catalog photo |
| V491–498 | Theme, compact layouts, scanner viewport and focus, accessibility | Physical camera/keyboard/rotation and all pages both themes |
| V499–506 | Barcode ambiguity, package evidence, OCR abstention, local AI diagnostics, reference safety | Live Gemini and representative receipt/photo corpus |
| V507–514 | Checkout preflight, cash check, archived cart removal, confirmed transaction response, cost coverage | Authenticated Owner/Staff approval, supplier posting, offline sales, GCash and reporting |
| V515–522 | Restricted versioned shell cache, shared financial evidence, offline snapshot consistency | Permission tests, multi-device sync, isolated backup/restore, deployment recovery |
| V523–530 | Automated regression coverage and device diagnostics | Remaining manual acceptance gates before claiming full V530 |

## Release gates
- Main quality, catalog QA, cross-browser, barcode and startup workflows pass for the release commit.
- Production deployment reports READY and the original domain serves the intended build.
- Physical iOS, Android, tablet and Windows checks must be recorded separately from browser emulation.
- No actual payment or store-record mutation just for testing. Use authorized isolated fixtures.
