# Cloudflare Workers preview setup

This is an isolated preview configuration for testing Pdora's Next.js frontend on Cloudflare Workers. It does not change the production domain or backend.

## Cloudflare project settings

- Repository: `pokhrelniroj94-bot/PDFora`
- Root directory: `frontend`
- Worker name: `pdora-preview` (kept separate from any production Worker)
- Protect with Cloudflare Access: off for the initial public smoke test; enable if preview access should be restricted.

## Runtime

The frontend uses Next.js App Router. The Wrangler config points to the OpenNext Worker output and enables `nodejs_compat`.

For a manual deployment from the frontend directory, use the OpenNext Cloudflare adapter's deploy command:

```sh
npx --yes @opennextjs/cloudflare@1.20.19 deploy
```

For a local Workers-runtime preview:

```sh
npx --yes @opennextjs/cloudflare@1.20.19 build
npx --yes wrangler@4.68.0 dev
```

Do not attach `pdora.tech` or change DNS during this preview stage.

## Important validation gates

Before considering this preview production-ready, verify:

1. Build completes with the existing frontend prebuild checks.
2. English, Nepali, and Hindi home/tool routes render and return correct canonical/hreflang metadata.
3. Sitemap and robots endpoints are correct.
4. PDF upload and browser-side PDF tools work.
5. API calls to the existing Render backend succeed with correct CORS.
6. Sentry, ads, CSP, redirects, and response headers behave as intended.
7. Compressed Worker size is within the Cloudflare Workers Free limit.

Cloudflare Free has a strict compressed Worker size limit. A successful build alone does not prove the app fits the Free plan or that every feature works. Keep Vercel and Render unchanged until all gates pass.
