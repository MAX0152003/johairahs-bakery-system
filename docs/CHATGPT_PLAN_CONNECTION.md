# ChatGPT plan connection — integration checklist (Johairah's Bakery System)

## Current state
**Not yet connected.** The bakery's production GitHub repository is **private** and its app is a public website. OpenAI's **commercial website Sign in with ChatGPT** integration currently requires approval and an issued OAuth client ID. The separate, dynamic-registration **open-source client** flow is not interchangeable with the website flow: its callback is a local 127.0.0.1 listener, not a public hosted webpage. Do **not** use `client_id=dynamic_agent_client` for Johairah's hosted website.

The bakery's approved product database, camera scanner, offline-friendly local recognition, OCR, price-reference search, and Staff/Owner review flow remain free and unchanged.

## OpenAI access request (completed by the Owner)
Apply: https://openai.com/form/sign-in-with-chatgpt-interest/

Suggested truthful application details:
- Application: **Johairah's Bakery & Mini Store**.
- Type: **Private commercial web application for a small Philippine bakery and mini-store**.
- Public working URL: **https://johairahs-bakery-ai-preview.onrender.com**.
- Intended production URL: **https://johairahs-bakery-system.vercel.app**.
- GitHub project: **MAX0152003/johairahs-bakery-system** (private).
- User roles: **Owner** and **Staff**, with existing Supabase authentication and row-level authorization.
- Requested features: Opt-in account authorization and, if approved, ChatGPT plan-backed assistance for product label understanding, matching, source quality, and suggested catalog descriptions.
- Human decisions: **Owners alone approve prices, products and inventory changes.** The AI must never directly publish products or set prices.
- Billing: **No conventional OpenAI API billing**; allow only eligible, user-authorized ChatGPT plan usage if approved. Otherwise remain free-only.
- Privacy: Request the minimum scopes, secure user consent, no ChatGPT conversation access, no password collection.

## Configuration / callback planning (only after approval)
OpenAI must issue an **approved website client ID** and register exact callback URL(s):
- Render: `https://johairahs-bakery-ai-preview.onrender.com/auth/openai/callback`
- Vercel: `https://johairahs-bakery-system.vercel.app/auth/openai/callback`

**These paths are reserved examples, not operational endpoints today.** Do not add a live ChatGPT button until the full OAuth callback implementation is deployed, security-reviewed and tested.

Configure `OPENAI_SIWC_CLIENT_ID` as a **server environment variable** after approval. If OpenAI issues a confidential-client secret, store that in an encrypted secret manager; never put the secret in `config.js`, HTML, the GitHub repository or chat messages.

Required website authentication controls:
1. Authorization Code with PKCE/S256, a unique `state` and `nonce`, exact registered callback URI, CSRF protection and one-time server-side transaction storage.
2. Exchange the authorization code on the backend. Verify the OIDC ID token signature, issuer, audience, expiration and nonce using OpenAI's JWKS and a maintained JWT library.
3. Link the verified OpenAI `iss + sub + client_id` to the correct **already authenticated** Bakery Owner; never grant Owner or Staff privileges from OpenAI email alone.
4. Save OAuth credentials encrypted server-side. Implement expiration, refresh, revocation, disconnect, error handling and abuse limits.
5. Request optional ChatGPT plan access **separately**, after explicit consent, and verify the returned grant before using any plan-backed AI request.
6. Prevent conventional paid API-key fallback. Respect ChatGPT plan usage limits, never invent prices, and show a free recognition fallback.
7. Carry out testing across Render, Vercel, mobile Safari, Android Chrome, tablets and desktop before enabling the UI.

**No ChatGPT account tokens, OAuth client approvals, paid API keys or plan grants have been obtained.** A ChatGPT subscription is not equivalent to a generic API credential.

## Product documentation
- Website OAuth guide: https://developers.openai.com/siwc/website
- OpenAI access request: https://developers.openai.com/siwc/request-client-id
- Plan usage details: https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites
