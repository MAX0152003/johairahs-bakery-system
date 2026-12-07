# V550 engineering candidate — source-revision media lifecycle

- V524–530: source coordinate/color/alpha validation; sensitive opaque sources retained; explicit photo revision; legacy previews marked for one-time review rather than automatically declared verified.
- V531–535: stable Cache Storage names; IndexedDB metadata, original bytes and optional local derivative mirror; local service-worker response; owner-only cloud manifest and upload with 350 KB individual/64 MB manifest budget, SHA-256 restore validation.
- V536–540: reuse local previews before rendering, unchanged catalog signature suppression, selective realtime tile replacement, bounded image workers, no repeating forced quality refresh.
- V541–545: full-catalog incremental inspection, terminal failure after three attempts, explicit retry for unresolved photos, non-destructive review-only statuses, cloud recovery and reporting.
- V546–550: synthetic pixel and storage persistence tests, actual renderer contrast tests, database permission introspection, live catalog inventory read-only audit.

Acceptance limitations: physical-device timings, real catalog photo quality inspection and actual owner cloud upload/restore not yet measured; no semantic product identity claim from pixel checks; white-on-white segmentation is uncertain, preserve source; browser storage may be evicted; existing V523 accepted previews require one-time revalidation; full system-wide QA/permissions and authenticated transaction workflows require isolated account fixtures. Never claim 100% acceptance without evidence.
