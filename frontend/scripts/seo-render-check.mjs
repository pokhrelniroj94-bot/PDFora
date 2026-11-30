// Read-only check of the RENDERED HTML for every sitemap URL on a running server:
// self-referencing canonical, and hreflang that is self-including, on-domain and reciprocal.
const server = new URL(process.env.E2E_BASE_URL || "http://127.0.0.1:3000").origin;
const canonicalOrigin = process.env.PDFORA_EXPECT_CANONICAL_ORIGIN || "https://pdora.tech";

async function get(path) {
  // A crawler user agent makes Next.js render metadata before sending the response.
  return fetch(new URL(path, server), { redirect: "manual", headers: { "User-Agent": "Googlebot" }, signal: AbortSignal.timeout(30000) });
}
const normalize = (value) => new URL(value).href;
const attribute = (tag, name) => tag.match(new RegExp("\\s" + name + '="([^"]*)"', "i"))?.[1];

const robots = await (await get("/robots.txt")).text();
console.log("--- robots.txt ---\n" + robots.trim() + "\n------------------");
const failures = [];
if (/^Host:/im.test(robots)) failures.push("robots.txt contains a Host directive");
if (!robots.split(/\r?\n/).includes("Sitemap: " + canonicalOrigin + "/sitemap.xml")) failures.push("robots.txt sitemap line is wrong");

const xml = await (await get("/sitemap.xml")).text();
const locs = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map((match) => match[1]);
if (!locs.length) failures.push("sitemap has no URLs");
const pages = new Map();
let cursor = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  while (cursor < locs.length) {
    const loc = locs[cursor++];
    if (new URL(loc).origin !== canonicalOrigin) failures.push("sitemap URL on wrong origin: " + loc);
    const response = await get(new URL(loc).pathname);
    const html = await response.text();
    if (response.status !== 200) failures.push(`HTTP ${response.status}: ${loc}`);
    const links = html.match(/<link\b[^>]*>/gi) ?? [];
    const canonicals = links.filter((tag) => attribute(tag, "rel") === "canonical").map((tag) => attribute(tag, "href"));
    const alternates = Object.fromEntries(links
      .filter((tag) => attribute(tag, "rel") === "alternate" && attribute(tag, "hreflang"))
      .map((tag) => [attribute(tag, "hreflang"), normalize(attribute(tag, "href"))]));
    pages.set(normalize(loc), { canonicals, alternates });
  }
}));

let withAlternates = 0;
for (const [url, { canonicals, alternates }] of pages) {
  if (canonicals.length !== 1 || normalize(canonicals[0]) !== url) failures.push(`canonical is not self-referencing: ${url} -> ${canonicals.join(", ") || "missing"}`);
  const entries = Object.entries(alternates);
  if (!entries.length) continue;
  withAlternates += 1;
  if (!entries.some(([lang, href]) => lang !== "x-default" && href === url)) failures.push("hreflang does not include the page itself: " + url);
  for (const [lang, href] of entries) {
    if (new URL(href).origin !== canonicalOrigin) failures.push(`hreflang on wrong origin: ${url} ${lang} ${href}`);
    const target = pages.get(href);
    if (!target) failures.push(`hreflang target missing from sitemap: ${url} ${lang} ${href}`);
    else if (lang !== "x-default" && !Object.values(target.alternates).includes(url)) failures.push(`hreflang not reciprocal: ${url} -> ${href}`);
  }
}

const homeUrls = ["", "/ne", "/hi"].map((path) => normalize(canonicalOrigin + path));
for (const url of homeUrls) {
  const page = pages.get(url);
  console.log(url, JSON.stringify(page));
  for (const [lang, expected] of [["en", homeUrls[0]], ["ne", homeUrls[1]], ["hi", homeUrls[2]], ["x-default", homeUrls[0]]]) {
    if (page?.alternates[lang] !== expected) failures.push(`homepage hreflang ${lang} wrong or missing on ${url}`);
  }
}

console.log(`Rendered SEO check: ${pages.size} sitemap URLs, ${withAlternates} with hreflang, ${failures.length} problems.`);
if (failures.length) {
  console.error([...new Set(failures)].sort().join("\n"));
  process.exitCode = 1;
}
