# Gemini 3.5 Flash-Lite product search setup

**App:** https://johairahs-bakery-system.vercel.app  
**Supabase project:** `zeofwszebbvfiemrafjp`  
**Function:** `product-search` (requires an active Owner/Staff Supabase session).

## 1. Get your Gemini API key

1. Sign in at https://aistudio.google.com/apikey with the Google account you will use for the bakery.
2. Choose **Create API key**, select/create the Google Cloud project, and copy the key.
3. Review the model's Search Grounding access, quotas, and pricing: https://ai.google.dev/gemini-api/docs/pricing . For Gemini 3.x, Search Grounding is unavailable on the free API tier; an eligible paid API project is required. The paid plan may include a monthly search allowance.
4. Do not put the key in the chat, browser, GitHub, Vercel public variables, or `config.js`.

## 2. Configure your Supabase secret (UI method)

In https://supabase.com/dashboard/project/zeofwszebbvfiemrafjp/functions , open **Secrets** and create `GEMINI_API_KEY` with the key value. The `product-search` function reads it at runtime using `Deno.env.get('GEMINI_API_KEY')`. Without a second setting, it performs basic visual/text identification **without** Google's live Search Grounding tool. Ordinary public catalog/reference searches continue separately.

## 3. Configure from Supabase CLI

Install the Supabase CLI (https://supabase.com/docs/guides/cli/getting-started) and run these commands **from the repository root**:

```bash
supabase login
supabase link --project-ref zeofwszebbvfiemrafjp
# Set the secret from your local terminal. Do not commit .env.gemini.
supabase secrets set GEMINI_API_KEY='YOUR_KEY_FROM_GOOGLE_AI_STUDIO' --project-ref zeofwszebbvfiemrafjp
supabase functions deploy product-search --project-ref zeofwszebbvfiemrafjp
```

### Optional: enable Google Search Grounding only after billing is active

First enable an eligible paid Gemini API project in Google AI Studio (https://aistudio.google.com/apikey), then set:

```bash
supabase secrets set GEMINI_GROUNDING_ENABLED=true --project-ref zeofwszebbvfiemrafjp
```

To turn off Grounding again (for example when running on the free tier), use:

```bash
supabase secrets set GEMINI_GROUNDING_ENABLED=false --project-ref zeofwszebbvfiemrafjp
```

The Edge Function defaults to **off** if the setting is absent. On a Grounding-specific HTTP 400, 403, or 429, it retries identification once without the search tool. If Google also blocks the no-search request, check your **Gemini API project's** eligibility/billing rather than changing Vercel settings.

The rate-limit migration (`supabase/v11_gemini_search_quota.sql`) is already applied to the connected database. Do not blindly re-run migrations against this live project. For a new database, migrate schema and functions before deploying.

Optional custom production domain:

```bash
supabase secrets set ALLOWED_ORIGINS='https://your-custom-domain.ph' --project-ref zeofwszebbvfiemrafjp
```

The default allowlist already includes the current `johairahs-bakery-system.vercel.app` and previous `johairahs-bakery-mvp.vercel.app` domains.

## 4. Vercel settings

**No Gemini key belongs in Vercel.** The static `index.html` imports `/gemini-lookup.js`, which calls the authenticated Supabase Edge Function. Existing `config.js` already contains only the project's public Supabase URL and publishable key. For this exact static version, no new Vercel environment variables are required.

If you later migrate to a Vite build, put `VITE_SUPABASE_URL=https://zeofwszebbvfiemrafjp.supabase.co` and `VITE_SUPABASE_PUBLISHABLE_KEY=<your public key>` into Vercel Environment Variables and change your build to read them. Do **not** set a `VITE_GEMINI_API_KEY` or `NEXT_PUBLIC_GEMINI_API_KEY`: both would expose the secret to users.

App domain: https://johairahs-bakery-system.vercel.app  
Supabase function URL: https://zeofwszebbvfiemrafjp.supabase.co/functions/v1/product-search

## 5. Test the user workflow

1. Sign into the bakery app with an active Owner or Staff account.
2. Open **Price Lookup**.
3. Type a product name and click **Search** to request an AI summary. Ordinary catalog/public search continues separately; for missing-catalog searches, Gemini also runs automatically after a short typing pause, subject to per-user quota.
4. Click the camera icon in the search field to take or upload a photo. The app compresses it to JPG, previews it, and sends it to the same Edge Function.
5. Review the AI identification summary. Google-grounded store links appear only after Grounding is enabled on an eligible billing plan. Verify package size, source date and actual price. External estimates never become Owner-approved selling prices.

### JSON request

```json
{
  "query": "Lucky Me pancit canton original 60g",
  "imageBase64": "OPTIONAL_RAW_BASE64_ONLY_NO_DATA_URL_PREFIX",
  "mimeType": "image/jpeg"
}
```

### JSON response

```json
{
  "model": "gemini-3.5-flash-lite",
  "text": "PRODUCT: ...\nBRAND / MODEL: ...\nSIZE: ...\nPHP PRICE: ...\n3 KEY SPECS: ...",
  "groundingChunks": [],
  "groundingMetadata": {"groundingChunks": []},
  "sources": [],
  "grounded": false,
  "warning": "AI identification only. Live Google Search is off; Google-grounded prices and store links are unavailable.",
  "disclaimer": "AI/web reference only; not a Johairah's approved price. Verify item, size, and source date."
}
```

`groundingChunks` may be empty when the model does not perform/search grounding or Google returns no citation. In that case, the UI explicitly says the AI summary is not source-verified.

### Limits and troubleshooting

- Authenticated users only; database RPC allows 12 searches per user per rolling hour and 200 total per rolling 24 hours. Billing limits in Google AI Studio are also recommended.
- CORS `OPTIONS` is supported for the specified bakery site origins; authenticated user JWT and Supabase `apikey` are sent by `supabase.functions.invoke()`.
- `503` means missing Gemini secret or provider issue; `429` means application quota or Google API quota/billing limit; `401` requires signing in again.
- Camera recognition depends on photo quality, packaging visibility, Gemini model availability and coverage. Neither a Gemini suggestion nor Google snippet proves a specific retailer has stock or that a price is current.
- Images are transmitted to Google's Gemini service for analysis when the user selects a photo; do not photograph customer data or sensitive personal information.