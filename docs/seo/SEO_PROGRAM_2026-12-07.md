# Pdora SEO program, 7 Dec 2026: implementation record

Base: `cloudflare-workers-setup` @ `6d6253e`. Branch: `seo/pdora-seo-program-2026-12-07`.
This is a record of what changed in source. It makes no ranking, indexing or traffic claim.

## What changed

1. **16 empty PDF pages + 5 priority pages** now render `components/PdfToolContent.tsx`, driven by `lib/pdf-tool-content.ts`
   (what it does, steps, input/output, use cases, limits, FAQs, related tools). Facts were checked against
   `app/tools/pdfWorkerImpl.ts` and `lib/pdf-processing-modes.ts`; the browser/server sentence is derived from
   `processingModeFor()` so it cannot drift from the tool widget.
   Pages: add-background, add-bookmarks, bates-numbering, extract-fonts, page-counter, pdf-information, pdf-to-bmp, pdf-to-csv,
   pdf-to-json, pdf-to-markdown, pdf-to-tiff, remove-annotations, remove-attachments, remove-pdf-links, remove-pdf-metadata,
   split-by-bookmarks, plus protect-pdf, unlock-pdf, sign-pdf, reorder-pdf, pdf-to-text.
2. **PDF metadata**: unique title/description overrides for all 49 PDF tools (`lib/i18n/pdf-tool-seo-core.ts`).
3. **Category hubs** at `/tools/category/{pdf,finance,text,business,math,developer,image,nepal}`: server-rendered, self-canonical,
   index/follow, one H1, grouped tool links, FAQs, guides, CollectionPage + BreadcrumbList schema, in the sitemap.
   `/tools` is unchanged. Hub data: `lib/tool-hubs.ts`. Every one of the 175 tools is in at least one hub.
4. **Finance categorisation**: 7 catalog tools moved to category `Finance` (savings-goal, sales-tax, salary-breakdown,
   hourly-to-salary, commission, tip, split-bill). Slugs, URLs, calculations and localized routes are unchanged.
5. **Internal links**: curated related-tool lists (`lib/related-tools.ts`) replace "first four in the category"; tool pages
   link back to their primary hub; the footer links to all hubs (English); tool pages no longer link to noindex generated guides.
6. **Metadata**: layout default title/OG/Twitter now match the homepage ("Free Online PDF, Finance & Text Tools | Pdora").
   No outdated PDFora/Niroj Tools strings were found in user-facing text.
7. **Technical**: removed the retired (no-op) popunder component from blog templates; removed the rotate-pdf link to a noindex
   guide; reworded stale "upload" copy on browser-processed pages (merge, rotate, rotate-selected, add-blank-pages).
8. **Test**: `scripts/seo-hubs.test.mjs` (added to `tools:test`) checks hub coverage, curated links, content/endpoint agreement.
   `seo-sitemap.test.mjs` title regex was loosened so the default title may contain a comma.

## Not changed on purpose
- No URL moves, redirects, noindex changes or page merges (no Search Console evidence yet).
- No new languages; hreflang logic is unchanged. QR pages in 9 extra locales remain the approved exception.
- No change to PDF processing, Cloudflare/OpenNext config, Render, ads other than the retired popunder import.

## Localization review (source only)
- hreflang is default-deny and reciprocal (`lib/i18n/routing.ts`, `lib/tools/localized-verification.ts`); en/ne/hi only for tools.
- ur/ar are unpublished, so RTL output is not exposed in production; RTL behaviour was not browser-tested.
- Hindi and Nepali native proofreading is still pending (see `docs/i18n/HINDI_COMPLETION_STATUS.md`).
- Hub pages and the 21 new PDF content blocks are English only; they are not in hreflang, and `/ne` and `/hi` pages are unaffected.
- Sitemap entries carry no `alternates.languages`; hreflang is emitted in page metadata. Adding sitemap alternates is optional.

## Data needed from the next Search Console export (9–11 Dec 2026, last 28 days)
The only recorded dataset in the repo covers 17 Oct–13 Nov 2026. Please export:
1. Pages: URL, clicks, impressions, CTR, position (all rows), plus country=All and device split.
2. Queries: query, page, clicks, impressions, CTR, position (all rows; filter position 6–20 separately).
3. Page indexing: "Crawled – currently not indexed" and "Discovered – currently not indexed" URL lists.
4. URL Inspection for: /merge-pdf, /rotate-pdf, /pdf-to-excel, one hub URL, one new PDF content page.
5. Date range and deployment date of this PR, so before/after windows can be compared like for like.

Decisions deferred until then: merging pdf-to-bmp/tiff/webp, merging overlapping metadata pages, Nepali converter retitling,
snippet rewrites for pages with impressions but CTR below 2%.
