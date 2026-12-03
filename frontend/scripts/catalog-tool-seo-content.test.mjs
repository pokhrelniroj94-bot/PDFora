import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "components", "CatalogToolSEOContent.tsx"), "utf8");

function block(slug, nextSlug) {
  const start = source.indexOf('if (tool.slug === "' + slug + '")');
  assert.notEqual(start, -1, "Missing dedicated SEO content for " + slug);
  const end = nextSlug
    ? source.indexOf('if (tool.slug === "' + nextSlug + '")', start + 1)
    : source.indexOf('if (tool.slug === "reading-time-calculator")', start + 1);
  assert.ok(end > start, "Could not isolate dedicated content for " + slug);
  return source.slice(start, end);
}

const gcd = block("gcd-lcm-calculator", "unix-timestamp-converter");
for (const phrase of ["greatest common divisor", "least common multiple", "12 and 18", "GCD(a, b)", "integer arithmetic", "Frequently asked questions"]) {
  assert.ok(gcd.toLowerCase().includes(phrase.toLowerCase()), "GCD/LCM guide must include " + phrase);
}
assert.ok(gcd.includes("(12 × 18) ÷ 6 = 36"), "GCD/LCM example must be arithmetically correct");

const timestamp = block("unix-timestamp-converter", "random-number-generator");
for (const phrase of ["1970-01-01 00:00:00 UTC", "seconds or milliseconds", "1,700,000,000", "UTC versus local time", "daylight-saving"]) {
  assert.ok(timestamp.toLowerCase().includes(phrase.toLowerCase()), "Timestamp guide must include " + phrase);
}
assert.ok(timestamp.includes("2023-11-14 22:13:20 UTC"), "Timestamp worked example must match Unix epoch arithmetic");

const random = block("random-number-generator", "reading-time-calculator");
for (const phrase of ["inclusive range", "cryptographic random source", "minimum and maximum", "regulated", "does not provide a separate no-duplicates setting"]) {
  assert.ok(random.toLowerCase().includes(phrase.toLowerCase()), "Random-number guide must include " + phrase);
}
assert.ok(random.includes("from 1 through 6"), "Random-number example must make both endpoints explicit");

console.log("Catalog tool SEO content regression checks passed: GCD/LCM, Unix timestamp and random-number generator.");
