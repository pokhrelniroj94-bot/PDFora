import { allTools, type Tool } from "./tool-directory";

// Category hubs: crawlable landing pages at /tools/category/<hub>.
//
// Hub membership is deliberately separate from `toolCatalog[].category`. The catalog
// category drives metadata templates, localized pages and several tests, so it is left
// unchanged. A tool can appear in more than one hub when it genuinely serves both
// audiences (for example the VAT calculator is both a Nepal tool and a finance tool).

export type HubSlug = "pdf" | "finance" | "text" | "business" | "math" | "developer" | "image" | "nepal";

export type HubGroup = { title: string; blurb: string; slugs: string[] };
export type HubFaq = { q: string; a: string };

export type Hub = {
  slug: HubSlug;
  name: string;
  title: string;
  description: string;
  h1: string;
  intro: string[];
  groups: HubGroup[];
  faqs: HubFaq[];
  /** Indexable editorial guides (blog slugs) that support this hub. */
  guides: string[];
  /** Other hubs worth linking to from this one. */
  seeAlso: HubSlug[];
};

export const hubs: Record<HubSlug, Hub> = {
  pdf: {
    slug: "pdf",
    name: "PDF Tools",
    title: "Free Online PDF Tools – Merge, Split, Compress & Convert | Pdora",
    description: "All Pdora PDF tools in one place: merge, split, compress, rotate, convert PDF to Word, Excel or images, protect and clean PDF files.",
    h1: "Free Online PDF Tools",
    intro: [
      "These tools cover the PDF jobs people most often need: combining files, cutting out pages, making a file small enough to upload, converting to and from other formats, and cleaning a document before it is shared.",
      "Some tools run in your browser and some need the Pdora processing server, because they involve rendering pages or reading text layouts. Each tool page says which applies, so you can decide before you choose a file.",
      "If you are not sure where to start, pick the group that matches what you want to end up with, then open the tool and read its limits before you process an important document.",
    ],
    groups: [
      { title: "Convert from PDF", blurb: "Turn a PDF into an editable file, images or data. Text conversions work best on PDFs with selectable text, not scans.", slugs: ["pdf-to-word", "pdf-to-excel", "pdf-to-jpg", "pdf-to-png", "pdf-to-webp", "pdf-to-tiff", "pdf-to-bmp", "pdf-to-text", "pdf-to-html", "pdf-to-markdown", "pdf-to-json", "pdf-to-csv", "extract-page-images"] },
      { title: "Create a PDF", blurb: "Build a PDF from images or typed notes.", slugs: ["images-to-pdf", "notes-to-pdf"] },
      { title: "Organise pages", blurb: "Combine files, pull out pages, remove pages and fix orientation or order.", slugs: ["merge-pdf", "split-pdf", "split-by-bookmarks", "extract-pages", "delete-pages", "remove-blank-pages", "reorder-pdf", "rotate-pdf", "rotate-selected-pages", "add-blank-pages"] },
      { title: "Reduce, repair and simplify", blurb: "Make a file smaller or easier to handle, or try to recover a damaged one.", slugs: ["compress-pdf", "repair-pdf", "grayscale-pdf", "flatten-pdf"] },
      { title: "Mark up and number", blurb: "Add marks, numbers, text and navigation to the pages.", slugs: ["watermark", "add-background", "add-page-numbers", "bates-numbering", "header-footer", "crop-pdf", "sign-pdf", "add-bookmarks"] },
      { title: "Security and privacy", blurb: "Control who can open a file and what hidden details travel with it.", slugs: ["protect-pdf", "unlock-pdf", "edit-pdf-metadata", "remove-pdf-metadata", "remove-annotations", "remove-attachments", "remove-pdf-links"] },
      { title: "Inspect and extract", blurb: "Look inside a PDF without changing it, or pull out its parts.", slugs: ["pdf-information", "page-counter", "compare-pdf", "extract-images", "extract-fonts", "extract-bookmarks"] },
    ],
    faqs: [
      { q: "Which PDF tools process files in the browser?", a: "Page-organising and many editing tools run in your browser, while conversions that need rendering or text-layout analysis use the Pdora processing server. Each tool page states which applies." },
      { q: "Why does PDF to Word or Excel work badly on my scan?", a: "A scan is a picture of a page, with no text to convert. These tools work best on PDFs whose text can be selected." },
      { q: "What should I try first if my PDF is too big to upload?", a: "Use Compress PDF. If it is still too large, delete pages you do not need or split it into parts." },
    ],
    guides: [
      "compress-pdf-to-under-1mb-online", "compress-pdf-under-200kb-nepal-online-forms", "reduce-pdf-file-size-for-email-attachment",
      "merge-multiple-pdf-files-into-one-document", "split-pdf-and-extract-selected-pages", "convert-pdf-to-editable-word-document",
      "convert-pdf-table-to-excel-spreadsheet", "convert-pdf-pages-to-jpg-images", "convert-jpg-images-to-one-pdf-on-phone",
    ],
    seeAlso: ["text", "business"],
  },
  finance: {
    slug: "finance",
    name: "Finance Tools",
    title: "Free Finance Calculators – Loan EMI, SIP, Savings, Tax & Pay | Pdora",
    description: "Free finance calculators: loan EMI, SIP and compound interest, savings goals, discounts, sales tax and VAT, salary and Nepal tax and share tools.",
    h1: "Free Finance Calculators",
    intro: [
      "These calculators help you estimate a loan repayment, see how savings or investments might grow, work out prices after discounts and tax, convert pay between hourly, monthly and yearly, and handle Nepal-specific tax and share calculations.",
      "They give estimates from the numbers you enter. Real products add fees, taxes, rounding and rules that a simple calculator cannot know, so compare the result with a statement, contract or official notice before you act on it.",
      "The tools are grouped by the question you are asking rather than by the formula behind them, so a savings goal sits next to compound growth and a discount sits next to sales tax.",
    ],
    groups: [
      { title: "Loans, saving and investing", blurb: "Estimate repayments and growth over time.", slugs: ["loan-emi-calculator", "compound-interest-sip-calculator", "simple-interest-calculator", "savings-goal-calculator"] },
      { title: "Prices, discounts and tax", blurb: "Work out what something costs after a discount or tax.", slugs: ["discount-percentage-calculator", "sales-tax-calculator", "percentage-change-calculator", "percentage-of-number-calculator", "nepali-vat-calculator"] },
      { title: "Income and pay", blurb: "Convert and estimate earnings.", slugs: ["salary-breakdown-calculator", "hourly-to-salary-calculator", "commission-calculator", "nepal-salary-tax-calculator"] },
      { title: "Margins and break-even", blurb: "Check whether a price covers its costs.", slugs: ["profit-margin-calculator", "markup-calculator", "break-even-calculator"] },
      { title: "Everyday money", blurb: "Split bills, tip and convert currency or gold weight.", slugs: ["tip-calculator", "split-bill-calculator", "currency-converter", "nepal-forex-rates", "gold-tola-gram-converter"] },
      { title: "Nepal share market", blurb: "Share trading costs, dividends and news for NEPSE investors.", slugs: ["nepal-share-calculator", "nepse-dividend-calculator", "nepse-market-news"] },
    ],
    faqs: [
      { q: "Are these results official quotes?", a: "No. They are estimates based on the figures you enter. Banks, employers and tax authorities may apply fees, rounding or rules that are not modelled here." },
      { q: "What is the difference between simple and compound interest?", a: "Simple interest is calculated on the original amount only. Compound interest is also calculated on interest already earned, so the balance grows faster over long periods." },
      { q: "Which tool should I use to compare a discount with a price change?", a: "Use the Discount and Percentage Calculator for sale prices, and the Percentage Change Calculator to compare an old and a new value." },
    ],
    guides: ["savings-goal-calculator-guide", "tip-calculator-guide", "split-bill-calculator-guide", "percentage-change-calculator-guide"],
    seeAlso: ["business", "math", "nepal"],
  },
  text: {
    slug: "text",
    name: "Text Tools",
    title: "Free Online Text Tools – Word Counter, Case Converter & Cleaners | Pdora",
    description: "Free text tools: count words and characters, estimate reading time, change case, clean and sort lines, extract emails and links, and compare text.",
    h1: "Free Online Text Tools",
    intro: [
      "Use these tools to measure a piece of writing, tidy pasted text, pull out specific details such as emails or links, and compare two versions of a draft.",
      "Most of them work on text you paste in. Keep a copy of the original before you replace, sort or clean anything in bulk, and avoid pasting passwords or private records into any online tool.",
    ],
    groups: [
      { title: "Count and measure", blurb: "Counts, frequencies and reading time.", slugs: ["word-character-counter", "reading-time-calculator", "sentence-counter", "line-counter", "word-frequency-counter", "character-frequency"] },
      { title: "Clean and transform", blurb: "Change case, remove repeats and fix spacing.", slugs: ["case-converter", "remove-duplicate-lines", "remove-duplicate-words", "sort-lines", "reverse-text", "whitespace-cleaner", "find-replace-text", "text-to-slug"] },
      { title: "Extract from text", blurb: "Collect emails, links, numbers and hashtags from a block of text.", slugs: ["email-extractor", "url-extractor", "phone-number-extractor", "number-extractor", "hashtag-extractor"] },
      { title: "Compare and generate", blurb: "Spot differences or create placeholder text and passwords.", slugs: ["text-diff-checker", "lorem-ipsum-generator", "password-generator", "palindrome-checker", "acronym-generator"] },
    ],
    faqs: [
      { q: "Does the word counter include spaces and punctuation?", a: "The Word and Character Counter shows words, characters and sentences. Check the on-page labels to see whether a figure includes spaces." },
      { q: "How is reading time calculated?", a: "Reading time is the word count divided by a words-per-minute speed. You can adjust the speed, because people read at different paces." },
      { q: "Is the text I paste stored anywhere?", a: "Each tool page describes how it handles input. As a general rule, do not paste confidential information into an online tool." },
    ],
    guides: ["reading-time-calculator-guide", "url-extractor-guide"],
    seeAlso: ["developer", "pdf"],
  },
  business: {
    slug: "business",
    name: "Business Tools",
    title: "Free Business Tools – Margin, Markup, Break-even, Pay & Planning | Pdora",
    description: "Free business tools: profit margin, markup, break-even, sales tax, commission, pay conversion, CV builder, email signature and meeting planner.",
    h1: "Free Business Tools",
    intro: [
      "These tools support everyday small-business and workplace tasks: pricing a product, checking whether sales cover costs, estimating pay, and preparing a CV, an email signature or a meeting across time zones.",
      "Pricing figures are estimates from the inputs you provide. Confirm tax and cost assumptions with your own records before using a number in a quote or a budget.",
    ],
    groups: [
      { title: "Pricing and margins", blurb: "Set a price and see what it earns.", slugs: ["profit-margin-calculator", "markup-calculator", "break-even-calculator", "sales-tax-calculator", "discount-percentage-calculator"] },
      { title: "Pay and commission", blurb: "Convert and estimate what people earn.", slugs: ["commission-calculator", "salary-breakdown-calculator", "hourly-to-salary-calculator"] },
      { title: "Work and communication", blurb: "Documents, schedules and sign-offs.", slugs: ["resume-builder", "email-signature-generator", "timezone-meeting-planner", "business-days-calculator"] },
    ],
    faqs: [
      { q: "What is the difference between margin and markup?", a: "Markup is profit as a percentage of cost. Margin is profit as a percentage of the selling price. The same item has a lower margin than markup." },
      { q: "What does break-even mean?", a: "It is the sales volume at which total revenue equals total costs, so you make neither a profit nor a loss." },
    ],
    guides: ["savings-goal-calculator-guide", "percentage-change-calculator-guide"],
    seeAlso: ["finance", "pdf"],
  },
  math: {
    slug: "math",
    name: "Math Tools",
    title: "Free Math & Date Calculators – Percentage, Fractions, Age & More | Pdora",
    description: "Free math tools: percentage, average, ratio and fraction calculators, prime and GCD checkers, date and age calculators, BMI and unit conversion.",
    h1: "Free Math and Everyday Calculators",
    intro: [
      "These calculators handle quick maths: percentages and averages, ratios and fractions, number checks such as primes and GCD, date and time differences, and unit or health calculations.",
      "For homework or anything important, test a simple example with a known answer first, and watch the units and rounding.",
    ],
    groups: [
      { title: "Percentages, ratios and averages", blurb: "Compare values and simplify proportions.", slugs: ["percentage-change-calculator", "percentage-of-number-calculator", "ratio-simplifier", "fraction-calculator", "average-calculator"] },
      { title: "Numbers", blurb: "Number properties and conversions.", slugs: ["gcd-lcm-calculator", "prime-number-checker", "roman-numeral-converter", "random-number-generator", "dice-roller"] },
      { title: "Dates and time", blurb: "Ages, gaps between dates and meeting times.", slugs: ["age-calculator", "date-difference-calculator", "date-add-subtract-calculator", "business-days-calculator", "time-duration-calculator", "timezone-meeting-planner"] },
      { title: "Measurement and health", blurb: "Units, body metrics and video bitrate.", slugs: ["unit-converter", "bmi-calculator", "bmr-calculator", "video-bitrate-calculator"] },
      { title: "Sharing a bill", blurb: "Tips and splitting costs.", slugs: ["tip-calculator", "split-bill-calculator"] },
    ],
    faqs: [
      { q: "Is BMI a diagnosis?", a: "No. BMI is a screening figure based on height and weight and does not assess health on its own." },
      { q: "Why is 1 not a prime number?", a: "A prime number has exactly two positive factors, 1 and itself. The number 1 has only one." },
    ],
    guides: ["prime-number-checker-guide", "bmr-calculator-guide", "date-add-subtract-calculator-guide", "percentage-change-calculator-guide"],
    seeAlso: ["finance", "text"],
  },
  developer: {
    slug: "developer",
    name: "Developer Tools",
    title: "Free Developer Tools – JSON, Base64, Regex, JWT, Hash & More | Pdora",
    description: "Free developer tools: format JSON and XML, encode and decode Base64 and URLs, test regex, decode JWTs, generate hashes and check SEO metadata.",
    h1: "Free Developer Tools",
    intro: [
      "Quick utilities for everyday development work: format and validate data, encode and decode strings, generate identifiers and hashes, convert naming styles and CSS units, and test patterns.",
      "Treat any online tool with care. Do not paste production secrets, private keys or tokens you cannot afford to expose, and remember that encoding such as Base64 is not encryption.",
    ],
    groups: [
      { title: "Format, validate and convert data", blurb: "JSON, XML, CSV, YAML and Markdown tables.", slugs: ["json-formatter-validator", "xml-formatter-validator", "json-escape-unescape", "json-to-yaml", "json-to-csv", "csv-to-json", "markdown-table-generator", "url-validator", "email-validator"] },
      { title: "Encode and decode", blurb: "Base64, URLs, HTML entities, binary, hex and Morse.", slugs: ["base64-encoder-decoder", "url-encoder-decoder", "html-encoder-decoder", "html-tag-stripper", "text-to-binary", "binary-to-text", "text-to-hex", "hex-to-text", "morse-code-translator"] },
      { title: "Identifiers, hashes and tokens", blurb: "Create or inspect identifiers and test password strength.", slugs: ["hash-generator", "jwt-decoder", "uuid-generator", "password-strength-checker"] },
      { title: "Naming, CSS and design values", blurb: "Case styles, CSS size, colour and gradients.", slugs: ["camel-case-converter", "snake-case-converter", "kebab-case-converter", "px-rem-converter", "css-minifier", "css-gradient-generator", "color-contrast-checker"] },
      { title: "Parse and test", blurb: "Patterns, query strings and timestamps.", slugs: ["regex-tester", "url-query-parser", "unix-timestamp-converter"] },
      { title: "Search and sharing metadata", blurb: "Check titles and descriptions, build robots.txt and sitemaps, and preview social cards. These are diagnostics; they do not guarantee rankings or indexing.", slugs: ["meta-title-checker", "meta-description-checker", "keyword-density-checker", "robots-txt-generator", "sitemap-generator", "open-graph-preview"] },
    ],
    faqs: [
      { q: "Is Base64 a form of encryption?", a: "No. Base64 is an encoding that anyone can reverse. It does not protect confidential information." },
      { q: "Does the JWT decoder verify signatures?", a: "No. It decodes the header and payload for reading; decoding does not prove that a token is valid." },
    ],
    guides: [],
    seeAlso: ["text", "pdf"],
  },
  image: {
    slug: "image",
    name: "Image Tools",
    title: "Free Image Tools – Compress, Convert, Resize Calculators & QR Codes | Pdora",
    description: "Free image tools: compress and convert JPG, PNG and WebP, calculate aspect ratio and print DPI, convert colour codes and create QR codes.",
    h1: "Free Image and Design Tools",
    intro: [
      "These tools help you shrink and convert pictures, work out sizes and print resolution, convert colour values, and create QR codes.",
      "Image conversion cannot restore detail that is already lost: converting a small JPEG to PNG makes the file larger, not sharper. Keep your original and compare the result before you replace it.",
      "If your starting point is a PDF, the PDF conversion tools turn pages into JPG, PNG, WebP, TIFF or BMP images, and Images to PDF goes the other way.",
    ],
    groups: [
      { title: "Compress and convert images", blurb: "Smaller files and different formats, in your browser.", slugs: ["image-compressor", "image-format-converter", "loksewa-photo-resizer"] },
      { title: "Sizes and print resolution", blurb: "Work out dimensions without stretching a picture.", slugs: ["aspect-ratio-calculator", "image-dpi-calculator"] },
      { title: "Colour and codes", blurb: "Colour values, palettes and QR codes.", slugs: ["color-converter", "color-picker-palette", "color-contrast-checker", "qr-code-generator"] },
      { title: "Between PDF and images", blurb: "Turn pages into pictures or pictures into a PDF.", slugs: ["images-to-pdf", "pdf-to-jpg", "pdf-to-png", "pdf-to-webp", "extract-images"] },
    ],
    faqs: [
      { q: "Which image format should I choose?", a: "JPG suits photographs and small files, PNG keeps sharp edges and transparency, and WebP is a modern format that is often smaller than both. Check what the destination accepts." },
      { q: "Does converting an image improve its quality?", a: "No. Conversion changes the file format. It cannot restore detail that was lost earlier." },
    ],
    guides: ["qr-code-generator-guide"],
    seeAlso: ["pdf", "developer"],
  },
  nepal: {
    slug: "nepal",
    name: "Nepal Tools",
    title: "Nepal Tools – BS/AD Date Converter, Tax, NEPSE, Unicode & More | Pdora",
    description: "Free Nepal tools: Nepali date converter and calendar, salary tax, VAT, NRB exchange rates, NEPSE tools, Unicode typing, Preeti converter and land units.",
    h1: "Free Online Tools for Nepal",
    intro: [
      "These tools cover tasks that come up in Nepal: converting between Bikram Sambat and AD dates, typing and converting Nepali text, working with NPR taxes and share-market figures, and preparing photos and details for online forms.",
      "Rates, tax bands and holiday lists change, so check the fiscal year or date shown on each tool and confirm important matters against the relevant official notice.",
      "Many of these tools are also available in Nepali and Hindi.",
    ],
    groups: [
      { title: "Dates and calendar", blurb: "Convert dates and look up months and holidays.", slugs: ["nepali-date-converter", "nepali-calendar", "nepal-public-holidays-2083"] },
      { title: "Nepali text and numbers", blurb: "Type, convert and write numbers in Nepali.", slugs: ["nepali-unicode-typing", "preeti-unicode-converter", "nepali-digit-converter", "nepali-number-converter"] },
      { title: "Money, tax and markets", blurb: "VAT, income tax, exchange rates and NEPSE.", slugs: ["nepali-vat-calculator", "nepal-salary-tax-calculator", "nepal-forex-rates", "gold-tola-gram-converter", "nepal-share-calculator", "nepse-dividend-calculator", "nepse-market-news"] },
      { title: "Forms, study and services", blurb: "Photos, grades, land units and utility bills.", slugs: ["loksewa-photo-resizer", "neb-gpa-calculator", "nepal-phone-validator", "nepal-land-area-converter", "nepal-electricity-bill-calculator"] },
    ],
    faqs: [
      { q: "How accurate is the BS to AD converter?", a: "It converts within the supported date range of its calendar data. Check the range stated on the tool and verify official dates from official sources." },
      { q: "Is Nepali Unicode typing the same as phonetic typing?", a: "No. It uses a keyboard layout, not phonetic transliteration, so typing a word as it sounds will not give the same result." },
    ],
    guides: [
      "nepali-date-converter-bs-to-ad-guide", "nepal-vat-calculator-13-percent-guide", "ropani-aana-paisa-daam-land-measurement-guide",
      "tola-to-gram-gold-weight-conversion-nepal", "nepal-salary-income-tax-calculator-2083-84-guide", "nepal-rastra-bank-daily-exchange-rates-guide",
      "nepali-unicode-typing-online-guide", "preeti-to-unicode-nepali-font-converter-guide", "loksewa-online-form-photo-resizer-guide",
    ],
    seeAlso: ["finance", "text"],
  },
};

export const hubSlugs = Object.keys(hubs) as HubSlug[];

export function isHubSlug(value: string): value is HubSlug {
  return (hubSlugs as string[]).includes(value);
}

const toolBySlug = new Map<string, Tool>(allTools.map((tool) => [tool.slug, tool]));

/** Resolve a tool slug to its directory entry (name, description and real href). */
export function resolveHubTool(slug: string): Tool | undefined {
  return toolBySlug.get(slug);
}

/** Every hub that lists this tool, in declaration order. */
export function hubsForTool(slug: string): Hub[] {
  return hubSlugs.map((key) => hubs[key]).filter((hub) => hub.groups.some((group) => group.slugs.includes(slug)));
}

export function hubToolSlugs(hub: Hub): string[] {
  return hub.groups.flatMap((group) => group.slugs);
}
