# Cloudflare Workers preview setup

This is an isolated preview configuration for testing Pdora's Next.js frontend on Cloudflare Workers. It does not change the production domain or backend.

## Cloudflare project settings

- Repository: `pokhrelniroj94-bot/PDFora`
- Root directory: `frontend`
- Worker name: `pdora-preview` (kept separate from any production Worker)
- Build command: `npm run cf:build` (build only; do not use `cf:deploy` as the dashboard build command)
- Protect with Cloudflare Access: off for the initial public smoke test; enable if preview access should be restricted.
- Set the non-secret environment variable `VERCEL_ENV=preview` for this preview project. The existing Next.js headers config uses it to send `X-Robots-Tag: noindex, follow` on preview responses. Do not reuse this setting for a future production Worker.

## Runtime and commands

The frontend uses Next.js App Router and Next.js 16 `proxy.ts`. The Wrangler config points to the OpenNext Worker output and enables `nodejs_compat`. `open-next.config.ts` initializes the Cloudflare adapter with `defineCloudflareConfig()`.

The scripts in `package.json` pin the OpenNext Cloudflare adapter to `1.20.19`:

- `npm run cf:build` — build the Next.js app and transform it for Workers without deploying.
- `npm run cf:preview` — build and run locally in the Workers runtime.
- `npm run cf:deploy` — build and deploy the isolated `pdora-preview` Worker; use only for an intentional deployment.
- `npm run cf:upload` — build and upload a version without deploying it.

OpenNext supports Next.js 16. The Next.js 16 `proxy.ts` / Node.js middleware path still needs explicit compatibility testing on Pdora's preview, especially locale-header behavior. The adapter release is pinned rather than using `latest`.

## Important validation gates

A successful build or deployment is not approval for production. Verify all of these on the preview URL:

1. Build completes, including the repository's existing `prebuild` checks.
2. Cloudflare accepts the compressed Worker bundle under the Free plan's 3 MiB limit.
3. English, Nepali, and Hindi home/tool routes render and the proxy adds the expected locale headers.
4. Canonical, hreflang, sitemap, robots, and `X-Robots-Tag: noindex, follow` are correct.
5. PDF upload and browser-side PDF tools work.
6. API calls to the existing Render backend succeed with correct CORS.
7. Sentry, ads, CSP, redirects, and response headers behave as intended.

Do not attach `pdora.tech` or change DNS during this preview stage. Keep Vercel and Render unchanged until every gate passes.


## Git-connected build trigger

Cloudflare Workers Builds runs a new build when a commit is pushed to the configured Production branch (`cloudflare-workers-setup`). Confirm the deployment's source branch and commit before diagnosing a missing npm script; older deployments may still show `master` even after the Production branch setting is changed.
