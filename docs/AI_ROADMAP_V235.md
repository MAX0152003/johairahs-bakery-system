# Consolidated V235 implementation
V225 coordinator: bounded server/client queues, priority, deduplication, success-only caching.
V226 shared knowledge: owner corrections with verified matching GTIN and pack; single-store active team read, owner write RLS. Local cached fallback. No historic bulk migration; only new qualifying corrections. Shared vectors remain local.
V227 local-first routing and cloud request prioritization; all AI suggestions still require existing evidence.
V228 existing automatic catalog audit plus shared corrected-name learning; no blind AI edits.
V229 circuit breaker/cooldown and explicit owner connection test; quota is process-local and provider free tier still limits aggregate.
V230 single concurrent client job, bounded queue, stale/account guard, save-data gate.
V231 registered free providers only; only Gemini credentials configured, no other provider activated.
V232 existing multimodal label fallback, image privacy boundary and stricter numeric query consistency. No new model added.
V233 forecast holdout diagnostic (simple mean baseline, not a production demand-model validation). Existing receipt, bakery and financial rules unchanged.
V234 synthetic tests and responsive browser smoke; real authenticated Gemini calls, device testing, cross-account RLS functional test and historical forecast accuracy remain to be verified.
V235 consolidated shell release. No price/stock/GCash changes. No autonomous training or unrestricted agency.
