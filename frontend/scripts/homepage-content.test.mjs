import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const homepage = fs.readFileSync(path.join(root, "components/HomePageClient.tsx"), "utf8");
const catalog = fs.readFileSync(path.join(root, "components/toolCatalog.ts"), "utf8");
const css = fs.readFileSync(path.join(root, "app/globals.css"), "utf8");

const expected = [
  ["/tools/loan-emi-calculator", "annual interest rate", "total interest"],
  ["/tools/notes-to-pdf", "paste your notes", "print dialog"],
  ["/tools/nepal-share-calculator", "share quantity", "profit or loss"],
];
for (const [href, ...phrases] of expected) {
  const entryLine = homepage.split("\n").find((line) => line.includes(`"${href}": "`));
  assert.ok(entryLine, `Homepage must provide a specific usage guide for ${href}`);
  const instruction = entryLine.slice(entryLine.indexOf('": "') + 4).replace(/",?$/, "");
  for (const phrase of phrases) {
    assert.ok(instruction.toLowerCase().includes(phrase.toLowerCase()), `Missing task-specific instruction for ${href}: ${phrase}`);
  }
}
assert.ok(!homepage.includes("upload the required file, follow the options and download the result"), "Homepage fallback must not falsely imply every tool requires file uploads");
for (const slug of ["loan-emi-calculator", "notes-to-pdf", "nepal-share-calculator"]) {
  assert.ok(catalog.includes(`slug:"${slug}"`), `Popular tool metadata must reference real catalog entry: ${slug}`);
}
assert.ok(homepage.includes('const [category, setCategory] = useState("All")'), "Homepage should show all tool categories by default");
assert.ok(homepage.includes("const [visibleCount, setVisibleCount] = useState(12)"), "Homepage should render a compact initial tool list");
assert.ok(homepage.includes("const visibleTools = homepageTools.slice(0, visibleCount)"), "Homepage should paginate the mixed-category featured catalogue");
assert.ok(homepage.includes("Pdora — Free Online"), "Homepage hero must present Pdora as a PDF and utility tool platform");
assert.ok(homepage.includes('Pdora — Free Online{" "}'), "Homepage H1 must retain a semantic space between the lead-in and its highlighted phrase");
assert.ok(homepage.includes("PDF &amp; Nepal Utility Tools"), "Homepage H1 must name PDF and Nepal utility tools");
assert.ok(homepage.indexOf('id="tools"') < homepage.indexOf("Nepal Market News (Aggregated Headlines)"), "Tools directory must come before the aggregated news section");
assert.ok(homepage.includes("Merge, split, compress and convert PDF files online. Use calculators to plan costs and savings."), "Homepage lead copy should use short, clear task-focused sentences");
assert.ok(!homepage.includes("use Nepal-focused utilities—all in one free online workspace"), "Homepage lead copy should avoid the previous long compound sentence");
for (const phrase of ["Finance & math", "Text tools", "Developer tools", "Image tools", "Nepal tools"]) {
  assert.ok(homepage.includes(phrase), `Homepage hero must visibly introduce ${phrase}`);
}
for (const href of ["/tools/tip-calculator", "/tools/savings-goal-calculator", "/tools/json-formatter-validator", "/tools/image-compressor", "/tools/nepali-date-converter", "/merge-pdf"]) {
  assert.ok(homepage.includes(`"${href}"`), `Homepage mixed-category featured tools must include ${href}`);
}
assert.ok(homepage.includes('setCategory("All")'), "Homepage search and clear actions should keep all categories discoverable");
assert.ok(homepage.includes("Explore tools for documents, money, text, code and images"), "Homepage directory introduction must explain the broader tool range");

assert.ok(homepage.includes("Show more tools") && homepage.includes('href="/tools"'), "Homepage should expose a path to the full tools directory");
console.log("Homepage content checks passed: all-category discovery, mixed-category featured tools, paginated catalogue and accurate popular tool guidance.");


assert.ok(homepage.includes('pdfora-home-footer'), "Homepage footer must use its scoped brand surface to preserve wordmark contrast");
assert.ok(css.includes('body > div > footer.pdfora-home-footer'), "Homepage footer styles must override the shared footer surface rule");
assert.ok(css.includes('background: #071b1b !important'), "Homepage footer must retain its dark background");

for (const href of ["/tools/tip-calculator", "/tools/savings-goal-calculator", "/tools/reading-time-calculator", "/tools/percentage-change-calculator"]) {
  assert.ok(homepage.includes(`href="${href}"`), `Homepage footer should link to the high-impression calculator destination: ${href}`);
}
