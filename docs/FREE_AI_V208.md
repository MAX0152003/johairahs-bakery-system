# V208: zero-billing AI integration
Local barcode, OCR, semantic matching and catalog image engines remain automatic. BiRefNet (MIT model card, pinned revision) is an experimental desktop fallback after the smaller U²-Net model; it is restricted to devices reporting at least 8 GB memory, sufficient storage, no data saver, online and unlocked product images. Reject unsafe masks, preserve originals. MobileCLIP research weights are not approved for retail use; IS-Net AGPL licensing and MobileNet checkpoint license need review before distribution. Native ML Kit requires a native application, not this PWA.

The new public product typo/abbreviation suggestion route uses only a typed product query, never a receipt, customer details, image, inventory or prices. Existing legacy paid cloud routes remain hard disabled. No cloud key is assumed free. To activate each adapter, create a separate account/project that cannot bill (no billing, paid plan, payment method, auto-top-up or BYOK), then set the corresponding server-only variables and explicit NO_BILLING flag. Never use a key from a billed project. Remove the flag before upgrading a provider account. App-side counters are per process, not a global spending guarantee; the provider account's hard no-billing limit is the actual boundary. Never enable a provider that cannot enforce that boundary.

- OpenRouter: JHB_FREE_OPENROUTER_KEY, JHB_FREE_OPENROUTER_NO_BILLING=true; only openrouter/free, zero maximum token price.
- Gemini: JHB_FREE_GEMINI_KEY, JHB_FREE_GEMINI_NO_BILLING=true; free-tier project, no grounding.
- Groq: JHB_FREE_GROQ_KEY, JHB_FREE_GROQ_NO_BILLING=true; free plan; GPT-OSS and Qwen.
- Cloudflare: JHB_FREE_CLOUDFLARE_ACCOUNT, JHB_FREE_CLOUDFLARE_TOKEN, JHB_FREE_CLOUDFLARE_NO_BILLING=true; Workers Free only, never Workers Paid.
- Existing server SUPABASE_PUBLISHABLE_KEY or SUPABASE_ANON_KEY required for membership validation. Keep secrets in Vercel, never client code.

No cloud inference occurs without configuration. When free quota is exhausted or a model is removed, fall back to existing product lookup. Never substitute a paid model. AI suggestions are advisory and cannot change approved prices, package sizes or payment state.

December 7, 2026: Gemini adapter now pins gemini-3.5-flash-lite (standard inference, no grounding). Google documents free-tier input/output; availability and quota are account-specific. Keep billing disabled and explicitly activate only after confirming the free-tier project. Live credentials are not tested by synthetic CI.
