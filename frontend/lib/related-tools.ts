import { hubsForTool, hubs, resolveHubTool } from "./tool-hubs";
import type { Tool } from "./tool-directory";

/**
 * Hand-picked next steps for tools where the best neighbour is not simply a sibling in
 * the same hub group. Order matters: the first entries are the strongest relationships.
 */
const curatedRelated: Record<string, string[]> = {
  "tip-calculator": ["split-bill-calculator", "percentage-of-number-calculator", "discount-percentage-calculator", "sales-tax-calculator"],
  "split-bill-calculator": ["tip-calculator", "percentage-of-number-calculator", "currency-converter", "average-calculator"],
  "savings-goal-calculator": ["compound-interest-sip-calculator", "simple-interest-calculator", "loan-emi-calculator", "percentage-change-calculator"],
  "loan-emi-calculator": ["simple-interest-calculator", "compound-interest-sip-calculator", "savings-goal-calculator", "salary-breakdown-calculator"],
  "compound-interest-sip-calculator": ["simple-interest-calculator", "savings-goal-calculator", "loan-emi-calculator", "percentage-change-calculator"],
  "simple-interest-calculator": ["compound-interest-sip-calculator", "loan-emi-calculator", "savings-goal-calculator", "percentage-of-number-calculator"],
  "discount-percentage-calculator": ["percentage-change-calculator", "percentage-of-number-calculator", "sales-tax-calculator", "profit-margin-calculator"],
  "percentage-change-calculator": ["percentage-of-number-calculator", "discount-percentage-calculator", "average-calculator", "profit-margin-calculator"],
  "percentage-of-number-calculator": ["percentage-change-calculator", "discount-percentage-calculator", "tip-calculator", "fraction-calculator"],
  "profit-margin-calculator": ["markup-calculator", "break-even-calculator", "discount-percentage-calculator", "sales-tax-calculator"],
  "markup-calculator": ["profit-margin-calculator", "break-even-calculator", "sales-tax-calculator", "discount-percentage-calculator"],
  "break-even-calculator": ["profit-margin-calculator", "markup-calculator", "commission-calculator", "savings-goal-calculator"],
  "salary-breakdown-calculator": ["hourly-to-salary-calculator", "nepal-salary-tax-calculator", "commission-calculator", "loan-emi-calculator"],
  "hourly-to-salary-calculator": ["salary-breakdown-calculator", "commission-calculator", "time-duration-calculator", "nepal-salary-tax-calculator"],
  "reading-time-calculator": ["word-character-counter", "sentence-counter", "word-frequency-counter", "line-counter"],
  "word-character-counter": ["reading-time-calculator", "sentence-counter", "word-frequency-counter", "case-converter"],
  "prime-number-checker": ["gcd-lcm-calculator", "fraction-calculator", "ratio-simplifier", "random-number-generator"],
  "gcd-lcm-calculator": ["fraction-calculator", "ratio-simplifier", "prime-number-checker", "average-calculator"],
  "age-calculator": ["date-difference-calculator", "date-add-subtract-calculator", "business-days-calculator", "nepali-date-converter"],
  "date-difference-calculator": ["date-add-subtract-calculator", "business-days-calculator", "age-calculator", "time-duration-calculator"],
  "bmi-calculator": ["bmr-calculator", "unit-converter", "average-calculator", "percentage-change-calculator"],
  "bmr-calculator": ["bmi-calculator", "unit-converter", "age-calculator", "percentage-of-number-calculator"],
  "nepal-share-calculator": ["nepse-dividend-calculator", "nepse-market-news", "percentage-change-calculator", "profit-margin-calculator"],
  "nepse-dividend-calculator": ["nepal-share-calculator", "nepse-market-news", "percentage-of-number-calculator", "compound-interest-sip-calculator"],
  "nepali-vat-calculator": ["sales-tax-calculator", "discount-percentage-calculator", "nepal-salary-tax-calculator", "nepal-forex-rates"],
  "nepali-date-converter": ["nepali-calendar", "nepal-public-holidays-2083", "age-calculator", "nepali-digit-converter"],
  "nepali-calendar": ["nepali-date-converter", "nepal-public-holidays-2083", "date-difference-calculator", "nepali-digit-converter"],
  "nepali-unicode-typing": ["preeti-unicode-converter", "nepali-digit-converter", "nepali-number-converter", "word-character-counter"],
  "preeti-unicode-converter": ["nepali-unicode-typing", "nepali-digit-converter", "nepali-number-converter", "word-character-counter"],
  "json-formatter-validator": ["json-to-yaml", "json-to-csv", "json-escape-unescape", "xml-formatter-validator"],
  "base64-encoder-decoder": ["url-encoder-decoder", "html-encoder-decoder", "hash-generator", "jwt-decoder"],
  "regex-tester": ["find-replace-text", "url-query-parser", "text-diff-checker", "email-validator"],
};

/**
 * Related tools for a catalog tool page. Prefers a curated list, then siblings from the
 * tool's own hub group, then the rest of that hub. Returns directory entries whose href
 * can be used as-is. Only catalog tools (href under /tools/) are returned unless
 * includePdf is set, so callers that build `/tools/<slug>` links are never handed a PDF
 * route that would redirect.
 */
export function getRelatedTools(slug: string, limit = 4, includePdf = false): Tool[] {
  const picked: Tool[] = [];
  const seen = new Set<string>([slug]);
  const add = (candidate: string) => {
    if (picked.length >= limit || seen.has(candidate)) return;
    const tool = resolveHubTool(candidate);
    if (!tool) return;
    if (!includePdf && tool.kind === "pdf") return;
    seen.add(candidate);
    picked.push(tool);
  };

  (curatedRelated[slug] ?? []).forEach(add);

  const memberHubs = hubsForTool(slug);
  for (const hub of memberHubs) {
    for (const group of hub.groups) {
      if (group.slugs.includes(slug)) group.slugs.forEach(add);
    }
  }
  for (const hub of memberHubs) hub.groups.forEach((group) => group.slugs.forEach(add));
  return picked;
}

/** The hub a tool should link back to: its first (primary) hub. */
export function primaryHubFor(slug: string) {
  return hubsForTool(slug)[0] ?? null;
}

export { hubs };
