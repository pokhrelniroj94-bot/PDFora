// Static regression checks for category hubs, curated related links and PDF tool content.
// Source-text based (like the other scripts here) so it needs no TypeScript runtime.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const catalog = read("components/toolCatalog.ts");
const catalogSlugs = new Set([...catalog.matchAll(/\{slug:"([^"]+)"/g)].map((m) => m[1]));
catalogSlugs.delete("pdf-tools");
const pdfSlugs = new Set([...read("lib/legacy-tool-slugs.ts").matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]));
const allTools = new Set([...catalogSlugs, ...pdfSlugs]);

const hubs = read("lib/tool-hubs.ts");
const hubToolSlugs = [...hubs.matchAll(/slugs: \[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
for (const slug of hubToolSlugs) assert.ok(allTools.has(slug), `Hub lists unknown tool: ${slug}`);
for (const slug of allTools) assert.ok(hubToolSlugs.includes(slug), `Tool is not in any category hub (orphan risk): ${slug}`);
assert.equal(new Set(hubToolSlugs).size >= allTools.size, true, "Every tool must appear in a hub");

const blogSlugs = new Set([...read("lib/blog-posts.ts").matchAll(/slug: *"([^"]+)"/g), ...read("lib/nepal-blog-posts.ts").matchAll(/slug: *"([^"]+)"/g)].map((m) => m[1]));
for (const m of hubs.matchAll(/guides: \[([^\]]*)\]/g)) {
  for (const g of m[1].matchAll(/"([^"]+)"/g)) assert.ok(blogSlugs.has(g[1]), `Hub guide does not exist: ${g[1]}`);
}

const hubSlugs = [...hubs.matchAll(/^  ([a-z]+): \{\n    slug: "([a-z]+)"/gm)].map((m) => m[2]);
assert.ok(hubSlugs.length >= 7, "Expected the major category hubs");
for (const m of hubs.matchAll(/seeAlso: \[([^\]]*)\]/g)) {
  for (const s of m[1].matchAll(/"([^"]+)"/g)) assert.ok(hubSlugs.includes(s[1]), `seeAlso points to unknown hub: ${s[1]}`);
}
const titles = [...hubs.matchAll(/^    title: "([^"]+)"/gm)].map((m) => m[1]);
const descs = [...hubs.matchAll(/^    description: "([^"]+)"/gm)].map((m) => m[1]);
assert.equal(new Set(titles).size, titles.length, "Hub titles must be unique");
assert.equal(new Set(descs).size, descs.length, "Hub descriptions must be unique");
for (const d of descs) assert.ok(d.length >= 80 && d.length <= 160, `Hub description length out of range: ${d.length}`);

const hubPage = read("app/tools/category/[hub]/page.tsx");
assert.ok(hubPage.includes("canonical: url") && hubPage.includes("index: true"), "Hub pages need a self canonical and index,follow");
assert.ok(hubPage.includes("<h1"), "Hub pages need an H1");
assert.ok(read("app/sitemap.ts").includes("tools/category/${hub}"), "Hub pages must be in the sitemap");

// Related-tool curation must reference real tools.
const related = read("lib/related-tools.ts");
for (const m of related.matchAll(/^  "([a-z0-9-]+)": \[([^\]]*)\],/gm)) {
  assert.ok(catalogSlugs.has(m[1]), `Curated related list for unknown tool: ${m[1]}`);
  for (const s of m[2].matchAll(/"([^"]+)"/g)) assert.ok(catalogSlugs.has(s[1]), `Curated related target is not a catalog tool: ${s[1]}`);
}

// PDF tool content: each entry has a page that renders it and an endpoint that page really uses.
const content = read("lib/pdf-tool-content.ts");
const entries = [...content.matchAll(/slug: "([^"]+)",\n    endpoint: "([^"]+)"/g)];
assert.ok(entries.length >= 21, "Expected bespoke content for the 16 empty pages plus the five priority pages");
for (const [, slug, endpoint] of entries) {
  const page = read(`app/${slug}/page.tsx`);
  assert.ok(page.includes(`<PdfToolContent slug="${slug}"`), `${slug} page must render PdfToolContent`);
  assert.ok(page.includes(`endpoint="${endpoint}"`), `${slug} content endpoint must match the tool widget`);
  assert.ok(page.includes("showSeoContent={false}"), `${slug} must not also render the shared template content`);
  assert.ok(pdfSlugs.has(slug), `${slug} must be a PDF tool route`);
  const links = [...content.matchAll(new RegExp(`slug: "${slug}",[\\s\\S]*?related: \\[([\\s\\S]*?)\\n    \\],`, "g"))];
  for (const l of links) for (const r of l[1].matchAll(/slug: "([^"]+)"/g)) assert.ok(pdfSlugs.has(r[1]), `${slug} links to unknown PDF tool ${r[1]}`);
}

// Pages must not link visitors to noindex generated guides from tool templates.
assert.ok(!read("app/rotate-pdf/page.tsx").includes("rotate-pdf-guide-online"), "Rotate PDF must not link to the noindex generated guide");
assert.ok(read("app/tools/[slug]/page.tsx").includes("!isGeneratedGuide(post.slug)"), "Tool pages must skip noindex generated guides");
for (const file of ["app/blog/page.tsx", "app/blog/[slug]/page.tsx"]) assert.ok(!read(file).includes("BlogPopunder"), `${file} must not use the retired popunder component`);

const footer = read("components/SiteFooter.tsx");
const names = Object.fromEntries([...hubs.matchAll(/^    slug: "([a-z]+)",\n    name: "([^"]+)"/gm)].map((m) => [m[1], m[2]]));
for (const slug of hubSlugs) assert.ok(footer.includes(`["${slug}", "${names[slug]}"]`), `Footer link missing or renamed for hub ${slug}`);

console.log(`SEO hub checks passed: ${hubSlugs.length} hubs cover ${allTools.size} tools; ${entries.length} PDF pages have bespoke content.`);
