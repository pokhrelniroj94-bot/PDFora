# Pdora tool-processing audit — browser-side migration

- **Branch:** `feat/browser-side-processing-2026-12-05` (from `cloudflare-workers-setup` @ 96498eb + master's CORS fix b8b635f)
- **Code commit tested:** `3087ceb`
- **Date:** 2026-12-05/06 (Asia/Kathmandu)

## Summary

| | Count |
|---|---|
| Tools audited | **177** (49 PDF tools, 126 catalog utilities, 2 live market pages: `/market`, `/nepse-lab`) + disabled `/ocr-pdf` placeholder |
| PDF tools already browser-only (kept) | 18 |
| PDF tools moved to browser-only in this branch | 9 (5 newly migrated + 4 former hybrids) |
| Hybrid tools remaining | 0 (a browser-processing failure can *offer* a server retry, which needs an explicit click) |
| PDF tools still requiring the Render backend | 22 |
| Tools using live external data | 5 (currency converter, NRB forex, market news, `/market`, `/nepse-lab`) |
| Catalog utilities processing locally | 123 of 126 |

Before this branch: 18 PDF tools were browser-only, 4 hybrid, 27 server-side. After: 27 browser-only, 0 hybrid, 22 server-side.

## Verification

- **Unit tests (Jest-compatible, run with tsx + a Jest shim because npm installs were blocked in this session):** 78/78 across `__tests__/`. New: `pdfWorkerBrowserMigration.test.ts` (24) and `pdfProcessingModes.test.ts` (5). Output PDFs are re-parsed with pdf-lib. Of the 24 new tests, 21 fail against the previous worker, so they detect the old bugs.
- **Repo regression scripts:** 33/33 `frontend/scripts/*.test.mjs` pass.
- **Browser E2E:** 45/45. The real `Niroj77Tool`/`PDForaTool` components and the real worker were bundled with esbuild and driven in Chromium (iPhone 13 profile, plus 2 Desktop Chrome cases). Every request was intercepted: browser tools made **0** external requests, and the Render backend was mocked so no fixture reached production. Downloads were parsed independently with pdf-lib and pdf.js (page count, order, text, and the visual position of headers, footers, page numbers and signatures on rotated pages). The background colour was checked by rendering the page with pdf.js and sampling pixels. Results: `browser-processing-e2e-2026-12-05.json`.
- **Catalog network smoke:** all 126 utilities rendered in Chromium with 0 page errors. Inputs were filled and action buttons clicked. Only the 3 live-data tools made tool requests. Every page also calls `/api/consent-region`, which is the site-wide consent check, not tool processing. This is a smoke test, not output verification. Results: `catalog-network-smoke-2026-12-05.json`.
- **Not run here:** `next build`, ESLint and Jest-under-jsdom. Next.js could not be installed (network blocked), so they run in CI on this PR. WebKit/Safari was not tested.

## E2E results

| Case | Result | Evidence |
|---|---|---|
| en/merge-pdf | PASS | browser notice ✓; 0 external requests ✓ |
| en/split-pdf | PASS | browser notice ✓; 0 external requests ✓ |
| ne/split-pdf (Devanagari digits) | PASS | browser notice ✓; 0 external requests ✓ |
| en/crop-pdf | PASS | browser notice ✓; 0 external requests ✓ |
| en/add-blank-pages | PASS | browser notice ✓; 0 external requests ✓ |
| en/sign-pdf | PASS | browser notice ✓; 0 external requests ✓ |
| en/page-counter | PASS | browser notice ✓; 0 external requests ✓ |
| en/pdf-information | PASS | browser notice ✓; 0 external requests ✓ |
| en/edit-pdf-metadata | PASS | browser notice ✓; 0 external requests ✓ |
| en/remove-pdf-metadata | PASS | browser notice ✓; 0 external requests ✓ |
| en/flatten-pdf | PASS | browser notice ✓; 0 external requests ✓ |
| en/remove-annotations | PASS | browser notice ✓; 0 external requests ✓ |
| en/remove-pdf-links | PASS | browser notice ✓; 0 external requests ✓ |
| en/remove-attachments | PASS | browser notice ✓; 0 external requests ✓ |
| en/add-background | PASS | browser notice ✓; 0 external requests ✓ |
| hi/add-background (default text) | PASS | browser notice ✓; 0 external requests ✓ |
| en/rotate-pdf | PASS | browser notice ✓; 0 external requests ✓ |
| en/rotate-selected-pages | PASS | browser notice ✓; 0 external requests ✓ |
| en/extract-pages | PASS | browser notice ✓; 0 external requests ✓ |
| en/delete-pages | PASS | browser notice ✓; 0 external requests ✓ |
| en/reorder-pdf | PASS | browser notice ✓; 0 external requests ✓ |
| en/watermark | PASS | browser notice ✓; 0 external requests ✓ |
| en/bates-numbering | PASS | browser notice ✓; 0 external requests ✓ |
| ne/bates-numbering (default prefix) | PASS | browser notice ✓; 0 external requests ✓ |
| en/add-page-numbers | PASS | browser notice ✓; 0 external requests ✓ |
| en/header-footer | PASS | browser notice ✓; 0 external requests ✓ |
| en/add-bookmarks | PASS | browser notice ✓; 0 external requests ✓ |
| en/extract-bookmarks | PASS | browser notice ✓; 0 external requests ✓ |
| en/split-by-bookmarks | PASS | browser notice ✓; 0 external requests ✓ |
| en/images-to-pdf | PASS | browser notice ✓; 0 external requests ✓ |
| watermark rejects Devanagari without upload | PASS | browser notice ✓; 0 external requests ✓ |
| extract-pages out-of-range page | PASS | browser notice ✓; 0 external requests ✓ |
| extract-bookmarks on PDF without bookmarks | PASS | browser notice ✓; 0 external requests ✓ |
| corrupt PDF → explained failure, upload only after consent | PASS | browser notice ✓; 0 external requests ✓ |
| ne/rotate-pdf (Nepali UI) | PASS | browser notice ✓; 0 external requests ✓ |
| merge-pdf desktop Chrome | PASS | browser notice ✓; 0 external requests ✓ |
| header-footer desktop Chrome | PASS | browser notice ✓; 0 external requests ✓ |
| large file: warning shown, cancel works, nothing uploaded | PASS | browser notice ✓; size warning ✓; cancelled ✓; 0 external requests ✓ |
| hi/images-to-pdf (multiple images) | PASS | browser notice ✓; 0 external requests ✓ |
| compress-pdf (server, mocked backend) | PASS | server notice ✓ |
| pdf-to-word (server, mocked backend) | PASS | server notice ✓ |
| protect-pdf (server, mocked backend) | PASS | server notice ✓ |
| pdf-to-jpg (server, mocked backend) | PASS | server notice ✓ |
| remove-blank-pages (server, mocked backend) | PASS | server notice ✓ |
| hi/pdf-to-text (server notice) | PASS | server notice ✓ |

## PDF tools (49)

| Tool slug | Tool name | Current processing location (before → after) | Backend/API dependency | Browser migration possible? | Recommended action | Test status |
|---|---|---|---|---|---|---|
| merge-pdf | Merge PDF | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; worker client: crash/encrypted handling | PASS – unit + Chromium E2E (2 cases) |
| split-pdf | Split PDF | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; fixed: locale page field, file-based part names | PASS – unit + Chromium E2E (2 cases) |
| compress-pdf | Compress PDF | Server (Render) → **Server (Render)** | Render `/api/compress` | No – Real compression re-encodes images and fonts with native libraries (PyMuPDF/pikepdf); pdf-lib cannot do this. | Keep on Render | PASS – server notice + POST routing (backend mocked) |
| rotate-pdf | Rotate PDF Online | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; fixed: rotation now adds to existing /Rotate | PASS – unit + Chromium E2E (2 cases) |
| pdf-to-word | PDF to Word | Server (Render) → **Server (Render)** | Render `/api/pdf-to-word` | No – Layout-preserving Word conversion needs pdf2docx on the server. | Keep on Render | PASS – server notice + POST routing (backend mocked) |
| pdf-to-jpg | PDF to JPG | Server (Render) → **Server (Render)** | Render `/api/pdf-to-jpg` | No – Rendering pages to images needs a PDF renderer that is not bundled in the browser app. | Keep on Render | PASS – server notice + POST routing (backend mocked) |
| images-to-pdf | Images to PDF | Hybrid: JPG/PNG in browser; any WebP → whole batch uploaded → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Made fully browser-only** (no silent upload); WebP converted locally, EXIF orientation | PASS – unit + Chromium E2E (2 cases) |
| pdf-to-excel | PDF to Excel | Server (Render) → **Server (Render)** | Render `/api/pdf-to-excel` | No – Table detection and spreadsheet output need server-side libraries. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| delete-pages | Delete PDF Pages | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker | PASS – unit + Chromium E2E (1 case) |
| extract-pages | Extract PDF Pages | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker | PASS – unit + Chromium E2E (2 cases) |
| watermark | Watermark PDF | Hybrid: Latin text in browser; other text silently uploaded → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Made fully browser-only** (no silent upload) | PASS – unit + Chromium E2E (2 cases) |
| reorder-pdf | Reorder PDF Pages | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker | PASS – unit + Chromium E2E (1 case) |
| add-page-numbers | Add Page Numbers | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; rotation-aware placement | PASS – unit + Chromium E2E (1 case) |
| crop-pdf | Crop PDF | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; fixed: honours box origin | PASS – unit + Chromium E2E (1 case) |
| header-footer | Add Header or Footer | Server (Render) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Migrated to worker** | PASS – unit + Chromium E2E (2 cases) |
| protect-pdf | Protect PDF | Server (Render) → **Server (Render)** | Render `/api/protect` | No – PDF encryption is not supported by pdf-lib. | Keep on Render | PASS – server notice + POST routing (backend mocked) |
| unlock-pdf | Unlock PDF | Server (Render) → **Server (Render)** | Render `/api/unlock` | No – Decrypting password-protected PDFs is not supported by pdf-lib. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| sign-pdf | Sign PDF | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; rotation-aware placement | PASS – unit + Chromium E2E (1 case) |
| pdf-to-png | PDF to PNG | Server (Render) → **Server (Render)** | Render `/api/pdf-to-png` | No – Rendering pages to images needs a PDF renderer that is not bundled in the browser app. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| pdf-to-webp | PDF to WebP | Server (Render) → **Server (Render)** | Render `/api/pdf-to-webp` | No – Rendering pages to images needs a PDF renderer that is not bundled in the browser app. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| pdf-to-text | PDF to Text | Server (Render) → **Server (Render)** | Render `/api/pdf-to-text` | No – Reliable text extraction needs a text-layout engine (PyMuPDF) on the server. | Keep on Render | PASS – server notice + POST routing (backend mocked) |
| grayscale-pdf | Grayscale PDF | Server (Render) → **Server (Render)** | Render `/api/grayscale` | No – Converting colours requires rendering and re-encoding pages on the server. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| flatten-pdf | Flatten PDF | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; keeps document structure | PASS – unit + Chromium E2E (1 case) |
| edit-pdf-metadata | Edit PDF Metadata | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; fixed: keeps bookmarks/forms | PASS – unit + Chromium E2E (1 case) |
| repair-pdf | Repair PDF | Server (Render) → **Server (Render)** | Render `/api/repair` | No – Repairing damaged PDFs needs native repair tools (pikepdf/qpdf). | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| pdf-to-html | PDF to HTML | Server (Render) → **Server (Render)** | Render `/api/pdf-to-html` | No – Reliable text extraction needs a text-layout engine (PyMuPDF) on the server. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| extract-images | Extract Images from PDF | Server (Render) → **Server (Render)** | Render `/api/extract-images` | No – Decoding the many embedded image formats needs native image libraries. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| remove-blank-pages | Remove Blank PDF Pages | Server (Render) → **Server (Render)** | Render `/api/remove-blank-pages` | No – Detecting visually blank pages requires rendering each page. | Keep on Render | PASS – server notice + POST routing (backend mocked) |
| compare-pdf | Compare PDF | Server (Render) → **Server (Render)** | Render `/api/compare` | No – Comparing PDFs needs text extraction on the server. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| add-blank-pages | Add Blank Pages | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker | PASS – unit + Chromium E2E (1 case) |
| rotate-selected-pages | Rotate Selected Pages | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; fixed: additive rotation | PASS – unit + Chromium E2E (1 case) |
| add-background | Add PDF Background | Hybrid: Latin text in browser (but drew no background); other text uploaded → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Made fully browser-only** (no silent upload); fixed: now actually draws a background | PASS – unit + Chromium E2E (2 cases) |
| add-bookmarks | Add Bookmarks to PDF | Server (Render) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Migrated to worker** | PASS – unit + Chromium E2E (1 case) |
| bates-numbering | Bates Numbering PDF | Hybrid: Latin prefix in browser; other prefix uploaded → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Made fully browser-only** (no silent upload) | PASS – unit + Chromium E2E (2 cases) |
| extract-bookmarks | Extract PDF Bookmarks | Server (Render) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Migrated to worker** | PASS – unit + Chromium E2E (2 cases) |
| extract-fonts | Extract Fonts from PDF | Server (Render) → **Server (Render)** | Render `/api/extract-fonts` | No – Font extraction needs native font tooling on the server. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| extract-page-images | Render PDF Pages to PNG | Server (Render) → **Server (Render)** | Render `/api/extract-page-images` | No – Rendering pages to images needs a PDF renderer that is not bundled in the browser app. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| page-counter | PDF Page Counter | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker | PASS – unit + Chromium E2E (1 case) |
| pdf-information | PDF Information | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker | PASS – unit + Chromium E2E (1 case) |
| pdf-to-bmp | PDF to BMP | Server (Render) → **Server (Render)** | Render `/api/pdf-to-bmp` | No – Rendering pages to images needs a PDF renderer that is not bundled in the browser app. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| pdf-to-csv | PDF to CSV | Server (Render) → **Server (Render)** | Render `/api/pdf-to-csv` | No – Reliable text extraction needs a text-layout engine (PyMuPDF) on the server. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| pdf-to-json | PDF to JSON | Server (Render) → **Server (Render)** | Render `/api/pdf-to-json` | No – Reliable text extraction needs a text-layout engine (PyMuPDF) on the server. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| pdf-to-markdown | PDF to Markdown | Server (Render) → **Server (Render)** | Render `/api/pdf-to-markdown` | No – Reliable text extraction needs a text-layout engine (PyMuPDF) on the server. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| pdf-to-tiff | PDF to TIFF | Server (Render) → **Server (Render)** | Render `/api/pdf-to-tiff` | No – Rendering pages to images needs a PDF renderer that is not bundled in the browser app. | Keep on Render | Notice via shared registry (unit-tested); backend not exercised |
| remove-annotations | Remove PDF Annotations | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; also drops orphaned AcroForm | PASS – unit + Chromium E2E (1 case) |
| remove-attachments | Remove PDF Attachments | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; fixed: also removes attachment annotations | PASS – unit + Chromium E2E (1 case) |
| remove-pdf-links | Remove PDF Links | Server (Render) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Migrated to worker** | PASS – unit + Chromium E2E (1 case) |
| remove-pdf-metadata | Remove PDF Metadata | Browser (Web Worker) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | Kept in worker; fixed: also removes XMP, no pdf-lib Producer | PASS – unit + Chromium E2E (1 case) |
| split-by-bookmarks | Split PDF by Bookmarks | Server (Render) → **Browser (Web Worker)** | None (backend only if user opts in after a failure) | Yes | **Migrated to worker** | PASS – unit + Chromium E2E (1 case) |

## Catalog utilities (126)

| Tool slug | Tool name | Current processing location | Backend/API dependency | Browser migration possible? | Recommended action | Test status |
|---|---|---|---|---|---|---|
| qr-code-generator | QR Code Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| resume-builder | Professional Resume & CV Builder | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 8 input(s) filled, 11 action(s) clicked, tool requests: none |
| loan-emi-calculator | Loan & EMI Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 0 action(s) clicked, tool requests: none |
| compound-interest-sip-calculator | Compound Interest & SIP Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 4 input(s) filled, 0 action(s) clicked, tool requests: none |
| discount-percentage-calculator | Discount & Percentage Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 4 input(s) filled, 0 action(s) clicked, tool requests: none |
| currency-converter | Currency Converter | Browser UI + live-data request | `/api/currency-rates` (Next route → open exchange-rate API); conversion maths local | Calculations already local; data fetch required | Keep data request | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: /api/currency-rates |
| word-character-counter | Word & Character Counter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 0 action(s) clicked, tool requests: none |
| case-converter | Case Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 4 action(s) clicked, tool requests: none |
| lorem-ipsum-generator | Lorem Ipsum Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 0 action(s) clicked, tool requests: none |
| text-diff-checker | Text Diff Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 0 action(s) clicked, tool requests: none |
| json-formatter-validator | JSON Formatter & Validator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| base64-encoder-decoder | Base64 Encoder & Decoder | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| url-encoder-decoder | URL Encoder & Decoder | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| hash-generator | Hash Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| image-compressor | Image Compressor | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| image-format-converter | Image Format Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 0 input(s) filled, 1 action(s) clicked, tool requests: none |
| color-picker-palette | Color Picker & Palette Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 0 input(s) filled, 5 action(s) clicked, tool requests: none |
| percentage-change-calculator | Percentage Change Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| average-calculator | Average Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| ratio-simplifier | Ratio Simplifier | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| fraction-calculator | Fraction Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 5 input(s) filled, 2 action(s) clicked, tool requests: none |
| unit-converter | Unit Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| age-calculator | Age Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| date-difference-calculator | Date Difference Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| time-duration-calculator | Time Duration Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| remove-duplicate-lines | Remove Duplicate Lines | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| sort-lines | Sort Text Lines | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| reverse-text | Reverse Text Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| text-to-slug | Text to URL Slug Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| whitespace-cleaner | Whitespace Cleaner | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| character-frequency | Character Frequency Counter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| password-generator | Password Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| uuid-generator | UUID Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 0 input(s) filled, 2 action(s) clicked, tool requests: none |
| html-encoder-decoder | HTML Encoder & Decoder | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| regex-tester | Regex Tester | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| jwt-decoder | JWT Decoder | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| color-contrast-checker | Color Contrast Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 0 input(s) filled, 2 action(s) clicked, tool requests: none |
| css-minifier | CSS Minifier | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| json-to-csv | JSON to CSV Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| meta-title-checker | SEO Meta Title Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 4 input(s) filled, 2 action(s) clicked, tool requests: none |
| meta-description-checker | Meta Description Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| keyword-density-checker | Keyword Density Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| robots-txt-generator | Robots.txt Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| sitemap-generator | XML Sitemap Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| open-graph-preview | Open Graph Preview Tool | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 4 input(s) filled, 2 action(s) clicked, tool requests: none |
| profit-margin-calculator | Profit Margin Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| markup-calculator | Markup Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| break-even-calculator | Break-even Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| sales-tax-calculator | Sales Tax Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| salary-breakdown-calculator | Salary Breakdown Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| savings-goal-calculator | Savings Goal Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 4 input(s) filled, 2 action(s) clicked, tool requests: none |
| url-query-parser | URL Query String Parser | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| xml-formatter-validator | XML Formatter & Validator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| notes-to-pdf | Notes to PDF | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 1 action(s) clicked, tool requests: none |
| word-frequency-counter | Word Frequency Counter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| reading-time-calculator | Reading Time Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| line-counter | Line Counter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| sentence-counter | Sentence Counter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| email-extractor | Email Extractor | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| url-extractor | URL Extractor | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| phone-number-extractor | Phone Number Extractor | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| number-extractor | Number Extractor | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| hashtag-extractor | Hashtag Extractor | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| remove-duplicate-words | Remove Duplicate Words | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| find-replace-text | Find and Replace Text | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 1 action(s) clicked, tool requests: none |
| text-to-binary | Text to Binary Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| binary-to-text | Binary to Text Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| text-to-hex | Text to Hex Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| hex-to-text | Hex to Text Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| morse-code-translator | Morse Code Translator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 1 action(s) clicked, tool requests: none |
| palindrome-checker | Palindrome Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| acronym-generator | Acronym Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| camel-case-converter | Camel Case Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| snake-case-converter | Snake Case Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| kebab-case-converter | Kebab Case Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| html-tag-stripper | HTML Tag Stripper | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| csv-to-json | CSV to JSON Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| json-to-yaml | JSON to YAML Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| json-escape-unescape | JSON Escape and Unescape Tool | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 1 action(s) clicked, tool requests: none |
| url-validator | URL Validator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| email-validator | Email Validator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| password-strength-checker | Password Strength Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| bmi-calculator | BMI Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| bmr-calculator | BMR Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 4 input(s) filled, 2 action(s) clicked, tool requests: none |
| tip-calculator | Tip Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| split-bill-calculator | Split Bill Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| simple-interest-calculator | Simple Interest Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| commission-calculator | Commission Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| hourly-to-salary-calculator | Hourly to Salary Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| percentage-of-number-calculator | Percentage of a Number Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| gcd-lcm-calculator | GCD and LCM Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| prime-number-checker | Prime Number Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| random-number-generator | Random Number Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 2 action(s) clicked, tool requests: none |
| dice-roller | Dice Roller | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: none |
| unix-timestamp-converter | Unix Timestamp Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| date-add-subtract-calculator | Date Add or Subtract Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| business-days-calculator | Business Days Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| px-rem-converter | PX to REM Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 3 input(s) filled, 1 action(s) clicked, tool requests: none |
| aspect-ratio-calculator | Aspect Ratio Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| color-converter | HEX RGB HSL Color Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| css-gradient-generator | CSS Gradient Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| roman-numeral-converter | Roman Numeral Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| nepali-date-converter | Nepali Date Converter (BS ↔ AD) | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| nepali-vat-calculator | Nepal VAT Calculator (13%) | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 0 action(s) clicked, tool requests: none |
| nepal-land-area-converter | Ropani Aana Paisa Daam Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 8 input(s) filled, 0 action(s) clicked, tool requests: none |
| nepali-number-converter | Nepali Number to Words Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 0 action(s) clicked, tool requests: none |
| nepal-phone-validator | Nepal Mobile Number Checker | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 0 action(s) clicked, tool requests: none |
| gold-tola-gram-converter | Tola to Gram Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 0 action(s) clicked, tool requests: none |
| nepali-calendar | Nepali Calendar (BS Patro) | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 1 action(s) clicked, tool requests: none |
| nepali-digit-converter | Nepali Unicode Digit Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 0 action(s) clicked, tool requests: none |
| loksewa-photo-resizer | Loksewa & Online Form Photo Resizer | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 0 input(s) filled, 0 action(s) clicked, tool requests: none |
| neb-gpa-calculator | NEB GPA Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 8 input(s) filled, 2 action(s) clicked, tool requests: none |
| nepal-share-calculator | NEPSE Share Buy/Sell Profit Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 7 input(s) filled, 0 action(s) clicked, tool requests: none |
| preeti-unicode-converter | Preeti ↔ Nepali Unicode Converter | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 0 action(s) clicked, tool requests: none |
| nepal-forex-rates | Nepal Rastra Bank Exchange Rates | Browser UI + live-data request | `/api/nepal-forex` (NRB rates, Render fallback); conversion local | Calculations already local; data fetch required | Keep data request | SMOKE – rendered, 1 input(s) filled, 2 action(s) clicked, tool requests: /api/nepal-forex |
| nepal-salary-tax-calculator | Nepal Salary Tax Calculator FY 2083/84 | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 0 action(s) clicked, tool requests: none |
| nepal-electricity-bill-calculator | Official ERC Electricity Bill Calculator – Nepal | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 0 input(s) filled, 0 action(s) clicked, tool requests: none |
| nepal-public-holidays-2083 | Nepal Public Holidays Calendar 2083 | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 5 action(s) clicked, tool requests: none |
| nepali-unicode-typing | Nepali Unicode Typing Tool | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 2 action(s) clicked, tool requests: none |
| nepse-market-news | NEPSE Market & IPO News | Browser UI + live-data request | `/api/nepal-market-news`, `/api/global-news` (RSS proxies) | Calculations already local; data fetch required | Keep data request | SMOKE – rendered, 0 input(s) filled, 3 action(s) clicked, tool requests: /api/nepal-market-news, /api/global-news |
| nepse-dividend-calculator | NEPSE Dividend & Bonus Share Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 5 input(s) filled, 0 action(s) clicked, tool requests: none |
| email-signature-generator | Email Signature Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 6 input(s) filled, 0 action(s) clicked, tool requests: none |
| timezone-meeting-planner | Time Zone Meeting Planner | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 2 input(s) filled, 0 action(s) clicked, tool requests: none |
| image-dpi-calculator | Image DPI & PPI Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 4 input(s) filled, 0 action(s) clicked, tool requests: none |
| video-bitrate-calculator | Video Bitrate Calculator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 5 input(s) filled, 0 action(s) clicked, tool requests: none |
| markdown-table-generator | Markdown Table Generator | Browser (main thread) | None | Already local | No change | SMOKE – rendered, 1 input(s) filled, 0 action(s) clicked, tool requests: none |

## Live market pages

| Page | Processing | Data source | Action |
|---|---|---|---|
| /market | Browser UI, NEPSE data fetched | `/api/nepse-market` | Keep data request; no user files involved |
| /nepse-lab | Browser UI; rule-based analysis computed locally | `/api/nepse-market` | Keep data request |
| /ocr-pdf | Disabled placeholder (noindex) | none | No change |

## Remaining limitations

- Watermark, add-background, Bates, header/footer and typed-signature text must use Latin script (WinAnsi). Devanagari is rejected with a clear message. The previous server fallback used PyMuPDF's `helv` font, which cannot draw Devanagari either. Proper support needs an embedded Devanagari font plus text shaping (fontkit/harfbuzz), which would add new dependencies.
- Mirrored EXIF orientations (2, 4, 5, 7) are not applied, and the user is warned.
- Split-by-bookmarks returns separate PDFs (download links) instead of a ZIP. It also keeps pages before the first bookmark as a "Front-matter" part.
- Browser limits: 50 MB combined, 500 pages, 20 files, 40 MP PNG. A warning appears above 25 MB.
- The text-extraction family (PDF to text/markdown/JSON/CSV/HTML), page-to-image rendering and remove-blank-pages could move to the browser with pdf.js. That is a new dependency (about 1 MB of worker), so it is left as a follow-up decision.
- The Nepali privacy page (section 6) mentions AI writing tools that are not in this codebase. It is flagged but not changed.
