# Gemini 2.5 Flash + Google Search Grounding setup

**App:** https://johairahs-bakery-system.vercel.app  
**Supabase project:** `zeofwszebbvfiemrafjp`  
**Function:** `product-search` (requires an active Owner/Staff Supabase session).

## 1. Get your Gemini API key

1. Sign in at https://aistudio.google.com/apikey with the Google account you will use for the bakery.
2. Choose **Create API key**, select/create the Google Cloud project, and copy the key.
3. Review the model's Search Grounding access, quotas, and pricing: https://ai.google.dev/gemini-api/docs/pricing . Grounding may have free limits, paid overages, or account-level billing requirements.
4. Do not put the key in the chat, browser, GitHub, Vercel public variables, or `config.js`.

## 2. Configure your Supabase secret (UI method)

In https://supabase.com/dashboard/project/zeofwszebbvfiemrafjp/functions , open **Secrets** and create `GEMINI_API_KEY` with the key value. The `product-search` function reads it at runtime using `Deno.env.get('GEMINI_API_KEY')`.

## 3. Configure from Supabase CLI

Install the Supabase CLI (https://supabase.com/docs/guides/cli/getting-started) and run these commands **from the repository root**:

```bash
supabase login
supabase link --project-ref zeofwszebbvfiemrafjp
# Set the secret from your local terminal. Do not commit .env.gemini.
supabase secrets set GEMINI_API_KEY='YOUR_KEY_FROM_GOOGLE_AI_STUDIO' --project-ref zeofwszebbvfiemrafjp
supabase functions deploy product-search --project-ref zeofwszebbvfiemrafjp
```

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
5. Review the Gemini summary and clickable Google grounding source links, and verify the package size, currency, listing date, and actual price at checkout. External estimates never become Owner-approved selling prices.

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
  "model": "gemini-2.5-flash",
  "text": "PRODUCT: ...\nBRAND / MODEL: ...\nSIZE: ...\nPHP PRICE: ...\n3 KEY SPECS: ...",
  "groundingChunks": [{"web":{"title":"Retailer","uri":"https://..."}}],
  "groundingMetadata": {"groundingChunks": [{"web":{"title":"Retailer","uri":"https://..."}}]},
  "sources": [{"title":"Retailer","url":"https://..."}],
  "grounded": true,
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