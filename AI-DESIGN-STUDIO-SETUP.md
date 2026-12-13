# SmartToolsHub AI Design Studio setup

The AI image endpoint is a Cloudflare Pages Function at `/api/generate`.

## Required Cloudflare resources (Free plan)

1. Create a D1 database for the Pages project.
2. Open the D1 database console and run the SQL in `migrations/0001_design_daily_usage.sql`.
3. In Workers & Pages, open the SmartToolsHub Pages project.
4. Open Settings > Bindings for the Production environment.
5. Add a Workers AI binding with the variable name exactly `AI`.
6. Add a D1 database binding with the variable name exactly `DB`, selecting the database created above.
7. Repeat the bindings for Preview only if preview deployments are to be tested.
8. Redeploy the Pages project after adding bindings.

Cloudflare's Pages Functions documentation describes adding Workers AI and D1 bindings:
https://developers.cloudflare.com/pages/functions/bindings/

The generation endpoint uses the Cloudflare-hosted FLUX.1 Schnell model:
https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/

## Safety and quota behavior

- The endpoint accepts POST requests only.
- It validates prompt length and same-origin browser requests.
- It stores a SHA-256 hash of the connecting IP, not the raw IP address.
- It allows at most 10 successful generations per hashed IP per Pakistan calendar day.
- Failed model calls roll back the reserved daily design slot.
- It does not contain a paid API key or a paid-upgrade mechanism.
- Workers AI usage is still subject to Cloudflare account-level quotas and pricing. Check the Cloudflare AI usage page regularly; do not switch the account to a paid plan or enable paid overages if the project must remain $0.

## Current scope

This stage generates one AI background from a text prompt and renders three different text layouts from that same background. Uploaded-photo and video-frame AI editing are not yet connected. The browser canvas fallback is retained in the source but the AI generation button calls the server endpoint.
