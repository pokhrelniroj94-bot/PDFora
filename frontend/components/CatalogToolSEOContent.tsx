import Link from "next/link";
import type { ToolInfo } from "./toolCatalog";
import { primaryHubFor } from "../lib/related-tools";

function HubBackLink({ slug }: { slug: string }) {
  const hub = primaryHubFor(slug);
  if (!hub) return null;
  return <p className="mt-4 text-sm leading-7 text-slate-600">More in <Link href={`/tools/category/${hub.slug}`} className="font-semibold text-teal-800 underline">{hub.name}</Link>.</p>;
}

type Question = { q: string; a: string };

const categoryAdvice: Record<string, { example: string; accuracy: string; workflow: string; mistakes: string }> = {
  Finance: {
    example: "For a finance example, enter realistic values and check the currency, time period, interest rate and whether the amount is monthly or annual. For an EMI or investment estimate, compare the displayed principal, interest and total with a second calculation before making a financial commitment. A calculator is useful for planning, but it cannot know every bank fee, tax rule, contract term or future market return.",
    accuracy: "Financial outputs depend on assumptions. Interest may be calculated using different conventions, fees may be charged separately, and published exchange rates may differ from the rate offered by a bank or remittance provider. Read the labels and assumptions shown by the tool. Treat the result as an estimate unless the page explicitly identifies an official live data source.",
    workflow: "A practical workflow is to calculate a baseline, change one assumption at a time, and compare the results. Save the assumptions alongside the estimate so you can reproduce it later. For a loan, ask the lender for its official repayment schedule; for tax, confirm the current rules and your eligibility; for an investment, consider risk and fees as well as projected returns.",
    mistakes: "Common mistakes include mixing monthly and annual rates, entering a percentage as a decimal, forgetting fees, using the wrong currency, or treating an estimate as a guaranteed return. Check whether the calculator expects gross or net income and whether its period is monthly or yearly."
  },
  Text: {
    example: "For a text example, paste a short sample first and inspect how punctuation, spaces, line breaks, symbols and non-English characters are handled. If you are preparing an assignment, CV, article or social post, compare the output with the original before copying it into the final document. Different apps can count words and characters differently, especially when text contains emojis, compound characters or multiple spaces.",
    accuracy: "Text tools operate on the characters and rules available in the browser. Their result may differ from a word processor that applies its own language, tokenisation or formatting rules. Conversion tools may not preserve every font-specific symbol, and placeholder generators do not create factual or publish-ready writing. Review the output in the destination application.",
    workflow: "Use a small sample, check the result, then process the full text. Keep a copy of the original when changing case, removing duplicate lines or converting text. For Nepali or other Unicode text, test a few representative words and punctuation marks before using the output in an official form or document.",
    mistakes: "Typical problems include pasting formatted text when plain text is expected, overlooking leading or trailing spaces, assuming a character count equals a word count, and copying output before checking special characters. If the result looks different in another app, check that the destination supports the same Unicode characters and font."
  },
  Developer: {
    example: "For a developer example, start with a small, non-sensitive sample that represents the real input. Validate the result in the application or command-line environment where it will be used. For JSON, confirm that the output parses; for encoding, decode a test value back to the original; for hashes, compare the digest using an independent implementation. Never use a visual result alone as proof that a production payload is correct.",
    accuracy: "Developer utilities are helpers, not a replacement for testing or security review. Encodings such as Base64 are not encryption. A hash is only as useful as the algorithm and threat model allow. URL encoding must be applied to the correct URL component, and valid JSON can still have the wrong schema or business meaning. Check the specific algorithm and format before relying on a result.",
    workflow: "Keep a known input and expected output as a regression test. Test empty values, Unicode, special characters and larger inputs where relevant. Copy the generated result into your development environment and run the normal parser, test suite or validator there. Do not paste credentials, private keys, access tokens or confidential source code into an online utility.",
    mistakes: "Frequent errors include confusing encoding with encryption, hashing with reversible conversion, URL encoding with whole-URL rewriting, and syntactic validation with semantic validation. Also check whitespace, character encoding and case sensitivity. A one-character difference can change a hash or break a signed request."
  },
  Image: {
    example: "For an image example, use a copy of the original and choose a representative photo or graphic. Compare the output dimensions, file size and visual quality at normal viewing size. For a transparent logo, check that transparency remains; for a photograph, inspect fine detail, gradients and text. A smaller file is not automatically better if it makes important content unreadable.",
    accuracy: "Image conversion and compression can change quality, metadata, colour profiles or transparency depending on the source format and output settings. Some formats do not support every feature of another format. Always inspect the exported file in the app or website where it will be used, because display and colour can vary between browsers and devices.",
    workflow: "Keep the original image, process a copy, and export to the format requested by the destination. Check pixel dimensions as well as file size. If an upload form specifies a maximum width, height, aspect ratio or file size, follow those requirements exactly and verify the final file after downloading.",
    mistakes: "Common mistakes include choosing the wrong output format, changing the aspect ratio unintentionally, compressing an already compressed image repeatedly, and overlooking transparency or small text. Check both the visual result and the actual file properties before uploading or publishing."
  },
  Nepal: {
    example: "For a Nepal-specific example, enter the date, amount, units, location or other values exactly as requested by the page. Check whether the tool uses Bikram Sambat or Gregorian dates, NPR or another currency, local units or international units, and the applicable fiscal year. If the result relates to a government form, bill, tax, holiday or financial decision, compare it with the latest notice from the responsible Nepalese authority.",
    accuracy: "Nepal-specific rates, tax bands, tariffs, holidays and administrative rules can change. A calculator or converter may use a stated fiscal year, official reference data or assumptions that do not cover every personal circumstance. Read the date and limitations shown on the page. A result should not be treated as an official certificate, bill, tax assessment or legal determination.",
    workflow: "Use the tool to prepare an estimate or convert information, then verify important results against the relevant authority or original document. For financial and tax matters, check the current Inland Revenue Department or Nepal Rastra Bank information where applicable. For electricity, telecom or public notices, confirm details with the responsible provider or government office.",
    mistakes: "Common mistakes include using an outdated fiscal year, mixing BS and AD dates, entering a local unit as an international unit, omitting a country code, or assuming a national rule applies to every district or category. Check the selected year, region, unit and eligibility before relying on the output."
  },
  Math: {
    example: "For a maths example, enter simple values whose answer you can calculate by hand. Check whether the tool expects a decimal, fraction, percentage, date or unit, then compare the result with your manual calculation. For averages, identify whether the question asks for mean, median or mode; for unit conversion, confirm that both units measure the same physical quantity.",
    accuracy: "A calculator can only calculate from the values and formula supplied. Rounding, decimal precision, date boundaries and unit definitions can affect the displayed result. A correct arithmetic answer may still be inappropriate if the wrong formula or input units were selected. Check the method as well as the final number.",
    workflow: "Start with a known example, then enter the real values. Keep sufficient decimal places during intermediate calculations and round only when the task requires it. For homework or reports, show the formula and units so another person can follow how the answer was obtained.",
    mistakes: "Avoid mixing units, entering percentages in the wrong format, rounding too early, and confusing mean with median. For date calculations, check whether the start or end date is included. For fractions and ratios, make sure the input values represent the same kind of quantity."
  },
  SEO: {
    example: "For an SEO example, enter the exact page title, URL, keyword or content you want to review. Use a real page rather than a placeholder and interpret the output as a checklist, not as a search-engine ranking prediction. Compare recommendations with the page's purpose and search intent before changing important copy or technical settings.",
    accuracy: "SEO checks are snapshots and cannot reproduce every search engine's crawler, ranking system or user context. A score does not guarantee indexing, rankings, clicks or traffic. Search performance also depends on competition, content quality, links, site reliability and user satisfaction. Verify technical findings in the relevant search platform and with a live page test.",
    workflow: "Review one page at a time, fix critical technical issues first, and keep a record of changes. Confirm canonical URLs, indexability, internal links, mobile usability and page performance using the appropriate tools. After publishing, monitor impressions, clicks and indexing over time rather than judging success from a single score.",
    mistakes: "Do not stuff keywords, create near-duplicate pages solely to target variants, or assume that adding structured data guarantees a rich result. Check that the page answers the query and that every claim in the content is accurate. A high audit score cannot compensate for a page that does not help its visitor."
  },
  Business: {
    example: "For a business example, enter realistic assumptions and identify which values are estimates. Check whether the tool expects revenue, cost, margin, tax-inclusive prices or tax-exclusive prices. Run a second scenario with a different assumption to understand how sensitive the result is before using it in a quotation, budget or operational decision.",
    accuracy: "Business calculations depend on the assumptions entered and may not include every tax, fee, contract term or local requirement. A forecast is not a guarantee. Review the calculation method and confirm important figures against invoices, accounting records or advice from a qualified professional.",
    workflow: "Use the output as a planning aid: record your assumptions, compare scenarios, and verify the final figures against source documents. If the result will be shared with a client, supplier or regulator, explain the assumptions and retain the supporting calculation.",
    mistakes: "Avoid mixing revenue with profit, markup with margin, and tax-inclusive with tax-exclusive prices. Check units, periods and currencies. Do not treat an illustrative scenario as an actual quote or binding financial commitment."
  },
  PDF: {
    example: "For a PDF example, begin with a copy of the source document and a small representative file if possible. Check the page order, text, images, page size, annotations, links and signatures that matter to your task. After processing, open the downloaded PDF in a separate reader and compare the affected pages with the original before sending or submitting it.",
    accuracy: "PDF files can contain selectable text, scanned images, embedded fonts, forms, annotations, bookmarks and digital signatures. A particular operation may not preserve every feature in every file. Password protection, damaged structures and unusual fonts can also affect processing. Read the tool's on-page limits and inspect the output rather than assuming every document will behave identically.",
    workflow: "Keep an untouched original, perform one operation at a time, and give the output a clear filename. If you need several changes, verify each intermediate result before continuing. For official or signed documents, check whether editing is permitted and whether the receiving organisation requires the original digital signature.",
    mistakes: "Common mistakes include selecting the wrong pages, uploading a password-protected or damaged file, assuming a scan contains searchable text, and forgetting that page edits can affect numbering or bookmarks. Keep the original until you have checked the final document."
  }
};

export default function CatalogToolSEOContent({
  tool,
  questions,
  related,
  guideSlug
}: {
  tool: ToolInfo;
  questions: Question[];
  related: ToolInfo[];
  guideSlug?: string;
}) {
  const uniqueFaqItems = questions.slice(0, 4);

  if (tool.slug === "gcd-lcm-calculator") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Math utility</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Find the greatest common divisor and least common multiple</h2>
        <p className="mt-4 leading-8 text-slate-700">Enter two integers to calculate their greatest common divisor (GCD) and least common multiple (LCM). The GCD is the largest positive integer that divides both inputs without a remainder. The LCM is the smallest positive integer that is a multiple of both inputs.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to use the GCD and LCM calculator</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Enter the first whole-number integer.</li>
          <li>Enter the second whole-number integer.</li>
          <li>Run the calculator and read both the GCD and LCM results.</li>
          <li>Check the GCD by confirming that it divides each input exactly.</li>
          <li>For two positive inputs, verify that GCD multiplied by LCM equals the product of the inputs.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">GCD and LCM formula with a worked example</h2>
        <p className="mt-3 rounded-xl bg-slate-50 p-4 font-semibold leading-7 text-slate-900">For two positive integers: LCM(a, b) = (a × b) ÷ GCD(a, b).</p>
        <p className="mt-4 leading-8 text-slate-700">For 12 and 18, the greatest common divisor is 6. Their least common multiple is (12 × 18) ÷ 6 = 36. The factors of 12 and 18 share 1, 2, 3 and 6; 6 is the greatest shared factor, while 36 is the smallest positive number divisible by both.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">When to use GCD or LCM</h2>
        <p className="mt-3 leading-8 text-slate-700">Use GCD to reduce a fraction or divide quantities into the largest equal groups without leftovers. Use LCM to find a common denominator for fractions or the first time repeating schedules line up. The two results answer different questions: the GCD is about shared factors; the LCM is about shared multiples.</p>
      </section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Accuracy and input limitations</h2>
        <p className="mt-3 leading-8 text-slate-700">This calculator is for integer arithmetic, not decimal measurements. Check how the tool validates zero and negative inputs before using those edge cases. The identity GCD × LCM = a × b is a useful cross-check for two positive integers; do not apply that positive-input explanation blindly to zero or invalid inputs.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">What is the difference between GCD and LCM?</h3><p className="mt-1 leading-7 text-slate-700">GCD is the largest integer that divides both inputs exactly. LCM is the smallest positive integer that both inputs divide into evenly.</p></div>
          <div><h3 className="font-bold text-slate-900">What are the GCD and LCM of 12 and 18?</h3><p className="mt-1 leading-7 text-slate-700">Their GCD is 6 and their LCM is 36.</p></div>
          <div><h3 className="font-bold text-slate-900">Can I enter decimal values?</h3><p className="mt-1 leading-7 text-slate-700">No. GCD and LCM are defined for integers. Use whole numbers in both fields.</p></div>
          <div><h3 className="font-bold text-slate-900">How can I check the result?</h3><p className="mt-1 leading-7 text-slate-700">For two positive integers, multiply the GCD by the LCM and compare it with the product of the two inputs.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related maths tools</h2>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "unix-timestamp-converter") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Developer utility</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Convert Unix timestamps from seconds or milliseconds</h2>
        <p className="mt-4 leading-8 text-slate-700">A Unix timestamp represents elapsed time from the Unix epoch, 1970-01-01 00:00:00 UTC. This converter interprets a timestamp in seconds or milliseconds and displays the corresponding UTC date and time. Use the source system&apos;s documented unit rather than guessing from the number alone.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to convert a Unix timestamp</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Copy the numeric timestamp from the application, log or API response.</li>
          <li>Confirm whether the source uses seconds or milliseconds.</li>
          <li>Enter the value in the converter and run the tool.</li>
          <li>Read the UTC date and time, including the millisecond portion when present.</li>
          <li>Compare UTC with the intended local time zone before scheduling or debugging an event.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Unix epoch formula and example</h2>
        <p className="mt-3 rounded-xl bg-slate-50 p-4 font-semibold leading-7 text-slate-900">Date in seconds = Unix timestamp. For millisecond timestamps, divide the value by 1,000 to obtain seconds from the epoch.</p>
        <p className="mt-4 leading-8 text-slate-700">A timestamp of 0 represents 1970-01-01 00:00:00 UTC. A timestamp of 1,700,000,000 seconds represents 2023-11-14 22:13:20 UTC. The millisecond form of the same instant is 1,700,000,000,000.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">UTC versus local time</h2>
        <p className="mt-3 leading-8 text-slate-700">Unix time is anchored to UTC. Your computer or application may display the same instant in a local time zone, so the calendar date and clock time can differ even though the underlying moment is identical. Check the time-zone label and daylight-saving rules when comparing logs from different locations.</p>
      </section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Common mistakes and limitations</h2>
        <p className="mt-3 leading-8 text-slate-700">Do not paste a 13-digit millisecond value into a field that expects seconds, or multiply a seconds value by 1,000 twice. Ten digits often indicate seconds and thirteen digits often indicate milliseconds for modern dates, but digit count is only a clue. Follow the format documented by the source system.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">What is a Unix timestamp?</h3><p className="mt-1 leading-7 text-slate-700">It is a count of time since 1970-01-01 00:00:00 UTC, expressed by the source as seconds or milliseconds.</p></div>
          <div><h3 className="font-bold text-slate-900">How can I tell seconds from milliseconds?</h3><p className="mt-1 leading-7 text-slate-700">Modern timestamps commonly have about 10 digits in seconds or 13 digits in milliseconds, but check the API or system documentation to be certain.</p></div>
          <div><h3 className="font-bold text-slate-900">Why is my local time different from UTC?</h3><p className="mt-1 leading-7 text-slate-700">Your time zone applies an offset to the same UTC instant. Daylight-saving rules may also change that offset during the year.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related developer tools</h2>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "random-number-generator") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Math utility</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Generate random integers within an inclusive range</h2>
        <p className="mt-4 leading-8 text-slate-700">Choose a minimum and maximum value to generate random whole numbers within that range. Both endpoints are included. The generator uses the browser&apos;s cryptographic random source where supported, but it is not a certified drawing service for regulated lotteries, contests or gambling.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to use the random number generator</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Enter the lowest integer allowed in the minimum field.</li>
          <li>Enter the highest integer allowed in the maximum field.</li>
          <li>Set Count to choose how many results to generate.</li>
          <li>Remember that repeated values can occur when generating several results; this workspace does not provide a separate no-duplicates setting.</li>
          <li>Generate the numbers and check that each result is within the requested range.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Inclusive range example</h2>
        <p className="mt-3 leading-8 text-slate-700">For a minimum of 1 and maximum of 6, every result must be an integer from 1 through 6. The values 1 and 6 are valid outcomes because the range is inclusive. If you generate several values, repeats are possible unless the tool explicitly prevents duplicates.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Randomness and responsible use</h2>
        <p className="mt-3 leading-8 text-slate-700">A browser cryptographic random source is designed for unpredictable values, but a general-purpose online generator does not provide the independent audit, published rules, tamper evidence or supervision required by regulated prize draws. Use an approved and auditable process for official lotteries, competitions or other high-stakes selections.</p>
      </section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Accuracy and limitations</h2>
        <p className="mt-3 leading-8 text-slate-700">The output is random, so repeated runs will normally produce different sequences. A result is not a prediction and does not guarantee a particular outcome. If the browser does not support the required cryptographic random source, check the tool&apos;s message rather than treating an unsupported result as secure.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">Are the minimum and maximum included?</h3><p className="mt-1 leading-7 text-slate-700">Yes. An inclusive range can return either endpoint as well as any valid integer between them.</p></div>
          <div><h3 className="font-bold text-slate-900">Can generated numbers repeat?</h3><p className="mt-1 leading-7 text-slate-700">Yes. The current workspace does not provide a separate no-duplicates setting, so repeated values are possible.</p></div>
          <div><h3 className="font-bold text-slate-900">Is this suitable for an official lottery?</h3><p className="mt-1 leading-7 text-slate-700">No. Regulated draws need a documented, independently auditable process and must follow the relevant rules.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related maths tools</h2>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }

  if (tool.slug === "reading-time-calculator") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-teal-700">Reading utility</p><h2 className="mt-2 text-2xl font-black text-slate-950">Estimate the time needed to read an article or document</h2><p className="mt-4 leading-8 text-slate-700">A reading time estimate helps readers decide whether to start an article, report or lesson. It uses the text length and a selected reading speed; it does not measure comprehension or guarantee how long an individual will take.</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Reading time formula and example</h2><p className="mt-3 rounded-xl bg-slate-50 p-4 font-semibold leading-7 text-slate-900">Reading time (minutes) = word count ÷ reading speed (words per minute).</p><p className="mt-4 leading-8 text-slate-700">A 1,200-word article at 200 words per minute takes about 6 minutes. At 150 words per minute, the same article takes about 8 minutes. Choose a speed that reflects the audience and type of writing.</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Why actual reading time varies</h2><p className="mt-3 leading-8 text-slate-700">Readers move at different speeds depending on language, familiarity, sentence complexity, layout and purpose. Studying a technical guide is slower than skimming a familiar update. Tables, diagrams, code, note-taking and rereading can add time that a simple word-count estimate does not capture.</p><p className="mt-3 leading-8 text-slate-700">Word-count conventions differ across writing systems. Do not assume one English WPM setting accurately predicts reading time in every language.</p></section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2><div className="mt-4 space-y-4"><div><h3 className="font-bold">What does WPM mean?</h3><p className="mt-1 leading-7">WPM means words per minute, or the number of words read in one minute.</p></div><div><h3 className="font-bold">Is the result exact?</h3><p className="mt-1 leading-7">No. It is a planning estimate based on word count and chosen speed; individual reading habits and content difficulty change the actual time.</p></div></div></section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "savings-goal-calculator") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-teal-700">Personal finance planning</p><h2 className="mt-2 text-2xl font-black text-slate-950">Plan regular contributions towards a savings target</h2><p className="mt-4 leading-8 text-slate-700">A savings goal calculator estimates how much to set aside to reach a target by a chosen date. Enter your target, current balance and time available. The result is a planning estimate, not a promise of investment growth or bank interest.</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Savings formula without interest</h2><p className="mt-3 rounded-xl bg-slate-50 p-4 font-semibold leading-7 text-slate-900">Required monthly saving = (target amount − current savings) ÷ months remaining.</p><p className="mt-4 leading-8 text-slate-700">For a target of 120,000, a starting balance of 30,000 and 10 months remaining, the gap is 90,000. Saving 9,000 each month reaches the target before fees or interest are considered.</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Build a realistic savings plan</h2><ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700"><li>Choose a specific target amount and date.</li><li>Count only savings already set aside for this goal.</li><li>Choose a contribution frequency that matches your income.</li><li>Check that the contribution is affordable after essential expenses.</li><li>Review the plan when your balance, income or deadline changes.</li></ol></section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Interest and limitations</h2><p className="mt-3 leading-8 text-slate-700">An interest-based projection depends on the rate, compounding frequency, deposit timing, taxes and fees. Actual bank products may calculate interest differently and rates can change. Confirm product terms with the provider; do not treat an assumed return as guaranteed.</p></section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "percentage-change-calculator") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-teal-700">Math utility</p><h2 className="mt-2 text-2xl font-black text-slate-950">Calculate percentage increase or decrease between two values</h2><p className="mt-4 leading-8 text-slate-700">Percentage change compares a new value with an original value and expresses the difference relative to the original. Use it for prices, sales, scores or other measurements when both values use the same unit and basis.</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Percentage change formula and example</h2><p className="mt-3 rounded-xl bg-slate-50 p-4 font-semibold leading-7 text-slate-900">Percentage change = ((new value − original value) ÷ original value) × 100.</p><p className="mt-4 leading-8 text-slate-700">If a price rises from 800 to 1,000, the difference is 200. Divide 200 by the original 800 and multiply by 100: the increase is 25%. A negative result indicates a decrease.</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Percentage change versus percentage points</h2><p className="mt-3 leading-8 text-slate-700">If a rate moves from 20% to 25%, the difference is 5 percentage points. Relative to the original 20%, that is a 25% increase. These measures are not interchangeable, so label the result clearly.</p></section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Zero values and fair comparisons</h2><p className="mt-3 leading-8 text-slate-700">The standard formula cannot calculate a percentage change from an original value of zero because division by zero is undefined. Compare values with matching units, periods and scope, and show the original and new amounts when context matters.</p></section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "text-to-binary") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Developer utility</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Convert text to binary (UTF-8 bytes)</h2>
        <p className="mt-3 leading-8 text-slate-700">A text to binary converter shows the bytes that represent your characters. This tool encodes text as UTF-8 and writes each byte as eight binary digits (bits), so you can inspect exactly how a string is stored or transmitted. Everything runs in your browser; the text is not uploaded.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to convert text to binary</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Type or paste your text into the input field.</li>
          <li>Run the tool to encode the text as UTF-8 bytes.</li>
          <li>Read the output: each group of eight 0s and 1s is one byte.</li>
          <li>Copy the result, or change the text and compare the output.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Text to binary examples</h2>
        <p className="mt-3 leading-8 text-slate-700">The letter A is the byte 01000001. The text Hi is 01001000 01101001, because H is 01001000 and i is 01101001. Basic English letters, digits and punctuation use one byte each.</p>
        <p className="mt-3 leading-8 text-slate-700">Characters outside basic ASCII use more than one byte in UTF-8. The Nepali letter न (U+0928) is three bytes: 11100000 10100100 10101000. That is why the binary for Nepali, Hindi, emoji or accented text is longer than the number of characters suggests.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Why UTF-8 matters</h2>
        <p className="mt-3 leading-8 text-slate-700">Binary output depends on the character encoding. UTF-8 is the common encoding on the web and is compatible with ASCII for the first 128 characters. Other encodings such as UTF-16 produce different bytes for the same text, so a result from this tool will not match them.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">How do I convert text to binary?</h3><p className="mt-1 leading-7 text-slate-700">Encode each character as bytes, then write each byte as eight binary digits. For A, the byte is 65 in decimal, which is 01000001 in binary.</p></div>
          <div><h3 className="font-bold text-slate-900">Why is the binary for Nepali text longer?</h3><p className="mt-1 leading-7 text-slate-700">Devanagari characters use three bytes each in UTF-8, so each character produces 24 bits instead of 8.</p></div>
          <div><h3 className="font-bold text-slate-900">Is this the same as ASCII binary?</h3><p className="mt-1 leading-7 text-slate-700">For basic English letters, digits and punctuation, yes. For other characters this tool uses multi-byte UTF-8, which ASCII cannot represent.</p></div>
          <div><h3 className="font-bold text-slate-900">Is my text sent to a server?</h3><p className="mt-1 leading-7 text-slate-700">No. The conversion runs in your browser.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related tools</h2>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "password-strength-checker") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Security utility</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Check password length and character variety</h2>
        <p className="mt-3 leading-8 text-slate-700">This checker gives a quick, local estimate of a password using its length and character variety. It is a rough guide, not proof of security: it cannot know whether a password has appeared in a data breach or is reused on another site. For that reason, test a sample password with a similar pattern rather than an account password you actually use.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to use the password strength checker</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Enter a sample password in the field.</li>
          <li>Review the criteria met out of 5: 12 or more characters, an uppercase letter, a lowercase letter, a number and a symbol.</li>
          <li>Lengthen the sample and compare how the assessment changes.</li>
          <li>Create the real password with a password manager and use a different one for every account.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">What makes a password stronger</h2>
        <p className="mt-3 leading-8 text-slate-700">Length and unpredictability matter most. A long passphrase made of several unrelated words is usually harder to guess than a short password with predictable substitutions such as @ for a. Avoid names, birthdays, keyboard patterns and words that appear in your public profiles.</p>
        <p className="mt-3 leading-8 text-slate-700">Never reuse a password. If one site is breached, attackers try the same password on other services. A password manager lets you use a long, random, unique password for each account without memorising them.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Limits of any strength score</h2>
        <p className="mt-3 leading-8 text-slate-700">A strength score is a heuristic. It does not check breach databases, does not know how a website stores passwords, and cannot protect against phishing. Turn on two-factor authentication where it is available.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">Is a longer password always better?</h3><p className="mt-1 leading-7 text-slate-700">Generally yes, if it is also unique and not built from a predictable pattern. Length increases the number of guesses an attacker needs.</p></div>
          <div><h3 className="font-bold text-slate-900">Should I type my real password here?</h3><p className="mt-1 leading-7 text-slate-700">Safer practice is to test a sample with the same style instead of a password you use for an account.</p></div>
          <div><h3 className="font-bold text-slate-900">Does a strong rating mean my account is safe?</h3><p className="mt-1 leading-7 text-slate-700">No. A rating cannot detect reuse, breaches or phishing. Use unique passwords and two-factor authentication.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related tools</h2>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "prime-number-checker") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Math utility</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Check whether a whole number is prime or composite</h2>
        <p className="mt-4 leading-8 text-slate-700">A prime number is an integer greater than 1 that has exactly two positive factors: 1 and itself. A composite number is greater than 1 and has additional positive factors. Enter a whole number to test its classification. The checker reports prime or not prime and, for a composite number, shows its smallest factor, such as 91 = 7 × 13.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to use the prime number checker</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Enter a whole-number integer in the input field.</li>
          <li>Run the checker to test the number.</li>
          <li>Read whether the result says the number is prime or not prime.</li>
          <li>Try another integer to compare prime and composite examples.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Prime number examples and rules</h2>
        <p className="mt-3 leading-8 text-slate-700">The numbers 2, 3, 5, 7, 11 and 13 are prime. The number 2 is the only even prime; every other even integer greater than 2 is composite. For example, 21 is composite because it can be divided evenly by 3 and 7.</p>
        <p className="mt-3 leading-8 text-slate-700">Zero and 1 are not prime numbers. Negative integers are not classified as prime numbers under the standard positive-prime definition. A prime number must be greater than 1 and have no positive divisors other than 1 and itself.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How this prime number test works</h2>
        <p className="mt-3 leading-8 text-slate-700">The tool uses trial division: it tries each divisor from 2 up to the square root of your number and stops at the first one that divides it evenly. If one is found, the number is not prime and the page shows that factor, for example 91 = 7 × 13. If none is found, the number is prime. Use it as a quick way to check if a number is prime, or to test several numbers in a row, such as 97, 91 and 221.</p>
        <p className="mt-3 leading-8 text-slate-700">It accepts whole numbers up to JavaScript&apos;s safe integer limit (9,007,199,254,740,991). It is not a prime number finder that lists every prime in a range; for the primes below 100, use the list further down this page.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to test divisibility efficiently</h2>
        <p className="mt-3 leading-8 text-slate-700">To determine whether an integer n greater than 1 is prime, it is sufficient to test possible divisors up to the square root of n. If no integer from 2 through the square root divides it evenly, the number is prime. This works because any factor larger than the square root would have a matching factor smaller than the square root.</p>
        <p className="mt-3 leading-8 text-slate-700">For example, to test 29, check possible divisors 2, 3, 4 and 5. None divides 29 evenly, so 29 is prime. For 35, the divisor 5 gives 35 = 5 × 7, so 35 is composite.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Prime numbers from 1 to 100</h2>
        <p className="mt-3 leading-8 text-slate-700">There are 25 prime numbers below 100: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89 and 97. For example, 97 is prime, while 91 is composite because 91 = 7 × 13 and 87 is composite because 87 = 3 × 29. Enter any of these values above to compare the result with the list.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">Is 1 a prime number?</h3><p className="mt-1 leading-7 text-slate-700">No. A prime number has exactly two distinct positive factors. The number 1 has only one positive factor: itself.</p></div>
          <div><h3 className="font-bold text-slate-900">Is 2 the only even prime number?</h3><p className="mt-1 leading-7 text-slate-700">Yes. Every even integer greater than 2 is divisible by 2 and therefore has more than two positive factors.</p></div>
          <div><h3 className="font-bold text-slate-900">How can I check a large number for primality?</h3><p className="mt-1 leading-7 text-slate-700">For a basic divisibility test, checking possible factors up to the square root is sufficient. Very large integers may require specialised primality algorithms.</p></div>
          <div><h3 className="font-bold text-slate-900">Is 97 a prime number?</h3><p className="mt-1 leading-7 text-slate-700">Yes. The square root of 97 is about 9.85, and 97 is not divisible by 2, 3, 5 or 7, so its only positive factors are 1 and 97.</p></div>
          <div><h3 className="font-bold text-slate-900">How many prime numbers are there between 1 and 100?</h3><p className="mt-1 leading-7 text-slate-700">There are 25, starting with 2, 3, 5, 7 and ending with 89 and 97.</p></div>
          <div><h3 className="font-bold text-slate-900">What is the difference between prime and composite?</h3><p className="mt-1 leading-7 text-slate-700">A prime integer greater than 1 has exactly two positive factors. A composite integer greater than 1 has more than two.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related maths tools</h2>
        <p className="mt-2 leading-7 text-slate-700">For the square-root method with worked examples, read <Link href="/blog/prime-number-checker-guide" className="font-semibold text-teal-800 underline">how to check whether any number is prime</Link>.</p>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "tip-calculator") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Restaurant bill calculator</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Calculate a restaurant tip, the final bill and each person&apos;s share</h2>
        <p className="mt-4 leading-8 text-slate-700">Enter the bill amount, the tip percentage and the number of people sharing equally. The calculator shows the tip amount, bill plus tip, and the amount each person pays. It uses the same currency as the amount you enter and does not convert currencies.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to use the tip calculator</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Enter the bill amount before adding any extra tip.</li>
          <li>Enter the tip percentage as a number, such as 10 for a 10% tip.</li>
          <li>Enter the number of people who will split the bill equally.</li>
          <li>Select Run tool and review the tip, total bill and per-person amount.</li>
          <li>Check the restaurant receipt for any service charge or gratuity already included before paying.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Tip calculator formula and worked examples</h2>
        <p className="mt-3 rounded-xl bg-slate-50 p-4 font-semibold leading-7 text-slate-900">Tip = bill amount × tip percentage ÷ 100. Total = bill amount + tip. Per-person share = total ÷ number of people.</p>
        <p className="mt-4 leading-8 text-slate-700">For a bill of 2,000 and a 10% tip, the tip is 200 and the total is 2,200. If four people split the total equally, each person pays 550. For a $60 bill, a 15% tip is $9, an 18% tip is $10.80 and a 20% tip is $12. Split three ways, the final totals are $23, $23.60 and $24 per person. These are examples only; local tipping customs vary.</p>
        <p className="mt-4 leading-8 text-slate-700">On a bill of 30, a 15% tip is 4.50 (total 34.50), an 18% tip is 5.40 (total 35.40) and a 20% tip is 6 (total 36).</p>
      </section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Service charges, unequal splits and limitations</h2>
        <p className="mt-3 leading-8 text-slate-700">This calculator does not decide what tip is customary in a particular country, restaurant or situation. It does not detect taxes, service charges or gratuities printed on a receipt. If a service charge or tip is already included, check the receipt and adjust the amount you enter to avoid adding it twice. The split is equal; it does not calculate separate shares for people who ordered different items.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">How do I calculate a 10% tip?</h3><p className="mt-1 leading-7 text-slate-700">Multiply the bill by 10 and divide by 100. For a bill of 2,000, a 10% tip is 200.</p></div>
          <div><h3 className="font-bold text-slate-900">How do I calculate an 18% tip?</h3><p className="mt-1 leading-7 text-slate-700">Multiply the tip base by 18 and divide by 100. For a $60 tip base, 18% is $10.80.</p></div>
          <div><h3 className="font-bold text-slate-900">Can I split the bill between several people?</h3><p className="mt-1 leading-7 text-slate-700">Yes. Enter the number of people and the calculator divides the bill plus tip into equal shares.</p></div>
          <div><h3 className="font-bold text-slate-900">Does the calculator include service charge or tax?</h3><p className="mt-1 leading-7 text-slate-700">No. Check your receipt and include only the amount that should be used as the tip base.</p></div>
          <div><h3 className="font-bold text-slate-900">Can it split different orders separately?</h3><p className="mt-1 leading-7 text-slate-700">No. It calculates an equal split, not item-by-item or percentage-based shares.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related calculators and guide</h2>
        <p className="mt-2 leading-7 text-slate-700">For a worked explanation of the percentage formula, bill total and equal split, read the <Link href="/blog/tip-calculator-guide" className="font-semibold text-teal-800 underline">step-by-step tip calculation guide</Link>.</p>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "meta-title-checker") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">SEO title preview and review</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">SEO Title Checker: Review Your Page Title Before Publishing</h2>
        <p className="mt-4 leading-8 text-slate-700">Use this SEO title checker with the exact HTML title from a real page. It reports the character count and displays an approximate Google search-result preview so you can review whether the wording is clear, descriptive and aligned with the page content. It is a writing aid, not a ranking test or a guarantee that Google will display the same title.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to check and improve a page title</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Open the page you want to improve and copy its actual HTML title text.</li>
          <li>Paste that title into the Page title field and run the checker.</li>
          <li>Review the character count and the approximate search preview.</li>
          <li>Rewrite the title so it identifies the page&apos;s main purpose in natural language.</li>
          <li>Compare the proposed title with the visible H1 and page content, then publish only a version that accurately describes the page.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">What makes a useful SEO title?</h2>
        <p className="mt-3 leading-8 text-slate-700">Write a unique, descriptive title for each important page. Put the main topic first when that makes the page easier to understand, and add a concise brand name only when it helps identify the source. Avoid repeating near-identical keyword variations, generic boilerplate and promises that the page does not fulfil. There is no universal character limit that guarantees a full title will appear: Google may truncate or rewrite title links to fit the device and query.</p>
      </section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Accuracy and limitations</h2>
        <p className="mt-3 leading-8 text-slate-700">The preview is an estimate and cannot reproduce Google&apos;s full title-link systems, query context, device layout or future rewrites. Google can generate title links from the HTML title, visible headings, prominent page text, links and other signals. Character count alone is not a ranking factor or a reliable measure of pixel width. Review the live page and monitor Search Console after publishing changes.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">What is an SEO title?</h3><p className="mt-1 leading-7 text-slate-700">It is the page title specified in the HTML title element. Search engines may use it when creating the clickable title link in results.</p></div>
          <div><h3 className="font-bold text-slate-900">Is there a perfect title character limit?</h3><p className="mt-1 leading-7 text-slate-700">No fixed character count guarantees display. Search results can be truncated based on available width and may vary by query and device.</p></div>
          <div><h3 className="font-bold text-slate-900">Does a title checker improve rankings?</h3><p className="mt-1 leading-7 text-slate-700">No. It helps review wording and length, but it cannot predict rankings or replace useful page content and technical SEO.</p></div>
          <div><h3 className="font-bold text-slate-900">Why can Google show a different title?</h3><p className="mt-1 leading-7 text-slate-700">Google may use the visible heading, prominent text, links and other page signals when it considers another title more useful for the search.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related SEO tools and guidance</h2>
        <p className="mt-2 leading-7 text-slate-700">For Google’s explanation of how snippets are selected and why the displayed text can vary by query, read the <Link href="https://developers.google.com/search/docs/appearance/snippet" className="font-semibold text-teal-800 underline">Google Search Central snippet documentation</Link>.</p>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "meta-description-checker") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Meta description length and snippet preview</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Meta Description Checker: Preview Your Search Snippet</h2>
        <p className="mt-4 leading-8 text-slate-700">Use this meta description checker with the exact description from a real page. It counts characters and provides an approximate Google search snippet preview so you can review whether the summary is clear, specific and useful. It does not test rankings or guarantee that Google will display the same text.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to write and check a meta description</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Open the page and identify its main task, question or useful outcome.</li>
          <li>Write one or two natural sentences that accurately summarise that specific page.</li>
          <li>Put the main subject or task near the beginning when it reads naturally.</li>
          <li>Paste the draft into the checker and review the character count and preview.</li>
          <li>Compare the summary with the page title, visible heading and actual content before publishing.</li>
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">What length should a meta description be?</h2>
        <p className="mt-3 leading-8 text-slate-700">Google does not set a fixed character limit for meta descriptions. Search snippets can be shortened to fit the device or replaced with text from the page that better matches an individual query. A 120–160 character draft can be a practical editorial starting point, not a Google rule. Keep the summary as long as it needs to be to communicate the page accurately.</p>
      </section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Accuracy and common mistakes</h2>
        <p className="mt-3 leading-8 text-slate-700">A meta description is not a direct Google ranking factor. A clear description may help a searcher understand the result when Google uses it as a snippet, but it cannot guarantee clicks or rankings. Write unique summaries for important pages, avoid keyword lists and do not promise features that the page does not provide.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-bold text-slate-900">What is a meta description?</h3><p className="mt-1 leading-7 text-slate-700">It is a page-level HTML summary that search engines may use when generating a result snippet.</p></div>
          <div><h3 className="font-bold text-slate-900">Does Google have a 160-character limit?</h3><p className="mt-1 leading-7 text-slate-700">No. Google has no fixed character limit; snippets are shortened according to the available display space and query.</p></div>
          <div><h3 className="font-bold text-slate-900">Can a meta description improve rankings?</h3><p className="mt-1 leading-7 text-slate-700">It is not a direct ranking factor. A useful summary can help searchers assess whether a result matches their needs when it is shown.</p></div>
          <div><h3 className="font-bold text-slate-900">Why does Google show different snippet text?</h3><p className="mt-1 leading-7 text-slate-700">Google may select visible page text that better matches the user&apos;s query instead of the supplied meta description.</p></div>
        </div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related SEO tools</h2>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "nepali-date-converter") {
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Nepal date utility</p>
        <h2 className="mt-2 text-2xl font-black text-slate-950">Convert Nepali Bikram Sambat dates to English AD dates</h2>
        <p className="mt-4 leading-8 text-slate-700">Convert a Gregorian date into its Bikram Sambat (BS) equivalent, or convert a Nepali BS date into the Gregorian calendar. The converter supports dates from BS 1975 through BS 2099 and displays the weekday, Nepali month name and Devanagari digits.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">How to convert BS and AD dates</h2>
        <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
          <li>Choose the conversion direction: English AD to Nepali BS, or Nepali BS to English AD.</li>
          <li>Enter the date in year-month-day order, for example 2026-01-01 or 2082-09-17.</li>
          <li>Select Convert date and wait for the result.</li>
          <li>Check the converted year, month, day and weekday before copying it into a form or document.</li>
        </ol>
        <p className="mt-4 leading-7 text-slate-700">The converter accepts English or Nepali digits and common separators such as hyphens, slashes and dots. The date must be a real calendar date; invalid month lengths are rejected.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Supported date range and accuracy</h2>
        <p className="mt-4 leading-8 text-slate-700">Bikram Sambat month lengths vary by year, so a reliable conversion must use published calendar data rather than adding a fixed number of years or days. This tool uses a date-conversion library with a defined supported range. Dates outside that range are rejected instead of estimated.</p>
        <p className="mt-3 leading-8 text-slate-700">For citizenship records, passports, court documents, tax filings, banking records or government applications, compare the converted date with the original document and the relevant authority&apos;s calendar. This online result is not an official certificate.</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
        <div className="mt-4 space-y-4">{uniqueFaqItems.map((item) => <div key={item.q}><h3 className="font-bold text-slate-900">{item.q}</h3><p className="mt-1 leading-7 text-slate-700">{item.a}</p></div>)}</div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related Nepal tools</h2>
        <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}</div>
      </section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (["neb-gpa-calculator","nepal-land-area-converter","nepali-vat-calculator","nepal-share-calculator"].includes(tool.slug)) {
    const guides: Record<string, { eyebrow: string; heading: string; intro: string; steps: string[]; formula: string; example: string; caution: string }> = {
      "neb-gpa-calculator": {
        eyebrow: "NEB education calculator",
        heading: "Calculate NEB GPA using subject credit hours and grade points",
        intro: "Enter every subject shown on your grade sheet, including its credit hours and grade point. The calculator weights each subject by its credit hours, so a higher-credit subject contributes more to the final GPA than a lower-credit subject with the same grade point.",
        steps: ["Add or remove subject rows until the list matches your grade sheet.", "Enter the subject name and its credit hours exactly as shown by your school.", "Choose the corresponding grade point from the grade-point column; do not enter raw marks.", "Review the weighted points for every subject, total credits and final GPA out of 4.00."],
        formula: "GPA = Σ(subject credit hours × subject grade point) ÷ Σ(subject credit hours)",
        example: "If a subject has 3 credit hours and a grade point of 4.0, it contributes 12 weighted points. If all subjects together contribute 72 weighted points across 20 credit hours, GPA = 72 ÷ 20 = 3.60.",
        caution: "The displayed grade-point choices are a calculator assumption based on a commonly used NEB scale. Different programmes or updated directives may use different rules. Use the exact credit hours and grade points on your official grade sheet and confirm your result with NEB or your school."
      },
      "nepal-land-area-converter": {
        eyebrow: "Nepal land measurement converter",
        heading: "Convert Ropani, Aana, Paisa, Daam, Bigha, Kattha and Dhur",
        intro: "Convert traditional hill-region and Terai-region land units into square feet and square metres. Enter the values in the matching section; the tool calculates each system independently so an empty square-foot field does not hide the hill-unit result.",
        steps: ["For hill measurements, enter Ropani, Aana, Paisa and Daam in the first section.", "For a known square-foot area, enter the total in the square-feet section to see equivalent hill and Terai units.", "For Terai measurements, enter Bigha, Kattha and Dhur in the final section.", "Compare the square-foot and square-metre totals, then check the unit convention used in the original land record."],
        formula: "Hill: 1 Ropani = 5,476 sq ft = 16 Aana = 64 Paisa = 256 Daam. Terai: 1 Bigha = 72,900 sq ft = 20 Kattha = 400 Dhur.",
        example: "1 Ropani + 8 Aana = 5,476 + (8 × 342.25) = 8,214 square feet. One Bigha equals 72,900 square feet under the common Terai conversion.",
        caution: "These are standard unit conversions, not a land survey or title verification. Plot boundaries, official recorded area and local cadastral details must be confirmed with the relevant Land Revenue Office or Survey Office before a purchase, sale or legal filing."
      },
      "nepali-vat-calculator": {
        eyebrow: "Nepal VAT calculator",
        heading: "Add 13% VAT to a price or extract VAT from an inclusive total",
        intro: "Use the calculator to estimate VAT in Nepalese rupees. Choose whether the entered amount is before VAT or already includes VAT, and confirm the rate field before calculating.",
        steps: ["Enter the base price or VAT-inclusive total in NPR.", "Check the VAT percentage; 13% is preselected but the field can be edited.", "Choose Add VAT to base price or Extract VAT from VAT-inclusive price.", "Review the base amount, VAT amount and final inclusive amount separately."],
        formula: "Add VAT: VAT = base price × rate ÷ 100; total = base price + VAT. Extract VAT: base price = inclusive total ÷ (1 + rate ÷ 100).",
        example: "At 13%, NPR 1,000 before VAT produces NPR 130 VAT and NPR 1,130 including VAT. If NPR 1,130 already includes 13% VAT, the pre-VAT amount is NPR 1,000.",
        caution: "This is a simple arithmetic estimate. Exemptions, zero-rated supplies, registration status, invoice rules and special tax treatment are not assessed. Confirm the current law and transaction category with the Inland Revenue Department or a qualified tax professional."
      },
      "nepal-share-calculator": {
        eyebrow: "NEPSE share profit calculator",
        heading: "Estimate NEPSE share buying cost, selling proceeds and net profit",
        intro: "Enter the number of shares, purchase price and expected selling price. The calculator estimates charges using the editable broker commission, SEBON fee, DP charge and CGT assumptions, then shows the difference between gross and estimated net profit.",
        steps: ["Enter the whole-number share quantity and the buy price per share.", "Enter the expected sell price per share.", "Review broker commission, SEBON fee, DP charge and CGT assumptions; change them to match your transaction.", "Compare total buy cost, sale proceeds, charges, profit before CGT and estimated net profit."],
        formula: "Gross profit = (sell price − buy price) × shares. Estimated net profit = gross profit − estimated buy charges − estimated sell charges − estimated CGT.",
        example: "For 100 shares bought at NPR 200 and sold at NPR 220, gross price difference is NPR 2,000 before transaction charges and tax. The final estimate depends on the rates entered in the calculator.",
        caution: "Broker commission tiers, SEBON and DP charges, capital-gains tax and holding-period rules can change or depend on investor type. The editable defaults are assumptions, not a live broker tariff. Use your broker's contract note and current tax rules for the final settlement."
      }
    };
    const guide = guides[tool.slug];
    if (guide) return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-teal-700">{guide.eyebrow}</p><h2 className="mt-2 text-2xl font-black text-slate-950">{guide.heading}</h2><p className="mt-4 leading-8 text-slate-700">{guide.intro}</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">How to use this calculator</h2><ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Formula and worked example</h2><p className="mt-3 rounded-xl bg-slate-50 p-4 font-semibold leading-7 text-slate-900">{guide.formula}</p><p className="mt-4 leading-8 text-slate-700">{guide.example}</p></section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Accuracy and important limitations</h2><p className="mt-3 leading-8 text-slate-700">{guide.caution}</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2><div className="mt-4 space-y-4">{uniqueFaqItems.map((item) => <div key={item.q}><h3 className="font-bold text-slate-900">{item.q}</h3><p className="mt-1 leading-7 text-slate-700">{item.a}</p></div>)}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Related tools</h2><div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}{guideSlug && <Link href={`/blog/${guideSlug}`} className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">Read related guide</Link>}</div></section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  const nepalGuides: Record<string, { heading: string; intro: string; steps: string[]; example: string; note: string }> = {
    "nepali-date-converter": {
      heading: "Convert Nepali Bikram Sambat (BS) dates to Gregorian AD dates and back",
      intro: "Convert a date between Nepal's Bikram Sambat calendar and the Gregorian calendar. The converter runs locally in your browser using bundled calendar data, so the date calculation does not depend on a third-party CDN loading. It supports BS 1975–2099 and the corresponding Gregorian range.",
      steps: ["Choose English (AD) to Nepali (BS) or Nepali (BS) to English (AD).", "Enter the date in year-month-day order, such as 2026-01-01 or 2082-09-17.", "Use English or Devanagari digits; the converter normalizes supported date separators.", "Select Convert date and review the converted date, Nepali month name and weekday.", "For a government form, verify the date against the original document or relevant official record."],
      example: "For example, 2023-04-28 AD converts to 2080-01-15 BS (बैशाख), Friday. The result includes the date in Nepali digits as well.",
      note: "The converter uses a defined calendar-data range and rejects dates outside it or invalid month days rather than estimating. It does not determine public holidays, festival observances or official legal validity. Confirm important dates with the responsible authority."
    },
    "nepali-vat-calculator": {
      heading: "Calculate 13% Nepal VAT and extract VAT from an inclusive price",
      intro: "Use this calculator to add Nepal's standard 13% value added tax to a base price, or separate the VAT component from a VAT-inclusive total. The rate field is editable, so check whether a special rate or exemption applies to your transaction before calculating.",
      steps: ["Enter the amount in NPR, making clear whether it is before VAT or already VAT-inclusive.", "Keep the default 13% rate for a standard-rate example, or change it only when the applicable tax treatment is confirmed.", "Choose Add VAT for a base price or Extract VAT for an amount that already includes VAT.", "Review the base amount, VAT amount and final total separately, then compare the figures with the invoice."],
      example: "For a base price of NPR 1,000 at 13%, VAT is NPR 130 and the total is NPR 1,130. If NPR 1,130 already includes 13% VAT, the VAT component is NPR 130 and the base amount is NPR 1,000.",
      note: "This is an arithmetic calculator, not a determination that a supply is taxable at 13%. Nepal VAT registration, zero-rated supplies, exemptions, input-tax credits, invoice rules and other conditions depend on the VAT Act and current IRD guidance. Confirm the correct treatment with IRD or a qualified tax professional."
    },
    "nepali-number-converter": {
      heading: "Convert numbers into English words and Nepali digits",
      intro: "Enter a whole number to display its Devanagari digits and English number words using the thousand, lakh and crore grouping system. This is useful when preparing amounts, forms and notes that need Indian/Nepal-style number grouping.",
      steps: ["Enter a whole number using English or Nepali digits.", "Check the English words and Devanagari digit output.", "Copy the result only after checking the number against your source.", "For cheques or legal documents, follow the wording format required by the receiving institution."],
      example: "For example, 125000 is grouped as 1 lakh 25 thousand. The tool also displays the digits as १,२,५,०,०,०.",
      note: "The current tool supports whole numbers in its stated range and English words with lakh/crore grouping. It does not provide full Nepali-language spelling for every large number; verify wording before using it on an official cheque or document."
    },
    "nepal-phone-validator": {
      heading: "Check Nepal mobile number format and +977 country code",
      intro: "Check whether a mobile number matches the common 10-digit Nepal mobile format and view its international form with the +977 country code. This is a format check only.",
      steps: ["Enter the mobile number with or without spaces, hyphens or brackets.", "You may include the +977 or 977 country prefix.", "Review the local 10-digit number and international format.", "If the format is rejected, compare it with the number provided by the mobile operator."],
      example: "A local number such as 98XXXXXXXX is displayed internationally as +977 98XXXXXXXX when it matches the accepted format.",
      note: "A valid-looking number does not prove that a SIM is active, assigned, reachable or registered to a particular person. The tool does not contact telecom networks."
    },
    "gold-tola-gram-converter": {
      heading: "Convert gold and silver weight between tola and grams",
      intro: "Convert a jewellery or bullion weight from tola to grams, or grams back to tola. The converter uses the standard mass relationship of one tola to approximately 11.6638038 grams.",
      steps: ["Choose Tola to grams or Grams to tola.", "Enter the weight as a non-negative number.", "Read the converted weight and the conversion factor.", "Use the weight shown on the jeweller's scale for a purchase or sale calculation."],
      example: "1 tola = 11.6638 grams approximately. Therefore, 2.5 tola is about 29.1595 grams.",
      note: "This tool converts weight only. It does not provide live gold prices, purity testing, making charges, wastage, hallmark verification or a jewellery valuation."
    },
    "nepali-digit-converter": {
      heading: "Convert English digits to Nepali Devanagari digits",
      intro: "Convert the numerals 0–9 between English and Nepali Devanagari while leaving the rest of the text unchanged. It is useful for Nepali documents, notices, dates and everyday text.",
      steps: ["Type or paste a line containing numbers and text.", "Review the Nepali digit output and the English digit output.", "Choose the version you need and copy it.", "Check dates, phone numbers and account references carefully before submitting a form."],
      example: "The text 'नेपाल 2083 साल' becomes 'नेपाल २०८३ साल' in Nepali-digit form.",
      note: "Only the digits are converted. Words, punctuation, spaces and other characters remain as entered; the tool does not translate the text."
    },
    "nepali-calendar": {
      heading: "View a Bikram Sambat month with Gregorian dates",
      intro: "Choose a BS year and month to view the corresponding AD dates and weekdays. This calendar view is designed for checking date correspondence, not for replacing an official holiday notice.",
      steps: ["Enter a Bikram Sambat year within the displayed supported range.", "Choose one of the 12 Nepali months.", "Select Show calendar and review each BS day with its AD date and weekday.", "Check official government notices separately for public holidays and regional observances."],
      example: "A calendar row pairs one BS day with the Gregorian date on which that day falls and the weekday name.",
      note: "The calendar data has a defined supported range and may not include festival names or every local observance. Verify public holidays with the relevant government notice."
    },
    "loksewa-photo-resizer": {
      heading: "Resize and compress a photo for Loksewa and Nepal online forms",
      intro: "Prepare a JPEG photo under a selected 50 KB, 100 KB or 200 KB target and limit its maximum width or height. This can help with online forms that specify a file-size limit.",
      steps: ["Select a copy of the photo you want to resize.", "Choose the file-size target required by the form.", "Choose the maximum image dimension.", "Resize and download the JPEG, then check its file size and appearance before uploading."],
      example: "If an application form permits a photo up to 100 KB, select the 100 KB target and confirm that the downloaded file is below that limit.",
      note: "A file-size target alone does not guarantee compliance. Forms may also require a specific aspect ratio, pixel dimensions, background, crop or file format. Follow the exact vacancy or government notice."
    },
    "preeti-unicode-converter": {
      heading: "Convert legacy Preeti Nepali text to Unicode",
      intro: "Convert text encoded in the legacy Preeti font mapping into standard Unicode Devanagari, or reverse Unicode Nepali text back to Preeti encoding. This is useful when moving older Nepali documents into modern applications.",
      steps: ["Choose Preeti to Unicode or Unicode to Preeti.", "Paste text that is actually encoded in the selected format.", "Select Convert text and inspect the output.", "Copy the converted text and check it in the destination app with a compatible font."],
      example: "A paragraph copied from an old Preeti-encoded document may look like Latin characters until it is converted to Unicode Nepali.",
      note: "This converts character encoding, not the meaning of text. Mixed fonts, unsupported glyphs, formatting and non-Preeti text may need manual correction. Keep the original document."
    },
    "nepal-salary-tax-calculator": {
      heading: "Estimate Nepal individual salary tax for FY 2083/84",
      intro: "Use annual salary and the calculator's available tax-status and deduction inputs to estimate resident individual income tax for the selected fiscal year. Progressive bands apply to portions of taxable income rather than one flat rate to the entire salary.",
      steps: ["Choose the correct tax status and applicable options shown in the calculator.", "Enter annual salary and any supported deductions or allowances.", "Review the tax calculated in each band, total annual tax and monthly equivalent.", "Compare the estimate with payroll calculations and current Inland Revenue Department guidance."],
      example: "With progressive taxation, the first portion of taxable income is charged at its band rate, and only income in a higher band is charged at the higher rate.",
      note: "This estimate is based on the stated FY 2083/84 assumptions and does not automatically cover every benefit, deduction, credit, employment type or special tax status. Confirm the current law and your circumstances with IRD or a tax professional."
    },
    "nepal-electricity-bill-calculator": {
      heading: "Use Nepal's official ERC electricity bill calculator",
      intro: "Electricity charges depend on the applicable tariff category, consumption, connection details and current tariff schedule. ERC issued a new tariff directive in 2083, so a static rate table can become inaccurate. This page sends you to the live official calculator instead of reproducing old rates.",
      steps: ["Keep your latest NEA bill or meter details ready.", "Open the official ERC electricity calculator.", "Choose the correct consumer category, connection and fuse capacity shown for your account.", "Enter the billing-period consumption in kWh and select any applicable tariff option requested by the official tool.", "Review the result and compare the inputs with your actual NEA bill."],
      example: "Do not assume that a fixed number of units always has the same price. The applicable tariff schedule, category, minimum charges, taxes and later adjustments can change the final amount.",
      note: "Pdora does not calculate or guarantee an electricity bill from hard-coded tariff assumptions. Use ERC's current calculator and 2083 directive; the actual bill issued by NEA remains the final account statement."
    },
    "nepal-public-holidays-2083": {
      heading: "Check Nepal public holidays for Bikram Sambat 2083",
      intro: "Browse the 2083 BS holiday calendar and check each listed holiday's corresponding Gregorian date and any national, regional or community-specific note supplied with the calendar.",
      steps: ["Browse or search the holiday list by name or date.", "Check the BS date and its corresponding AD date.", "Read whether the notice applies nationally or only to a specified region or community.", "Confirm any work, school or bank closure with the latest official notice."],
      example: "A holiday listed with both BS and AD dates lets you match a Nepali calendar date to the Gregorian date used by many digital calendars.",
      note: "This transcription follows the Ministry of Home Affairs 2083 notice; its source page shows last updated 2083-04-22. It is not a live feed. Government amendments and local closures may differ, so confirm the latest notice from the Government of Nepal or the relevant provincial or local authority before making travel or work plans."
    },
    "nepali-unicode-typing": {
      heading: "Type Nepali Unicode using a Roman English keyboard",
      intro: "Type with an English keyboard using a Nepali keyboard layout (Romanized or Traditional) and convert the input into Devanagari Unicode text in your browser. You can then copy the result into messages, assignments, forms or documents that support Unicode.",
      steps: ["Choose a typing layout (Romanized or Traditional).", "Type your text using that layout's key mapping, then press Convert.", "Correct names, uncommon words and punctuation before copying.", "Paste the Unicode text into the destination application and check font support."],
      example: "With the Romanized layout, typing 'nms/te mero deS nepal ho' gives नमस्ते मेरो देश नेपाल हो. Typing plain English-sounding spellings such as 'namaste' does not give नमस्ते, because this is a key-mapping layout, not a phonetic converter.",
      note: "The layouts map keys to Devanagari characters (for example 'S' gives श and '/' forms the halant); they do not guess spellings from pronunciation. Review names, technical terms and official text manually; the tool does not translate English into Nepali."
    }
  };
  if (tool.category === "Nepal" && nepalGuides[tool.slug]) {
    const guide = nepalGuides[tool.slug];
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-teal-700">Nepal utility guide</p><h2 className="mt-2 text-2xl font-black text-slate-950">{guide.heading}</h2><p className="mt-4 leading-8 text-slate-700">{guide.intro}</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">How to use the tool</h2><ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Example</h2><p className="mt-3 leading-8 text-slate-700">{guide.example}</p></section>
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Accuracy and limitations</h2><p className="mt-3 leading-8 text-slate-700">{guide.note}</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2><div className="mt-4 space-y-4">{uniqueFaqItems.map((item) => <div key={item.q}><h3 className="font-bold text-slate-900">{item.q}</h3><p className="mt-1 leading-7 text-slate-700">{item.a}</p></div>)}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Related Nepal tools</h2><div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}{guideSlug && <Link href={`/blog/${guideSlug}`} className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">Read related guide</Link>}</div></section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }

  if (tool.slug === "nepse-market-news" || tool.slug === "nepse-dividend-calculator") {
    const news = tool.slug === "nepse-market-news";
    const heading = news ? "Nepal stock market headlines, IPO and FPO updates" : "Calculate NEPSE cash dividend and bonus shares";
    const intro = news
      ? "Use this Nepal market news panel to discover recent NEPSE coverage, IPO and FPO announcements, allotment reporting and listed-company updates. The feed groups market headlines separately from public-issue coverage and links to the publisher's original article."
      : "Estimate a cash dividend and bonus-share entitlement from your eligible share quantity and a company's declared percentage. The calculator separates gross cash dividend, an editable withholding-tax assumption, estimated net cash and bonus shares.";
    return <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6"><div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-rose-700">Nepal stock market tools</p><h2 className="mt-2 text-2xl font-black text-slate-950">{heading}</h2><p className="mt-4 leading-8 text-slate-700">{intro}</p></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">{news ? "How the automatic news feed works" : "How the dividend estimate works"}</h2>{news ? <><p className="mt-4 leading-8 text-slate-700">The market feed searches for Nepal stock-market and NEPSE coverage. The IPO feed searches for public issue, FPO and allotment reporting. Headlines include a publisher label and publication time. The service refreshes its cached search results periodically; it is a discovery feed, not a live market terminal or an official exchange disclosure feed.</p><ol className="mt-4 list-decimal space-y-2 pl-5 leading-8 text-slate-700"><li>Open the NEPSE and Market Updates or IPO, FPO and Allotment Updates section.</li><li>Check the publisher and publication time shown below each headline.</li><li>Open the original article and read the complete report.</li><li>Confirm price-sensitive information with NEPSE and the listed company.</li><li>Confirm issue dates and allotment results with the issuer, issue manager, SEBON or CDSC.</li></ol></> : <><p className="mt-4 leading-8 text-slate-700">Cash dividend percentage is applied to the eligible paid-up or face-value basis specified in the company notice; it is not automatically a percentage of the current market price. The tool uses the share quantity and percentage entered by the user. Bonus shares are estimated by multiplying eligible shares by the declared bonus percentage.</p><ol className="mt-4 list-decimal space-y-2 pl-5 leading-8 text-slate-700"><li>Enter the number of shares eligible on the book-closure date.</li><li>Enter the cash dividend and bonus-share percentages from the company notice.</li><li>Adjust the withholding-tax assumption only after checking the applicable tax rule.</li><li>Review gross cash, estimated tax, net cash and bonus-share entitlement.</li><li>Compare the estimate with the final corporate-action notice and CDSC credit.</li></ol></>}</section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Official sources and limitations</h2><p className="mt-4 leading-8 text-slate-700">{news ? "Search feeds can contain duplicate stories, delayed coverage or results that mention a keyword without confirming an event. Headlines are not official notices, verified live prices, investment advice or a recommendation to buy or sell." : "The calculator does not connect to a Demat account, verify book-closure eligibility, determine fractional entitlements or calculate every investor's tax situation. Company resolutions and current law determine the final amount."}</p><div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold"><a className="text-teal-700 underline" href="https://www.nepalstock.com/" target="_blank" rel="noreferrer">NEPSE</a><a className="text-teal-700 underline" href="https://www.sebon.gov.np/" target="_blank" rel="noreferrer">SEBON</a><a className="text-teal-700 underline" href="https://meroshare.cdsc.com.np/" target="_blank" rel="noreferrer">CDSC Mero Share</a></div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2><div className="mt-5 space-y-5">{uniqueFaqItems.map((item) => <div key={item.q}><h3 className="font-bold text-slate-950">{item.q}</h3><p className="mt-2 leading-7 text-slate-600">{item.a}</p></div>)}</div></section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><h2 className="text-xl font-black text-slate-950">Related Nepal tools and guides</h2><div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}{guideSlug && <Link href={`/blog/${guideSlug}`} className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white">Read the detailed guide</Link>}</div></section>
      <HubBackLink slug={tool.slug} />
    </div></article>;
  }
  if (tool.slug === "nepal-forex-rates") {
    return (
      <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Nepal finance utility</p>
            <h2 className="mt-2 text-2xl font-black text-slate-950">Nepal Rastra Bank exchange rates today</h2>
            <p className="mt-4 leading-8 text-slate-700">Use this page to check Nepal Rastra Bank (NRB) foreign-currency buying and selling rates against the Nepalese rupee (NPR). The rate table is retrieved from NRB&apos;s published foreign-exchange data. It displays the publication date, currency code, quoted unit, buying rate and selling rate so you can compare currencies using the correct unit.</p>
            <p className="mt-3 leading-8 text-slate-700">The converter supports both foreign currency to NPR and NPR to foreign currency calculations. It uses the NRB buying rate when converting foreign currency into NPR and the NRB selling rate when estimating how much foreign currency NPR can buy.</p>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-black text-slate-950">How to convert foreign currency to Nepalese rupees</h2>
            <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
              <li>Wait for the latest available NRB rate date and currency table to load.</li>
              <li>Select the currency, such as USD, EUR, GBP, INR or JPY.</li>
              <li>Choose foreign currency to NPR (buying) or NPR to foreign currency (selling).</li>
              <li>Enter the amount and read the calculated estimate. Check the quoted unit shown for the currency.</li>
              <li>For a bank transaction, confirm the actual rate and fees with your bank or remittance provider.</li>
            </ol>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-black text-slate-950">How NRB buying and selling rates work</h2>
            <p className="mt-4 leading-8 text-slate-700">The buying rate is the NPR amount represented by the quoted foreign-currency unit when a bank buys that currency. The selling rate is the NPR amount charged for the same quoted unit when a bank sells it. The selling rate is normally higher than the buying rate.</p>
            <p className="mt-3 leading-8 text-slate-700">NRB may quote some currencies per 10 or 100 units instead of one unit. For example, if a currency is quoted per 100 units, the rate shown in the table applies to 100 units. Pdora uses the published unit in its calculations rather than assuming every rate is per one unit.</p>
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-700">
              <p className="font-bold text-slate-900">Calculation formulas</p>
              <p>Foreign currency to NPR = amount × buying rate ÷ quoted unit</p>
              <p>NPR to foreign currency = NPR amount × quoted unit ÷ selling rate</p>
              <p className="mt-2 text-xs text-slate-500">These are reference-rate estimates before any bank spread, service fee or remittance charge.</p>
            </div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-black text-slate-950">Why the displayed rate date may not be today</h2>
            <p className="mt-4 leading-8 text-slate-700">NRB publishes foreign-exchange rates on working days. If the page is opened on a weekend or public holiday, the latest available published working-day rate may be shown. A rate date earlier than today&apos;s date does not by itself mean the data is incorrect; check the publication date and compare it with NRB&apos;s official foreign-exchange page.</p>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-black text-slate-950">Accuracy, source and limitations</h2>
            <p className="mt-4 leading-8 text-slate-700">The source is Nepal Rastra Bank&apos;s official foreign-exchange API and, if that endpoint is unavailable, its official published foreign-exchange page. The data is presented as an NRB reference rate, not as a guaranteed cash, card, bank-counter or remittance quote. Individual banks and money changers may publish different customer rates and fees.</p>
            <p className="mt-3 leading-8 text-slate-700">If rates cannot be retrieved, the tool shows an error and lets you retry; it does not silently present an old value as today&apos;s rate. For a payment, exchange or accounting decision, verify the rate directly with NRB or the financial provider handling the transaction.</p>
            <a className="mt-3 inline-block text-sm font-semibold text-teal-700 underline" href="https://www.nrb.org.np/forex/" target="_blank" rel="noreferrer">Check Nepal Rastra Bank&apos;s official exchange rates</a>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-black text-slate-950">Frequently asked questions</h2>
            <div className="mt-5 space-y-5">
              {uniqueFaqItems.map((item) => <div key={item.q}><h3 className="font-bold text-slate-950">{item.q}</h3><p className="mt-2 leading-7 text-slate-600">{item.a}</p></div>)}
            </div>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="text-xl font-black text-slate-950">Related Nepal tools</h2>
            <p className="mt-3 leading-7 text-slate-700">Continue with another Nepal-focused calculator or converter:</p>
            <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-50">{item.name}</Link>)}{guideSlug && <Link href={`/blog/${guideSlug}`} className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">Read the NRB exchange-rate guide</Link>}</div>
          </section>
        </div>
      </article>
    );
  }

  const toolAdvice: Record<string, { example: string; accuracy: string; workflow: string; mistakes: string }> = {
    "qr-code-generator": { example: "Create a QR code for a public website, guest Wi-Fi network, business contact card or event details. Select the matching content type, enter the information and test the exported image with a second phone.", accuracy: "The generator encodes supplied text into a QR symbol in your browser. It does not validate a website, verify a phone number, encrypt information or make a destination safe.", workflow: "Choose the content type, review every field, select an error-correction level and high-contrast colours, generate the code, download PNG or SVG and test it at the intended screen or print size.", mistakes: "Do not publish Wi-Fi passwords or private contact data without permission. Avoid low contrast, cropping the quiet zone, very small print sizes and assuming a scanned URL is trustworthy." },
    "compound-interest-sip-calculator": { example: "Worked example: invest NPR 5,000 at the end of every month for 10 years and assume a 10% nominal annual return, compounded monthly. The calculator uses r = 0.10 ÷ 12 and n = 120. The SIP portion is 5,000 × [((1 + r)^n − 1) ÷ r]. If you also enter an initial NPR 20,000, that amount grows separately as 20,000 × (1 + r)^n. The total projected value is the sum of those two parts; the total contributed principal is NPR 620,000.", accuracy: "This is a fixed-rate mathematical projection, not a forecast or guarantee. The implementation treats the annual rate as a nominal rate divided by 12, assumes each SIP payment is made at month-end (these are month-end deposits), and compounds the initial amount monthly. It excludes market volatility, fund expenses, transaction costs, taxes, inflation, exit loads and missed or changing contributions. Actual mutual-fund NAV returns vary and can be negative.", workflow: "Run three scenarios using cautious, middle and optimistic annual-return assumptions rather than relying on one number. Compare projected value with total contributions (initial investment + monthly SIP × number of months). Change only one input at a time, and use the same investment horizon when comparing funds. Check a fund's official factsheet and expense ratio before making an investment decision.", mistakes: "Do not enter 10 when you mean 10 per month; the rate field expects an annual percentage. Do not confuse the initial lump sum with the monthly SIP. The calculator assumes month-end deposits, so it will differ from an SIP due at the beginning of each month. Do not interpret the projected gain as guaranteed profit or as a recommendation to buy a fund." },
    "resume-builder": { example: "Choose a CV layout, add your contact details, professional summary, experience, education, skills and optional projects or certifications. The live preview updates while you type; select Download CV as PDF and choose Save as PDF in the print dialog.", accuracy: "The builder formats the information you provide. It does not independently verify employment, qualifications, dates, contact details or ATS compatibility. Review every field and the final printed pages before applying.", workflow: "Start with a clean ATS-friendly layout such as Harvard Classic or Compact ATS for online applications. Tailor the summary and achievement bullets to the vacancy, use measurable results where truthful, then check the A4 PDF on desktop and mobile.", mistakes: "Avoid invented achievements, generic objective statements, spelling errors, excessive graphics and unprofessional email addresses. Keep dates consistent and do not include sensitive personal information unless the employer specifically requires it." },

    "email-signature-generator": { example: "Enter your real display name, role, company and the contact methods you want recipients to use. Preview the HTML, copy it and paste it into the signature settings of your email client, then send yourself a test message.", accuracy: "Email clients support different subsets of HTML and CSS. This generator creates a simple table-based signature, but the receiving client may remove colours, spacing or links. It cannot guarantee identical rendering in every mail app.", workflow: "Keep the signature compact, use readable contrast and include only contact details you are comfortable sharing. Paste the HTML into your mail client's signature editor, send a test to at least one other mail provider and check desktop and mobile rendering.", mistakes: "Do not paste the HTML into the normal message composer if your email app has a dedicated signature editor. Avoid oversized images, complex layouts, unverified links and personal details you do not want to publish." },
    "timezone-meeting-planner": { example: "Choose the date and local meeting time in the organiser's time zone, then select the participant cities. Compare the displayed local date, time and daylight-saving abbreviation before sending an invitation.", accuracy: "Time-zone rules can change when governments alter daylight-saving or standard-time policy. The result uses the time-zone database built into the current browser and cannot resolve every ambiguous time during a clock change without an explicit offset choice.", workflow: "Agree on one source time zone, choose a date rather than relying on a fixed UTC offset, and share the meeting in a calendar invitation that includes the zone. Recheck the result when scheduling far in advance or near daylight-saving transitions.", mistakes: "Do not assume a city keeps the same UTC offset all year. Check whether the converted time falls on the previous or next calendar day and avoid scheduling inside a daylight-saving gap or repeated hour." },
    "image-dpi-calculator": { example: "Enter the image's pixel width and height, then enter the intended printed width and height. The calculator reports horizontal and vertical pixels per inch and the pixel dimensions needed for a selected print resolution.", accuracy: "The result is a mathematical estimate based on the dimensions you enter. It does not inspect an image file, increase its actual detail or predict printer quality. PPI describes image pixels per inch; printer DPI describes physical ink or toner dots.", workflow: "Check the image's actual pixel dimensions in your device or image editor, confirm the print size and aspect ratio, and compare the lower of the horizontal and vertical PPI values with the print provider's requirement.", mistakes: "Do not confuse pixels with inches, use the wrong measurement unit or assume changing a DPI metadata field creates extra image detail. Upscaling adds pixels but cannot recover detail that was not captured." },
    "video-bitrate-calculator": { example: "Enter the clip duration and target file size, then subtract the audio bitrate and a small container-overhead allowance to estimate the video bitrate available to the encoder.", accuracy: "The result is an average-bitrate planning estimate, not a prediction of exact output bytes. Variable-bitrate encoding, codec, frame rate, scene complexity, audio format and container metadata affect the final file size.", workflow: "Choose a realistic target size, use the audio bitrate required by your project, reserve overhead, and run a short test encode. Inspect quality and actual file size before encoding the full video.", mistakes: "Do not allocate the entire bitrate budget to video if audio is also included. Check whether a file-size limit uses decimal MB or binary MiB and leave room for container overhead." },
    "markdown-table-generator": { example: "Paste tab-separated values with one row per line. The first row becomes the table header, each tab creates a column, and the preview shows the Markdown you can copy into a README or documentation page.", accuracy: "The generator converts plain tab-separated text into Markdown table syntax. It does not import spreadsheet formatting, formulas, merged cells or styling. Markdown rendering varies slightly between platforms.", workflow: "Prepare a clean TSV export, make sure the first row contains concise column headings, preview the result and paste it into the target Markdown editor. Check the rendered table on the destination platform.", mistakes: "Do not paste comma-separated CSV and expect commas to become columns; use tabs between cells. Check empty cells, line breaks and literal pipe characters because pipes must be escaped inside Markdown cells." },
    "loan-emi-calculator": { example: "For a NPR 1,000,000 loan at 10% annual interest over 60 months, compare the monthly EMI with the total repayment and total interest. The result assumes a reducing-balance loan with monthly payments.", accuracy: "The estimate excludes lender-specific fees, insurance, floating-rate changes, penalties and payment-date conventions. Your bank's repayment schedule is authoritative.", workflow: "Change one input at a time—principal, annual rate or loan term—and compare how EMI and total interest move. A longer term may lower the EMI but increase total interest.", mistakes: "Do not enter a monthly interest rate in the annual-rate field. Check that the term is in months and that the displayed amount is in the same currency as the loan." },
    "discount-percentage-calculator": { example: "A product priced at NPR 1,000 with a 20% discount costs NPR 800 before any extra fees. The tool also calculates what percentage one value is of another.", accuracy: "The result is arithmetic only and does not include delivery charges, coupons, tax or store-specific terms unless they are included in the input.", workflow: "Enter the original price and discount rate, then compare the final price and savings. Use the percentage fields separately when you want to calculate one value as a share of another.", mistakes: "Enter 20 for 20%, not 0.20. Check that the discount is between 0 and 100 and that the original price is not negative." },
    "percentage-change-calculator": { example: "Percentage change = (new value − original value) ÷ original value × 100. A move from 100 to 120 is a 20% increase; a move from 120 back to 100 is a 16.67% decrease because the baseline is now 120.", accuracy: "The original value is the denominator, so the calculation is undefined when the original value is zero. Negative baselines and values from different units or time periods need careful interpretation; the result is a mathematical comparison, not an explanation of why the value changed.", workflow: "Enter the starting value as the original and the later value as the new value. Keep both values in the same unit and compare like-for-like periods. Check whether the result is labelled as an increase or decrease before copying it.", mistakes: "Do not swap the original and new values. Do not confuse percentage change with percentage points or with the new value expressed as a percentage of the original. A reverse movement does not usually produce the same percentage magnitude." },
    "average-calculator": { example: "For 10, 20, 30 and 40, the mean is 25, the median is 25, the range is 30 and there is no repeated mode.", accuracy: "The mean can be strongly affected by extreme values. The mode may be absent or multiple values may share the highest frequency.", workflow: "Enter values separated by commas, semicolons or spaces. Review the count, mean, median, mode and range to understand the distribution rather than relying on the mean alone.", mistakes: "Do not include labels or currency symbols in the number list. Check decimal separators and make sure every value is intentional." },
    "fraction-calculator": { example: "For addition, 1/2 + 1/3 = 5/6. The calculator supports addition, subtraction, multiplication and division of fractions.", accuracy: "The calculator expects whole-number numerators and non-zero denominators. Division by a zero fraction is undefined.", workflow: "Enter both numerators and denominators, select the operation, then check the simplified fraction and decimal equivalent.", mistakes: "Do not put a denominator in the numerator field. Keep denominators non-zero and confirm the selected operation before using the result." },
    "age-calculator": { example: "Enter a date of birth and the date to calculate as of. The result is expressed as completed years, months and days.", accuracy: "The result depends on the dates entered and calendar month lengths. It is not an identity or legal age verification.", workflow: "Use the date of birth exactly as recorded and select the intended reference date. Check the day, month and year order in the input fields.", mistakes: "Do not swap the birth date and reference date. A reference date earlier than the birth date is invalid." },
    "date-difference-calculator": { example: "The calculator returns the absolute number of days between two dates and also gives approximate weeks and average months.", accuracy: "Weeks and average months are derived from the day count; calendar months have different lengths. The day difference does not count inclusive endpoints as separate extra days.", workflow: "Enter both dates in the same calendar and check whether you need elapsed days or an inclusive count for your task.", mistakes: "Do not interpret an average month as an exact calendar month. Check the start and end dates before copying the day total." },
    "time-duration-calculator": { example: "A start time of 09:00 and end time of 17:30 produces 8 hours 30 minutes. An end time earlier than the start is treated as crossing midnight.", accuracy: "The tool calculates clock duration and does not account for daylight-saving changes, unpaid breaks or shift rules.", workflow: "Enter both times in 24-hour format and decide whether the end time is on the same day or the following day.", mistakes: "Check AM/PM conversion when using a 12-hour clock and subtract breaks separately if the task requires paid working time." },
    "profit-margin-calculator": { example: "If an item costs NPR 700 and sells for NPR 1,000, gross profit is NPR 300 and gross margin is 30% of the selling price.", accuracy: "The calculator uses only the entered cost and selling price. It does not include overhead, tax, shipping, returns or other operating expenses.", workflow: "Enter unit cost and selling price on the same basis, then compare gross profit with the margin percentage.", mistakes: "Do not confuse profit margin (profit divided by selling price) with markup (profit divided by cost)." },
    "markup-calculator": { example: "A 25% markup on a NPR 800 cost adds NPR 200 and gives a selling price of NPR 1,000.", accuracy: "This calculation applies a markup percentage to cost. It does not calculate a target profit margin or include tax and overhead.", workflow: "Enter the cost and desired markup percentage, then review the markup amount and suggested selling price.", mistakes: "Do not enter the desired margin as though it were a markup. Margin and markup use different denominators." },
    "break-even-calculator": { example: "If fixed costs are NPR 50,000, selling price is NPR 500 and variable cost is NPR 300 per unit, break-even is 250 units before rounding to a whole unit.", accuracy: "The estimate assumes fixed costs and per-unit variable costs remain constant and all units sell at the same price.", workflow: "Use the same period for fixed costs and sales assumptions. Review both break-even units and break-even revenue.", mistakes: "Selling price must exceed variable cost. Do not mix monthly fixed costs with annual sales volume." },
    "sales-tax-calculator": { example: "Adding 10% tax to NPR 1,000 gives NPR 1,100. Removing 10% tax from NPR 1,100 gives a pre-tax amount of NPR 1,000.", accuracy: "The tool applies a simple percentage and does not determine which tax rate, exemption or jurisdiction applies to a transaction.", workflow: "Choose add-tax or remove-tax mode carefully, enter the amount and rate, then inspect the tax component and total.", mistakes: "When removing tax, enter the tax-inclusive amount. Do not simply subtract the percentage from the inclusive total." },
    "salary-breakdown-calculator": { example: "A monthly gross salary of NPR 50,000 with a 10% illustrative deduction produces NPR 5,000 estimated deductions and NPR 45,000 take-home.", accuracy: "This is a simple deduction-rate estimate, not a Nepal statutory payroll or income-tax calculator. It does not model allowances, social security, provident fund or progressive tax bands.", workflow: "Enter gross monthly salary and an assumed deduction percentage. Compare the estimated monthly and annual take-home values with an actual payslip.", mistakes: "Do not use this simple deduction field as a substitute for the Nepal salary tax calculator or an employer's payroll statement." },
    "savings-goal-calculator": { example: "Monthly savings needed = (target − current savings) ÷ months remaining. For a target of 120,000 in your chosen currency, 30,000 already saved and 9 months remaining, set aside 10,000 per month. If you save NPR 2,500 each week instead, compare the total planned contributions with the target before the deadline.", accuracy: "The tool projects the existing balance using the entered annual rate and estimates equal deposits at the end of each selected period. It divides the rate by 12 or 52 and compounds monthly or weekly. It excludes changing rates, bank-specific day-count rules, investment returns, inflation, fees, taxes and missed deposits; the result is illustrative, not guaranteed.", workflow: "Enter the target, current savings and months remaining. Choose weekly or monthly deposits and enter the annual rate offered by the account, or use 0% for a no-interest baseline. Recalculate after every deposit or deadline change.", mistakes: "Do not enter current savings as an extra amount to add to the target. Use months remaining, not the months since you started saving. Do not treat the estimated interest as a guaranteed bank return; check actual compounding, tax and fee rules." },
    "simple-interest-calculator": { example: "For NPR 10,000 at 5% simple interest for 2 years, interest is NPR 1,000 and the total is NPR 11,000.", accuracy: "Simple interest is calculated on the original principal and does not compound. Actual deposits or loans may use different conventions and fees.", workflow: "Check principal, annual rate and time period. Make sure the time is expressed in years as expected by the tool.", mistakes: "Do not enter a monthly rate as an annual rate or confuse simple interest with compound interest." },
    "commission-calculator": { example: "A 3% commission on NPR 100,000 in sales is NPR 3,000 before any deductions.", accuracy: "The estimate uses one flat commission rate and does not model tiered targets, refunds, taxes or employer-specific terms.", workflow: "Enter the eligible sales amount and commission percentage, then compare the result with the written commission agreement.", mistakes: "Check whether the rate applies to gross sales, net sales or collected revenue before relying on the amount." },
    "hourly-to-salary-calculator": { example: "At NPR 500 per hour for 40 paid hours each week, estimated annual gross pay is NPR 1,040,000 and average monthly gross pay is about NPR 86,666.67.", accuracy: "The estimate assumes 52 paid weeks and does not subtract leave, unpaid time, overtime rules, tax or other deductions.", workflow: "Enter the hourly wage and typical paid hours per week. Compare weekly, average monthly and annual gross figures.", mistakes: "Do not assume 4 weeks equals one average month. Check whether the hours entered are paid hours and whether work is available all year." },
    "tip-calculator": { example: "Tip = bill × tip percentage ÷ 100. On a bill of 2,000 in your chosen currency, a 10% tip is 200 and the total is 2,200. Shared equally by four people, that is 550 each.", accuracy: "The calculator applies a percentage to the entered bill and divides the bill plus tip equally among the people entered. It does not identify whether tax or service charge is already included, calculate itemised shares, or decide what tip is customary in a particular country or venue.", workflow: "Check the printed bill first, enter the amount that should be used as the tip base, choose the percentage and enter the number of people sharing equally. Review the tip amount, total and per-person share before paying.", mistakes: "Do not add another tip automatically if a service charge or gratuity is already included. Do not use an equal split when people ordered different amounts. Enter the tip as a percentage, such as 10 for 10%, and use a positive whole number of people." },
    "split-bill-calculator": { example: "A NPR 3,000 bill plus NPR 200 extra split between four people gives NPR 800 per person.", accuracy: "The tool divides the total evenly. It does not calculate unequal shares, itemised orders or separate tax rates.", workflow: "Enter the bill, any extra amount and the number of people sharing it. Confirm whether everyone is paying an equal share.", mistakes: "Do not forget to include any extra charge or use the number of items instead of the number of people." },
    "bmi-calculator": { example: "A person weighing 70 kg and 1.75 m tall has BMI = 70 ÷ (1.75 × 1.75) = 22.86. Enter weight in kilograms and height in the unit requested by the fields.", accuracy: "BMI is a screening measure based on height and weight. It does not measure body fat directly and does not account for age, pregnancy, muscle mass or individual health conditions.", workflow: "Check the height unit first, enter current weight, calculate, then interpret the number using an appropriate age- and population-specific reference.", mistakes: "Do not enter centimetres into a metres field or interpret BMI as a diagnosis. For children and teenagers, adult BMI cut-offs are not appropriate." },
    "bmr-calculator": { example: "BMR estimates the energy your body uses at rest. The result changes with the selected formula, age, height, weight and sex input used by that formula.", accuracy: "BMR is an equation-based estimate, not a direct metabolic measurement. Total daily energy expenditure is higher than BMR for most people because it includes activity and digestion.", workflow: "Enter age, height and weight carefully, note which equation is used, then apply an activity multiplier only if the page provides a TDEE estimate.", mistakes: "Do not confuse BMR with maintenance calories or use an activity multiplier as if it were measured energy expenditure." },
    "unit-converter": { example: "For length, 1 metre equals 100 centimetres; for mass, 1 kilogram equals 1,000 grams. Select matching physical quantities before converting.", accuracy: "Conversions are only meaningful between compatible units. Temperature conversions use an offset formula, unlike simple multiplication for many length or mass units.", workflow: "Choose the quantity category, select source and target units, enter the value and check both the converted number and unit labels.", mistakes: "Do not convert mass as though it were weight force, mix volume with mass without density, or confuse Celsius and Fahrenheit formulas." },
    "ratio-simplifier": { example: "A ratio of 12:18 simplifies to 2:3 after dividing both terms by their greatest common divisor, 6.", accuracy: "The simplified ratio preserves the relationship between the entered values. It does not mean the original quantities can be changed independently.", workflow: "Enter both positive quantities, simplify, then multiply the reduced terms by the same factor if you need an equivalent larger ratio.", mistakes: "Do not divide only one side or compare quantities measured in different units without converting them first." },
    "gcd-lcm-calculator": { example: "For 12 and 18, GCD is 6 and LCM is 36. For positive integers, GCD × LCM equals the product of the two numbers.", accuracy: "The calculator is intended for integer inputs. The identity is useful as a cross-check for two non-zero positive integers.", workflow: "Enter whole numbers, inspect both the greatest common divisor and least common multiple, and use the result to simplify fractions or find common denominators.", mistakes: "Do not enter decimals when the tool expects integers. Check how the tool handles zero and negative values before relying on edge cases." },
    "prime-number-checker": { example: "29 is prime because its only positive factors are 1 and 29; 30 is composite because it is divisible by 2, 3 and 5.", accuracy: "A prime check applies to integers greater than 1. Zero, one and negative integers are not prime numbers.", workflow: "Enter a whole number, check the prime / not prime result and, for a composite number, find a divisor by hand to confirm it.", mistakes: "Do not classify 1 as prime or enter a decimal and interpret its result as an integer factorisation." },
    "random-number-generator": { example: "If the inclusive minimum is 1 and maximum is 6, each generated result is an integer from 1 through 6.", accuracy: "The output is generated by the browser's cryptographic random number source where supported. Random output does not guarantee fairness for regulated lotteries or gambling.", workflow: "Set a valid minimum and maximum, choose how many values to generate and check whether duplicate values are allowed by the tool.", mistakes: "Do not reverse the minimum and maximum or assume generated values are unique unless the option explicitly enforces uniqueness." },
    "dice-roller": { example: "Rolling two six-sided dice produces a total from 2 through 12. The displayed total is the sum of the individual die results.", accuracy: "A digital dice roll is a simulation and does not replace certified random equipment for regulated games.", workflow: "Choose the number of dice, roll, then inspect each die and the combined total rather than only the sum.", mistakes: "Do not confuse the number of dice with the number of sides or assume every total has the same probability." },
    "business-days-calculator": { example: "A Monday-to-Friday span contains five weekdays when no public holidays are excluded. Saturday and Sunday are omitted by this calculator.", accuracy: "This tool excludes weekends only unless it explicitly offers a holiday calendar. Nepal public holidays, local closures and organisation-specific workdays may change the actual count.", workflow: "Enter the start and end dates, confirm whether the endpoints are included as described by the result, and subtract applicable public holidays separately if needed.", mistakes: "Do not assume that excluding weekends also excludes Nepal government holidays or institution-specific leave days." },
    "unix-timestamp-converter": { example: "Unix timestamp 0 represents 1970-01-01 00:00:00 UTC. A 13-digit millisecond timestamp must be interpreted differently from a 10-digit seconds timestamp.", accuracy: "Unix timestamps represent elapsed time from the Unix epoch in UTC. Local display depends on the selected timezone and daylight-saving rules.", workflow: "Check whether the source value is in seconds or milliseconds, convert it, then compare the UTC output with the intended local timezone.", mistakes: "Do not paste milliseconds into a seconds field or confuse UTC with your device's local time." },
    "date-add-subtract-calculator": { example: "Adding 30 days to 1 January produces 31 January in a non-leap year. Calendar-month arithmetic is different from adding a fixed number of days.", accuracy: "The result depends on whether the tool adds calendar days or calendar months and how it handles month-end dates.", workflow: "Enter the starting date, choose add or subtract, enter the number of days and check the resulting date and year boundary.", mistakes: "Do not confuse 30 days with one calendar month or overlook leap years and month lengths." },
    "aspect-ratio-calculator": { example: "A 1920 × 1080 image has a 16:9 aspect ratio. If the width is changed proportionally to 1280 pixels, the matching height is 720 pixels.", accuracy: "The calculator preserves proportions mathematically; it does not inspect or resize the actual image file.", workflow: "Enter both dimensions or one dimension with a target ratio, then check the derived dimension before exporting your image.", mistakes: "Do not swap width and height or stretch an image to a different ratio unless cropping or distortion is intended." },
    "px-rem-converter": { example: "With a 16 px root font size, 24 px equals 1.5 rem. If the root size changes to 20 px, the same 24 px equals 1.2 rem.", accuracy: "The conversion depends on the root font size configured in the calculator and the CSS root font size used by the actual page.", workflow: "Set the correct root font size, enter the pixel or rem value, then verify the computed size in the browser's rendered layout.", mistakes: "Do not assume the root size is always 16 px or confuse rem with em, which depends on the parent element's font size." },
    "color-contrast-checker": { example: "Black text on a white background has a high contrast ratio, while light grey text on white may fail accessibility thresholds.", accuracy: "Contrast ratio is calculated from relative luminance. It does not assess font size, font weight, colour perception or every accessibility requirement.", workflow: "Enter foreground and background colours, inspect the contrast ratio and check the WCAG result for normal and large text.", mistakes: "Do not test only the brand colour in isolation; test the actual text/background pair and include hover, disabled and focus states." },
    "word-character-counter": { example: "The sentence 'Pdora helps students.' contains four words and includes spaces and punctuation in its character count according to the displayed counting rules.", accuracy: "Word and character counts can differ between apps because Unicode graphemes, emoji, punctuation and whitespace may be counted differently.", workflow: "Paste the final text, check words, characters with and without spaces, sentences and reading-time estimate, then compare with the destination platform's limit.", mistakes: "Do not assume emoji always count as one character or that character count includes spaces unless the label says so." },
    "reading-time-calculator": { example: "Estimated minutes = word count ÷ words per minute. A 1,000-word article at 200 WPM takes about 5 minutes; the same text at 150 WPM takes about 6.7 minutes. A 600-word article at 200 WPM takes about 3 minutes.", accuracy: "The tool counts whitespace-separated words and calculates a time estimate from the WPM value you enter. It shows seconds for estimates under one minute and one decimal place for longer estimates. Tables, code, unfamiliar terms, Nepali text, screen-reader use and reader familiarity can change actual reading time.", workflow: "Paste the complete article rather than only the introduction. Set a WPM assumption that fits the intended audience, note the word count and compare estimates using the same speed when reviewing drafts. Use a slower speed for dense technical material and a faster one only when the text is easy to scan.", mistakes: "Do not compare two estimates made with different WPM settings without noting the difference. Do not present the estimate as a promise of how long every reader will take. Check that the pasted text is complete and that the WPM field is a positive number." },
    "word-frequency-counter": { example: "In 'PDF tools save time; PDF tools are simple', the word 'PDF' appears twice when matching is case-insensitive.", accuracy: "Frequency depends on tokenisation, punctuation removal, case sensitivity and language-specific word boundaries.", workflow: "Paste the text, choose the counting options, then inspect frequent words and decide whether common stop words should be excluded.", mistakes: "Do not compare results from different case or punctuation settings as if they used identical counting rules." },
    "text-to-slug": { example: "A title such as 'Best PDF Tools for Students' can become the URL-friendly slug 'best-pdf-tools-for-students'.", accuracy: "Slug generation normalises text according to the tool's character and separator rules. Search engines do not require a specific slug format for ranking.", workflow: "Enter a concise page title, generate the slug, review transliteration and punctuation, then check that the final URL is unique and stable.", mistakes: "Do not change an established URL without a redirect or assume keyword stuffing in a slug improves rankings." },
    "json-formatter-validator": { example: "A JSON object such as { \"name\": \"Pdora\", \"active\": true } can be formatted with indentation and checked for valid JSON syntax.", accuracy: "A syntactically valid JSON document may still fail an application's schema or business rules. The tool does not prove data is trustworthy.", workflow: "Paste a small JSON sample, format or minify it, validate syntax and then test it against the target application's expected schema.", mistakes: "Do not use comments or trailing commas in strict JSON, and do not paste API credentials or confidential production payloads." },
    "base64-encoder-decoder": { example: "The text 'Hello' encodes to 'SGVsbG8=' in Base64 and decodes back to the original text.", accuracy: "Base64 is a reversible encoding, not encryption. Anyone with the encoded string can decode it without a secret key.", workflow: "Choose encode or decode, paste the input and compare the decoded output with the original sample.", mistakes: "Do not store passwords or secrets in Base64 expecting them to be protected." },
    "url-encoder-decoder": { example: "A space in a URL query component is commonly encoded as %20 or + depending on the form-encoding context.", accuracy: "URL component encoding and HTML form encoding are related but not identical. Encode the query value or path segment, not an entire URL indiscriminately.", workflow: "Select the correct mode, paste only the component you need to encode or decode, and test the final URL in the destination application.", mistakes: "Do not double-encode an already encoded value or encode protocol separators and slashes when they are part of the URL structure." },
    "hash-generator": { example: "The SHA-256 digest for a given text is a fixed-length 256-bit hash; changing one character produces a different digest.", accuracy: "A cryptographic hash is one-way and is not encryption. SHA-1 is no longer recommended for collision-resistant security use.", workflow: "Select the requested algorithm, enter a non-sensitive test string and compare the digest with an independent trusted implementation.", mistakes: "Do not use a plain hash as password storage or assume MD5/SHA-1 is suitable for modern security-sensitive integrity checks." },
    "image-compressor": { example: "A 2 MB JPEG may be reduced in size by lowering quality or dimensions, but fine text and image detail can become less clear.", accuracy: "Compression results depend on the source image, output format, quality and dimensions. Lossless and lossy formats behave differently.", workflow: "Keep the original, choose a target quality or file size, export a sample and inspect it at normal display size before processing a batch.", mistakes: "Do not repeatedly recompress an already lossy image or assume the smallest file is always the best output." },
    "image-format-converter": { example: "A JPEG can be converted to PNG, but converting it to PNG does not restore image detail lost in earlier compression.", accuracy: "Format conversion can change transparency, metadata, colour profiles and file size. JPEG does not support transparency; PNG and WebP have different capabilities.", workflow: "Choose an output format based on the destination, convert a copy and verify transparency, dimensions and visual quality after download.", mistakes: "Do not expect a format conversion to improve source quality or preserve transparency when exporting to JPEG." },
    "password-strength-checker": { example: "A longer unique passphrase is generally harder to guess than a short password built from predictable substitutions.", accuracy: "A strength estimate is heuristic and cannot guarantee that a password has not been exposed in a breach or reused elsewhere.", workflow: "Use the checker only with a sample or locally entered password if the page processes it in-browser; prefer a reputable password manager to generate and store unique credentials.", mistakes: "Never paste a real password into a service unless you have verified its privacy and processing model. Do not reuse a password because it scores highly." },
    "password-generator": { example: "A randomly generated 16-character password with a mix of character classes has far more possible combinations than a short predictable word.", accuracy: "Security depends on randomness, length, uniqueness and safe storage. A generated password is only as safe as the method and device used.", workflow: "Choose a suitable length and character set, generate a password, copy it directly to a password manager and avoid reusing it.", mistakes: "Do not send generated passwords in chat, store them in plain text or choose an unnecessarily restrictive character set that makes the password predictable." },
    "currency-converter": { example: "If the published rate is NPR 133 for USD 1, USD 10 converts to NPR 1,330 before any bank spread or fees.", accuracy: "Exchange-rate providers update at different times. Bank cash, card, remittance and market rates can differ from an indicative mid-market or central-bank reference.", workflow: "Check the rate source and timestamp, enter the amount and currencies, then compare the indicative result with the rate offered by your bank or provider.", mistakes: "Do not assume an online reference rate is the amount you will receive after fees or that buying and selling rates are identical." },
    "case-converter": { example: "Paste a sentence such as “Pdora makes online tasks easier” and compare uppercase, lowercase, title case and sentence case before copying the version you need.", accuracy: "Case rules differ for acronyms, names and language-specific letters. Title case is a formatting convention, not a grammar checker.", workflow: "Test a short paragraph first, preserve acronyms and proper nouns, then convert the full text.", mistakes: "Do not assume automatic title case will preserve every brand name or abbreviation." },
    "lorem-ipsum-generator": { example: "Choose the required paragraph, sentence or word count and generate placeholder copy to test a page layout before real content is ready.", accuracy: "Placeholder text is not meaningful copy and must not be published as factual or SEO content.", workflow: "Generate only enough text to test the design, then replace it with reviewed original writing.", mistakes: "Do not leave placeholder text on a public page or use it as a substitute for useful content." },
    "text-diff-checker": { example: "Paste the earlier text in the first box and the revised version in the second to inspect additions, removals and changed lines.", accuracy: "A text diff compares characters or lines; it does not decide whether a change is correct or preserve every rich-text style.", workflow: "Compare two plain-text versions and review each changed block before accepting edits.", mistakes: "Do not overlook whitespace-only changes or assume visually similar Unicode characters are identical." },
    "color-picker-palette": { example: "Select a colour or enter a HEX/RGB value, then inspect the generated palette and copy the exact colour code needed by your design.", accuracy: "Screen appearance varies with display calibration and colour profiles. A palette is a design aid, not an accessibility check.", workflow: "Record the HEX or RGB value and test it in the actual interface where the colour will be used.", mistakes: "Do not judge text readability from colour harmony alone; check contrast separately." },
    "remove-duplicate-lines": { example: "Paste a list with repeated entries and remove duplicates while keeping the first occurrence and original order.", accuracy: "Two lines that differ in spaces, letter case or Unicode characters may be treated as different values.", workflow: "Test with a short list containing exact repeats and near-matches before cleaning a large dataset.", mistakes: "Keep a copy of the source list and check whether case or whitespace should count as a duplicate." },
    "sort-lines": { example: "Paste one item per line and choose the required alphabetical or reverse ordering for a clean list.", accuracy: "Sorting follows text comparison rules and may not match numeric, date or language-specific ordering in every case.", workflow: "Try a small sample with numbers, uppercase letters and Nepali text to confirm the ordering.", mistakes: "Do not use alphabetical sorting when the original sequence carries meaning or priority." },
    "reverse-text": { example: "Enter a short phrase and choose whether to reverse its characters or its word order, then inspect the result.", accuracy: "Reversing characters can split combined Unicode graphemes, emoji sequences or Nepali conjuncts in unexpected ways.", workflow: "Use this utility for simple text transformations and verify multilingual output before reuse.", mistakes: "Do not use character reversal on complex scripts without checking that each visible character remains intact." },
    "whitespace-cleaner": { example: "Paste text with extra spaces, tabs or blank lines and inspect the normalized version before copying it.", accuracy: "Whitespace can be meaningful in code, fixed-width data, poetry and some document layouts.", workflow: "Choose a representative sample and compare line breaks before cleaning the full text.", mistakes: "Do not remove indentation from code or formatting where spaces affect meaning." },
    "character-frequency": { example: "Paste a sample to count how often each character appears and identify repeated letters, digits or symbols.", accuracy: "Counts depend on whether spaces, punctuation, case and Unicode code points are included separately.", workflow: "Compare a short known sample manually, then use the result to inspect larger text.", mistakes: "Do not interpret character counts as word frequency or language statistics without checking the counting rules." },
    "uuid-generator": { example: "Generate UUID v4 identifiers for test records, local development and non-secret unique IDs.", accuracy: "UUIDs are identifiers, not passwords or access-control secrets. Uniqueness is probabilistic rather than a substitute for database constraints.", workflow: "Generate IDs where needed and validate their format in the application that will store them.", mistakes: "Do not expose a UUID as the only protection for sensitive resources." },
    "html-encoder-decoder": { example: "Paste text containing characters such as ampersands, quotation marks and angle brackets to see their HTML entity representation.", accuracy: "HTML encoding helps represent special characters in markup but does not replace context-aware output escaping or sanitization.", workflow: "Encode for the correct HTML context and test the result in a safe local page or parser.", mistakes: "Do not treat encoded HTML as automatically safe in JavaScript, CSS, URL or attribute contexts." },
    "regex-tester": { example: "Enter a JavaScript regular expression and a sample string to inspect which text segments match and whether the pattern behaves as intended.", accuracy: "Regular-expression syntax and features vary between programming languages. A match does not prove that input is valid for every business rule.", workflow: "Test ordinary values, empty strings, boundary cases and malformed input before using a pattern in code.", mistakes: "Avoid overly complex patterns on untrusted large input because some expressions can cause excessive processing." },
    "jwt-decoder": { example: "Paste a JSON Web Token to inspect its header and payload claims in readable JSON form.", accuracy: "Decoding does not verify a JWT signature, issuer, audience, expiry or trustworthiness. The payload may contain sensitive information.", workflow: "Use a dummy or non-sensitive token and validate signature and claims with the trusted server-side library.", mistakes: "Never treat decoded claims as authenticated or paste production tokens into a public page." },
    "css-minifier": { example: "Paste CSS and minify whitespace and comments to create a smaller stylesheet for testing or deployment.", accuracy: "Minification does not guarantee visual correctness and can expose syntax errors that were hidden by a poorly tested workflow.", workflow: "Keep the original stylesheet, minify a copy and compare the rendered page across target screen sizes.", mistakes: "Do not deploy minified CSS without running the project's build and visual regression checks." },
    "json-to-csv": { example: "Provide an array of JSON objects with consistent fields and export rows as CSV for spreadsheet use.", accuracy: "Nested objects, arrays, missing keys, commas, quotes and line breaks need explicit handling; CSV cannot represent every JSON structure without flattening.", workflow: "Test a small array containing empty and quoted values, then inspect the CSV in the target spreadsheet application.", mistakes: "Do not assume a complex nested JSON document can be converted losslessly into a flat table." },
    "meta-title-checker": { example: "Paste a real page title and its target URL to review length and a search-result style preview.", accuracy: "Search engines may rewrite titles and truncate snippets differently by device, query and pixel width; character count alone is not a ranking score.", workflow: "Keep the page's main topic clear, place the most useful phrase naturally near the start and compare the title with the visible H1.", mistakes: "Avoid repeating keywords, boilerplate titles or titles that promise content the page does not provide." },
    "meta-description-checker": { example: "Paste the page's actual meta description to review its length and a search snippet preview.", accuracy: "Search engines may choose a different snippet from the page content. A description is not a direct ranking guarantee.", workflow: "Write a distinct, accurate summary of the page and make sure the visible content supports the promise.", mistakes: "Avoid keyword stuffing, duplicate descriptions and claims that are not supported by the page." },
    "keyword-density-checker": { example: "Paste the page copy and enter a phrase to see how often it appears relative to the total text.", accuracy: "Keyword density is a descriptive count, not a target percentage or a reliable ranking formula.", workflow: "Use the output to spot accidental repetition, then judge the wording by usefulness and natural readability.", mistakes: "Do not add repeated keywords merely to reach a numerical density." },
    "robots-txt-generator": { example: "Enter the site host, sitemap location and crawler rules, then review the generated robots.txt before publishing it at the domain root.", accuracy: "Robots.txt controls crawler access but does not remove a URL from search results or protect private information.", workflow: "Test the file with the relevant search-engine robots tools and keep important public pages crawlable.", mistakes: "Do not block CSS, JavaScript, key pages or the entire site unintentionally." },
    "sitemap-generator": { example: "Enter canonical public URLs and generate an XML sitemap for pages you want search engines to discover.", accuracy: "A sitemap helps discovery but does not guarantee crawling, indexing or ranking. Redirected, blocked, duplicate and noindex URLs should not be included.", workflow: "Use absolute canonical URLs, submit the sitemap in Search Console and update it when public pages change.", mistakes: "Do not include private pages, tracking URLs, duplicate routes or URLs that return errors." },
    "open-graph-preview": { example: "Enter the exact title, description and image URL to preview how a page may appear when shared on social platforms.", accuracy: "Platforms can cache previews and apply their own image dimensions, title limits and fallback behaviour.", workflow: "Use an absolute publicly accessible image URL, check the crop and test the live page with platform debuggers.", mistakes: "Do not rely on a local image path or assume every platform displays the same preview." },
    "url-query-parser": { example: "Paste a complete URL to inspect its protocol, host, path, query parameters and fragment separately.", accuracy: "URL parsing distinguishes encoded components and repeated parameters; malformed or relative URLs may behave differently.", workflow: "Test a URL containing multiple query values, percent-encoded characters and a fragment before using the output.", mistakes: "Do not share URLs that contain private access tokens or session identifiers." },
    "xml-formatter-validator": { example: "Paste XML to format its indentation and check whether its markup is well-formed.", accuracy: "Well-formed XML may still violate a required schema, namespace rule or application-specific contract.", workflow: "Validate a small sample and then test the result against the target XSD or consuming application.", mistakes: "Do not assume formatting alone verifies the document's meaning or schema compliance." },
    "notes-to-pdf": { example: "Write or paste notes, review the line breaks and create a PDF copy for sharing or printing.", accuracy: "PDF layout can vary with long lines, special characters, fonts and page breaks. Always inspect the exported document.", workflow: "Use headings and short sections, export the PDF and open it in a separate reader before sharing.", mistakes: "Do not assume the generated PDF preserves formatting from a rich-text editor unless it is shown in the preview." },
    "line-counter": { example: "Paste text to count its lines and compare the total with the expected line breaks in the source.", accuracy: "Different systems represent line endings differently, and a trailing newline can affect the reported count.", workflow: "Test a sample with blank lines and a final newline to understand the counting convention.", mistakes: "Do not confuse non-empty lines with total line breaks." },
    "sentence-counter": { example: "Paste a paragraph to count sentences and inspect how punctuation affects the result.", accuracy: "Abbreviations, decimal points, initials and multilingual punctuation can make sentence boundaries ambiguous.", workflow: "Compare a short sample with a manual count, especially where abbreviations or Nepali punctuation appear.", mistakes: "Do not treat an automatic sentence count as a grammar or readability assessment." },
    "email-extractor": { example: "Paste text and extract email-like strings for review before preparing a contact list.", accuracy: "A pattern match cannot prove that an address exists, accepts mail or belongs to the intended person.", workflow: "Review each extracted address, remove duplicates and obtain consent before sending bulk messages.", mistakes: "Do not use extracted contact details for unsolicited messages or assume every match is deliverable." },
    "url-extractor": { example: "Paste text to identify URL-like strings and review the links found in the content.", accuracy: "A syntactically plausible URL may be broken, malicious, redirected or inaccessible.", workflow: "Inspect each link's destination and protocol before opening or importing it into another system.", mistakes: "Do not open unknown links automatically or assume extraction verifies site safety." },
    "phone-number-extractor": { example: "Paste text to identify phone-number-like sequences and review the extracted values.", accuracy: "Number formats vary by country; a match does not confirm that a number is assigned, active or reachable.", workflow: "Check the country code and local format manually before saving or contacting a number.", mistakes: "Do not treat extracted numbers as verified identities or consent to contact." },
    "number-extractor": { example: "Paste a block of text to collect numeric sequences for review or further analysis.", accuracy: "The extraction may not distinguish dates, amounts, IDs, decimals and measurements without additional context.", workflow: "Review each number with its surrounding text before using it in a spreadsheet or calculation.", mistakes: "Do not assume every extracted number represents a quantity or a value in the same unit." },
    "hashtag-extractor": { example: "Paste social post text to collect hashtags and review which tags appear in the content.", accuracy: "A hashtag extractor finds text patterns; it does not measure popularity, relevance or platform reach.", workflow: "Remove duplicates and confirm each hashtag fits the post and platform conventions.", mistakes: "Do not add unrelated trending tags simply because they appear in an extracted list." },
    "remove-duplicate-words": { example: "Paste a sentence or list and remove repeated words while checking that the original meaning and order remain clear.", accuracy: "Duplicate detection can depend on case, punctuation and whitespace; repeated words may be intentional in natural language.", workflow: "Test a short paragraph first and compare the revised sentence with the source.", mistakes: "Do not automatically remove repeated words from legal, quoted or carefully edited text." },
    "find-replace-text": { example: "Enter the text to find and its replacement, then test the change on a short sample before applying it to a full document.", accuracy: "Plain-text replacement may be case-sensitive and can alter substrings inside larger words or identifiers.", workflow: "Check the number and context of matches, keep a source copy and review every replacement.", mistakes: "Do not replace common fragments globally without checking unintended matches." },
    "text-to-binary": { example: "Enter plain text to represent its characters as binary bytes and inspect the output grouping.", accuracy: "The binary output depends on character encoding, typically UTF-8; non-ASCII characters use multiple bytes.", workflow: "Convert a short English and Nepali sample, then decode it back to confirm the expected encoding.", mistakes: "Do not assume one character always maps to exactly eight bits." },
    "binary-to-text": { example: "Paste binary byte groups in the supported format to decode them into readable text.", accuracy: "Invalid bit groups or a mismatched character encoding can produce errors or replacement characters.", workflow: "Use a known UTF-8 sample and check byte grouping before decoding a longer value.", mistakes: "Do not interpret arbitrary binary data as text without knowing its encoding." },
    "text-to-hex": { example: "Enter text to view its encoded byte values in hexadecimal form.", accuracy: "Hex output represents bytes and depends on the character encoding; Nepali and emoji characters require multiple bytes.", workflow: "Test with a known short string and preserve the encoding used for later decoding.", mistakes: "Do not confuse hexadecimal text representation with encryption." },
    "hex-to-text": { example: "Paste hexadecimal byte pairs in the expected format and decode them into text.", accuracy: "Odd-length, invalid or incorrectly encoded hex sequences may fail or produce unreadable characters.", workflow: "Check that the input contains valid byte pairs and use the same character encoding as the source.", mistakes: "Do not assume every hexadecimal string represents UTF-8 text." },
    "morse-code-translator": { example: "Enter a short message and translate letters and numbers into Morse code or decode a supported Morse sequence.", accuracy: "Morse spacing separates letters and words; punctuation and language support may be limited by the tool's mapping.", workflow: "Use a simple test phrase first and check separators between each letter and word.", mistakes: "Do not rely on an unverified translation for emergency, aviation or safety-critical communication." },
    "palindrome-checker": { example: "Enter a word or phrase to check whether it reads the same forward and backward under the tool's comparison rules.", accuracy: "Results can change depending on whether spaces, punctuation and letter case are ignored.", workflow: "Test a simple known palindrome and check the displayed normalization rules for phrases.", mistakes: "Do not assume a phrase-level check uses the same rules as a strict character-by-character comparison." },
    "acronym-generator": { example: "Enter a phrase to create an initial-based acronym and review whether the result is understandable.", accuracy: "Automatic initials may not follow an organisation's naming convention or established abbreviation.", workflow: "Compare the generated acronym with common usage and edit it for clarity before publishing.", mistakes: "Do not assume the first-letter output is an officially recognised abbreviation." },
    "camel-case-converter": { example: "Enter a phrase and convert it to camelCase for a variable or property name.", accuracy: "Automatic word splitting may not preserve acronyms, punctuation or language-specific names exactly.", workflow: "Test names with numbers and acronyms, then confirm the result follows the target codebase convention.", mistakes: "Do not use generated identifiers without checking reserved words and naming rules." },
    "snake-case-converter": { example: "Enter a phrase and convert it to snake_case for filenames, variables or database fields.", accuracy: "Automatic conversion can change punctuation, accents and acronym boundaries.", workflow: "Review the output against the naming rules of the target framework or database.", mistakes: "Do not rename existing API fields or database columns without checking compatibility." },
    "kebab-case-converter": { example: "Enter a phrase and convert it to kebab-case for URL slugs, CSS classes or filenames.", accuracy: "Slug rules differ for accents, Unicode letters, repeated separators and reserved URL characters.", workflow: "Check the final slug for readability, uniqueness and compatibility with the target system.", mistakes: "Do not change an established public URL without planning a redirect." },
    "html-tag-stripper": { example: "Paste HTML markup to remove tags and inspect the remaining text content.", accuracy: "Removing tags does not necessarily preserve links, table structure, accessibility labels or meaningful spacing.", workflow: "Test a small fragment containing paragraphs, lists and links before processing a full page.", mistakes: "Do not use stripped text as a safe HTML sanitizer or as a replacement for parsing." },
    "csv-to-json": { example: "Paste CSV with a header row and convert its records into JSON objects for use in a script or API.", accuracy: "Delimiter, quoting, escaped quotes, empty cells and duplicate column names affect how CSV is parsed.", workflow: "Test a sample with commas inside quoted fields and missing values, then validate the JSON output.", mistakes: "Do not assume every CSV dialect uses commas or that all cells should be treated as strings." },
    "json-to-yaml": { example: "Paste valid JSON and convert it into YAML for configuration or data exchange.", accuracy: "YAML parsers can interpret strings, booleans, numbers and special characters differently depending on quoting and schema.", workflow: "Parse the generated YAML with the target application's parser before deploying it.", mistakes: "Do not paste secrets into public configuration tools or assume conversion validates application settings." },
    "json-escape-unescape": { example: "Paste a JSON string or escaped text and convert quote, slash and control-character escapes as required.", accuracy: "Escaping depends on whether the input is a JSON string, a complete JSON document or text embedded in another language.", workflow: "Test quotes, backslashes, newlines and Unicode characters, then parse the result in its target context.", mistakes: "Do not double-escape content or confuse string escaping with encryption." },
    "url-validator": { example: "Enter a URL to check its basic structure and supported format before using it in a link or configuration.", accuracy: "A structurally valid URL may still point to a dead, unsafe or unintended destination.", workflow: "Check the scheme, host and path, then test the destination separately using a trusted environment.", mistakes: "Do not treat syntax validation as malware scanning or proof that a site is trustworthy." },
    "email-validator": { example: "Enter an email address to check its basic syntax and common formatting issues.", accuracy: "Syntax validation cannot prove mailbox ownership, deliverability or consent; only a confirmation process can verify control.", workflow: "Correct obvious formatting errors and use a confirmation email when account ownership matters.", mistakes: "Do not reject unusual but valid addresses solely because they do not match a simplistic pattern." },
    "percentage-of-number-calculator": { example: "Enter the base number and percentage to calculate the corresponding amount, then compare it with the original value.", accuracy: "A percentage result depends on which number is treated as the base and whether the rate is entered as a percentage or decimal.", workflow: "Try a simple example such as 10% of 200 and confirm the result is 20 before entering larger figures.", mistakes: "Do not confuse percentage of a number with percentage increase or percentage-point change." },
    "color-converter": { example: "Enter a colour in a supported format such as HEX, RGB or HSL and compare its equivalent representations.", accuracy: "Conversions may round channel values and may not preserve wide-gamut or alpha-channel information in every format.", workflow: "Copy the converted code and test it in the target browser or design application.", mistakes: "Do not assume visually similar colours have identical contrast or accessibility." },
    "css-gradient-generator": { example: "Choose gradient colours, direction and stops, then preview the CSS before copying it into a stylesheet.", accuracy: "Browser rendering and colour interpolation can differ; complex gradients may need vendor or fallback handling in older environments.", workflow: "Test the generated CSS on the actual component and at different viewport sizes.", mistakes: "Do not rely on a gradient as the only way to communicate important information." },
    "roman-numeral-converter": { example: "Enter a supported integer or Roman numeral and convert it to the corresponding representation.", accuracy: "Traditional Roman numerals have a conventional range and notation rules; non-standard subtractive forms may be rejected.", workflow: "Test a known value such as 2026 and review the output before using it in a heading or label.", mistakes: "Do not use Roman numerals for arithmetic or assume every historical notation follows modern conventions." },
    "nepal-forex-rates": { example: "Check the published currency, buying and selling rate, unit multiplier and update date before converting an amount to NPR.", accuracy: "Published central-bank reference rates can differ from cash exchange, remittance, card and commercial-bank rates; a displayed rate may not be real-time.", workflow: "Use the published timestamp, choose the correct currency unit and compare the estimate with your bank or licensed provider before exchanging money.", mistakes: "Do not treat an indicative published rate as a guaranteed transaction quote or ignore the currency's quoted unit." },
    "nepse-market-news": { example: "Review the headline, publication time and original publisher link for recent Nepal market and IPO coverage.", accuracy: "News feeds can include delayed, duplicate or unrelated stories and are not a substitute for official NEPSE, SEBON, CDSC or company notices.", workflow: "Open the publisher's original report and cross-check market-sensitive facts with the responsible official source.", mistakes: "Do not make a buy or sell decision from a headline or an unverified social-media summary." },
    "nepse-dividend-calculator": { example: "Enter the eligible share quantity and announced cash or bonus dividend rate to estimate the gross entitlement and applicable deduction assumptions.", accuracy: "Dividend eligibility, book-close dates, withholding tax and bonus-share crediting depend on the company's official announcement and current tax rules.", workflow: "Compare the estimate with the book-close notice, shareholder record and company announcement before relying on it.", mistakes: "Do not treat the estimate as a confirmed CDSC credit or guaranteed dividend payment." },

    "nepali-date-converter": { example: "Choose AD → BS or BS → AD, enter a date in YYYY-MM-DD order and compare the displayed Nepali month, weekday and Devanagari digits with the source date.", accuracy: "Conversion is limited to the bundled calendar dataset range shown on the page. Dates outside that range are rejected; do not use an estimate as an official date certificate.", workflow: "Test one known AD date and one known BS date in both directions. Check leap-year and month-boundary dates before using a converted date on a form or legal record.", mistakes: "Do not swap month and day, mix BS and AD fields, or assume dates outside the supported calendar range can be extrapolated." },
    "nepali-vat-calculator": { example: "Enter a taxable base amount in NPR and choose Add VAT to calculate the 13% tax and inclusive total, or Remove VAT to split an inclusive price into its base amount and VAT component.", accuracy: "The calculator applies the selected rate mathematically; it does not decide whether a supply is taxable, exempt, zero-rated or eligible for input-tax credit under Nepal tax law.", workflow: "Check whether the quoted price already includes VAT. Compare the base, VAT and total with the invoice and current Inland Revenue Department rules.", mistakes: "Do not add VAT to an amount that already includes it, enter 13 instead of 13% where the field expects a percentage, or treat every transaction as VAT-taxable." },
    "nepal-land-area-converter": { example: "Enter Ropani, Aana, Paisa and Daam for hill units, Bigha, Kattha and Dhur for Terai units, or a square-foot value to see metric and local-unit equivalents.", accuracy: "The conversion uses fixed conventional area factors. It is not a cadastral measurement and cannot verify boundaries, plot shape, ownership or official land records.", workflow: "Read the result in square feet and square metres, then compare the normalized Ropani–Aana–Paisa–Daam or Bigha–Kattha–Dhur breakdown with the source document.", mistakes: "Do not mix hill and Terai units, enter square metres into a square-foot field, or rely on rounded decimals for a legal land transfer." },
    "nepali-number-converter": { example: "Enter a whole number and read the English words and Nepali Devanagari digits. The current number-to-words range follows the Indian grouping system of thousand, lakh and crore.", accuracy: "The converter supports non-negative safe integers up to 999,999,999. Nepali word spelling is only supplied for the smaller values implemented by the tool; larger values are shown in English words and Nepali digits.", workflow: "Check the comma grouping and read the generated words aloud before copying an amount into a cheque, receipt or form.", mistakes: "Do not enter decimals, negative values or numbers beyond the supported maximum. Review Nepali wording for values that the tool does not spell out." },
    "nepal-phone-validator": { example: "Paste a Nepal mobile number with or without spaces, brackets or the +977 country prefix to check the common 10-digit mobile format.", accuracy: "This is a format check only. It does not query a telecom operator, confirm SIM ownership, check whether a number is active or verify reachability.", workflow: "Normalize the number, confirm the local 10-digit version and use the +977 international format when a service requests a country code.", mistakes: "Do not mistake a format-valid number for an active subscriber or include an extra country prefix twice." },
    "gold-tola-gram-converter": { example: "Enter a gold or silver weight in tola or grams and switch direction to convert using the fixed tola-to-gram factor shown by the tool.", accuracy: "This converts mass only. It does not fetch today's gold or silver price, assess purity, or include making charges, wastage or dealer margins.", workflow: "Keep the unit visible when comparing jewellery quotations and multiply the converted weight by the separately verified rate per gram or tola if you need a price estimate.", mistakes: "Do not confuse grams with milligrams or treat a weight conversion as a live metal-price quotation." },
    "nepali-calendar": { example: "Select a Bikram Sambat year and month to view each supported BS day alongside its Gregorian date and weekday.", accuracy: "Calendar rows depend on the bundled date dataset and supported range. Festival labels and every local or government holiday are not guaranteed to be included.", workflow: "Check the year, month and weekday, then compare dates used for official appointments or forms with the relevant government notice.", mistakes: "Do not assume the calendar is a complete holiday list or extrapolate months outside the supported date range." },
    "nepali-digit-converter": { example: "Paste a sentence containing English and Nepali numerals to convert 0–9 into ०–९ and back while leaving words and punctuation unchanged.", accuracy: "The tool changes digit characters only. It does not translate Nepali or English text, change date formats or validate the meaning of a number.", workflow: "Convert a short sample first, then copy the desired Nepali-digit or English-digit output into your document.", mistakes: "Do not expect the converter to translate words or convert a number into words; check which output direction you are copying." },
    "loksewa-photo-resizer": { example: "Choose a photo, select a maximum file-size target such as 50 KB, 100 KB or 200 KB and choose the maximum image dimension before downloading the JPEG.", accuracy: "The tool resizes and compresses an image but cannot guarantee that a Loksewa or other application accepts its crop, background, aspect ratio, dimensions or file type.", workflow: "Keep the original photo, compare the downloaded pixel dimensions and file size with the vacancy notice, and inspect the image at full size before uploading.", mistakes: "Do not assume the file-size target alone satisfies an application. Check face framing, background, dimensions and the exact format required by the notice." },
    "neb-gpa-calculator": { example: "Add each subject, enter the credit hours and select the grade point printed on your grade sheet. The calculator multiplies each subject's credits by its grade point, adds the weighted points and divides by total credits.", accuracy: "The result is a credit-weighted GPA using the grade-point options displayed by the tool. Programme-specific rules, practical subjects, absent or NG treatment and official transcript rules may differ.", workflow: "Enter every subject exactly once, use the credit hours from the grade sheet, then inspect the subject-wise weighted-points table and total-credit denominator.", mistakes: "Do not take a simple average of subject grade points when credits differ, omit a subject, or substitute percentage marks for grade points." },
    "nepal-share-calculator": { example: "Enter the share quantity, buy price, sell price and fee assumptions to estimate purchase cost, sale proceeds, transaction charges, capital-gains tax and net profit or loss.", accuracy: "Brokerage slabs, SEBON and DP charges, CGT rules and tax treatment can change. Editable rates are assumptions and the result is not a broker contract note or official tax calculation.", workflow: "Set the correct buy and sell dates and applicable fee rates, compare the estimate with your broker's contract note and confirm current tax rules before filing.", mistakes: "Do not confuse gross price difference with net profit, forget per-transaction charges, or use a tax rate that does not match your holding period or investor category." },
    "preeti-unicode-converter": { example: "Paste text that was actually typed using the legacy Preeti font encoding, choose Preeti → Unicode or Unicode → Preeti and review the converted Devanagari text.", accuracy: "The tool converts character encoding, not document layout. Mixed fonts, copied Unicode text, unsupported glyphs and spelling ambiguities can produce output that needs manual correction.", workflow: "Keep the original text, convert a short paragraph first and verify names, conjuncts, punctuation and line breaks in the destination application.", mistakes: "Do not paste ordinary Unicode Nepali as if it were Preeti-encoded text or expect the converter to preserve page formatting, tables and images." },
    "nepal-salary-tax-calculator": { example: "Enter the annual taxable salary and select the applicable taxpayer assumptions to estimate progressive income tax for the fiscal year named on the calculator.", accuracy: "The result depends on the configured FY 2083/84 tax bands and selected assumptions. Allowances, deductions, rebates, marital status, employment category and later government amendments can change actual payroll tax.", workflow: "Use annual figures, review each progressive tax band and compare the estimate with your employer's payroll statement and current Inland Revenue Department guidance.", mistakes: "Do not apply one marginal rate to the entire salary, mix monthly income with annual tax bands or assume the estimate includes every deduction and rebate." },
    "nepal-electricity-bill-calculator": { example: "Use the official ERC calculator with the consumer category, connection details and kWh consumption shown on your latest NEA bill.", accuracy: "Pdora does not calculate a bill from hard-coded rates. ERC's current calculator and 2083 directive are the primary references; the NEA-issued bill remains the final account statement.", workflow: "Open the ERC calculator, enter the actual billing-period details, compare the result with the NEA bill and verify the applicable 2083 tariff notice.", mistakes: "Do not rely on old unit-rate tables, guess your fuse capacity or treat a third-party estimate as the official amount due." },
    "nepal-public-holidays-2083": { example: "Browse the listed 2083 BS holidays and check each Gregorian date, regional note and category before planning an appointment or work schedule.", accuracy: "The list is a reference and may omit institution-specific, regional or newly amended notices. Holiday applicability can vary by province, community and employer.", workflow: "Use the BS and AD date together, then confirm the latest Cabinet or responsible authority notice before booking travel or assuming an office is closed.", mistakes: "Do not assume every listed holiday applies nationwide or that a static list overrides a later official notice." },
    "nepali-unicode-typing": { example: "Select a layout, type a short phrase such as 'nms/te mero deS nepal ho' and review the Devanagari output before copying it into a document or message.", accuracy: "The tool applies a keyboard layout; it is not a phonetic converter and not a translator. Typing English-sounding spellings will not give the intended Nepali, so learn the key mapping of the layout you choose.", workflow: "Pick a layout, type a short phrase, convert, then proofread matras, halants, conjuncts, names and punctuation before using the text.", mistakes: "Do not type words the way they sound in English (for example 'namaste') and expect correct Nepali, and do not assume the tool translates English sentences." },

  };
  const toolIntroductions: Record<string, string> = {
    "compound-interest-sip-calculator": "This calculator projects two parts separately: an initial lump-sum investment that compounds monthly, and equal SIP contributions made at the end of each month. It uses the annual return you enter divided by 12 as a fixed monthly rate; it does not predict actual market performance.",
    "case-converter": "Choose a case style for the text you have already written. The converter changes letter casing; it does not proofread, translate or rewrite the meaning.",
    "prime-number-checker": "Prime numbers are integers greater than 1 with exactly two positive factors. The page reports whether a whole number is prime or not prime.",
    "json-to-yaml": "Use this converter when a configuration or data workflow expects YAML but your source data is already valid JSON. Conversion changes the representation; it does not validate the target application's configuration schema.",
    "date-difference-calculator": "Compare two calendar dates to calculate their elapsed difference. The day count is the base result; the displayed weeks and average months are derived values rather than counts of whole calendar months.",
    "json-formatter-validator": "Inspect JSON syntax, make a document easier to read with indentation, or minify it for compact transfer. Syntax validation does not check whether the data matches an API schema.",
    "base64-encoder-decoder": "Convert text to Base64 or decode a Base64 value back to text. Base64 is a transport encoding, not a way to protect confidential information.",
  };
  const toolSpecificSteps: Record<string, string[]> = {
    "reading-time-calculator": [
      "Paste the complete article, lesson, email or speech script into the text field, including the sections you want counted.",
      "Set the reading speed in words per minute (WPM). Compare 150, 200 and 250 WPM as planning assumptions rather than treating one speed as universal.",
      "Set the speaking speed separately when estimating a presentation or narrated script, then run the calculator.",
      "Review the word count, estimated reading time and estimated speaking time. Add pauses, slide changes and audience questions separately for a live presentation.",
      "The tool counts whitespace-separated words; tables, code, unfamiliar terms and text in a second language can take longer to understand than the estimate."
    ],
    "savings-goal-calculator": [
      "Enter the full savings target and the amount already saved. Use the same currency and include only money actually set aside for this goal.",
      "Enter the number of whole months remaining until the target date. The tool accepts 1–1,200 months.",
      "Enter the annual interest-rate assumption, from 0% to 100%. Use 0% first to see a no-interest baseline.",
      "Choose monthly or weekly deposits, run the calculation and review the required deposit per period, projected existing balance, estimated interest and projected total.",
      "Deposits are modelled at the end of each period with the annual rate divided across 12 or 52 periods. Check the account's real compounding, tax and fee rules before relying on the estimate."
    ],
    "percentage-change-calculator": [
      "Choose Calculate percentage change for a normal before-and-after comparison, or Find original value from final value when working backwards.",
      "For a normal change, enter the starting amount as Original value and the later amount as New value. Keep both values in the same unit and on the same measurement basis.",
      "For a reverse calculation, enter the known Final value and the Percentage change (%); the calculator estimates the original value.",
      "Run the calculation and check the percentage direction and change amount. A positive result is an increase and a negative result is a decrease.",
      "The forward formula needs a non-zero original value. Reverse mode requires a non-zero final value and a percentage change greater than -100%."
    ],
    "compound-interest-sip-calculator": [
      "Enter the amount you plan to invest at the end of each month in Monthly SIP (NPR). Enter 0 if you are not making monthly contributions.",
      "Enter the investment period in whole years, from more than 0 up to 100 years.",
      "Enter an expected annual return as a percentage, for example 8 for 8% per year. This is an assumption, not a promised rate.",
      "Enter any amount already invested in Initial investment (NPR), or leave it at 0.",
      "Read the estimated future value, total invested amount and estimated gain. Check that the total invested equals the initial amount plus monthly SIP multiplied by the number of months.",
      "Repeat with lower and higher return assumptions and compare the estimates; do not use a single scenario as a guaranteed outcome."
    ],
    "case-converter": [
      "Paste the text you want to change into the input area.",
      "Choose UPPERCASE, lowercase, Title Case or Sentence case.",
      "Read the converted text and check acronyms, names, headings and language-specific letters.",
      "Use Copy only after confirming that the result preserves the wording and punctuation you need."
    ],
    "prime-number-checker": [
      "Enter one whole-number integer; do not enter a decimal or a fraction.",
      "Run the check and read whether the value is prime or composite.",
      "The checker does not list factors; for a composite value, find one divisor by testing small primes up to the square root.",
      "Treat 0, 1 and negative integers as not prime, and verify any result used in a maths assignment."
    ],
    "json-to-yaml": [
      "Start with a complete JSON object or array that parses without syntax errors.",
      "Paste the JSON into the input field and run the conversion.",
      "Review indentation, list markers, quoted strings, booleans, numbers and empty values in the YAML output.",
      "Parse the output with the YAML parser used by your application before committing a configuration change."
    ],
    "date-difference-calculator": [
      "Enter the start date in the first date field.",
      "Enter the end date in the second field, using the same calendar and date format.",
      "Run the calculation and review the elapsed day count alongside the derived week and average-month values.",
      "Check whether your task needs elapsed days or an inclusive count that includes both calendar endpoints."
    ],
    "json-formatter-validator": [
      "Paste the complete JSON document, including its outer object or array brackets.",
      "Run validation or formatting and read any syntax error before copying the result.",
      "Choose readable formatting for review or minification for compact storage and transfer.",
      "Test valid output against the receiving application's schema and never paste production secrets into a public utility."
    ],
    "base64-encoder-decoder": [
      "Choose whether you want to encode plain text or decode an existing Base64 value.",
      "Paste the input using the expected text/Base64 format and run the selected operation.",
      "For a round-trip check, encode a harmless sample such as Hello and decode the result back to the original text.",
      "Do not use Base64 as encryption or as password protection; anyone can decode a Base64 string."
    ],
    "keyword-density-checker": [
      "Paste the body copy of one page, excluding navigation and unrelated site-wide text if you want a content-only measurement.",
      "Enter the exact target word or phrase, preserving the spelling and word order you want to count.",
      "Run the check and review total words, phrase occurrences and the approximate percentage.",
      "Use the number only to spot accidental repetition; edit for clarity and natural language rather than aiming for a density target."
    ],
    "robots-txt-generator": [
      "Enter only the crawler path you intend to restrict, such as /admin/; leave the field empty when no path should be blocked.",
      "Add the absolute HTTPS sitemap URL if the site has a public XML sitemap.",
      "Generate the file and inspect every User-agent, Allow, Disallow and Sitemap line.",
      "Save the result as robots.txt at the domain root, then test important URLs with the relevant search-engine robots testing tools."
    ],
    "sitemap-generator": [
      "Paste one absolute canonical HTTP or HTTPS URL per line; include only public pages you want search engines to discover.",
      "Remove duplicate URLs, tracking parameters, fragments, redirected URLs, error pages and pages marked noindex before generating.",
      "Generate the XML and check that each URL is correctly escaped and belongs to the intended site.",
      "Validate the XML, publish it at the intended sitemap path and submit that URL in Google Search Console; submission does not guarantee indexing."
    ],
    "open-graph-preview": [
      "Enter the exact title and concise description that describe the page being shared.",
      "Use the full public HTTPS URL for the page and a publicly accessible image URL, not a local file path.",
      "Generate the preview and inspect the HTML attribute values, image address and page URL.",
      "Add the matching Open Graph tags to the live page, then test the published URL with the destination platform's sharing debugger."
    ],
  };
  const title = tool.name;
  const taskDescription = tool.description.replace(/[.!?]$/, "");
  const categoryFallback = categoryAdvice[tool.category] ?? categoryAdvice.Math;
  const generatedAdvice = {
    example: `For example, use the ${title.toLowerCase()} with a small input whose expected result you can check. ${taskDescription}. Compare the displayed output with the original input and the format or units required by the destination.`,
    accuracy: `The ${title.toLowerCase()} processes the values or content you provide; its output is only as reliable as the input, selected options and supported formats. ${categoryFallback.accuracy}`,
    workflow: `Start with a representative sample in the ${title.toLowerCase()}, check each displayed option and inspect the result before using it. ${categoryFallback.workflow}`,
    mistakes: `For the ${title.toLowerCase()}, avoid unsupported input formats, mismatched units and assumptions that are not shown by the tool. ${categoryFallback.mistakes}`
  };
  const advice = toolAdvice[tool.slug] ?? generatedAdvice;
  const preparation: Record<string, string> = {
    PDF: "Keep an untouched copy of the original PDF. Check whether it contains scans, forms, bookmarks, annotations or digital signatures that may affect the result.",
    Finance: "Have the principal or amount, rate, currency and calculation period ready. Check whether the rate is annual or monthly and whether fees or taxes are included.",
    Text: "Prepare the exact text you want to process. Preserve a backup if you are replacing, removing, sorting or converting text in bulk.",
    Developer: "Prepare a small representative sample and know the target format or encoding. Do not use real passwords, API keys, private tokens or confidential source code.",
    Image: "Use a copy of the source image and check the required output format, dimensions, transparency and maximum file size before exporting.",
    Math: "Check the units and input format for each value. For dates, identify the start and end date; for percentages, confirm whether the value is entered as a number or decimal.",
    SEO: "Copy the exact page URL, title, description or content you intend to audit. Treat the output as a diagnostic aid and verify important findings on the live page.",
    Business: "Collect the relevant cost, selling price, revenue, wage or target figures. Confirm the time period and whether tax is included before calculating.",
    Nepal: "Check the applicable fiscal year, BS or AD date, NPR amount, local unit and eligibility conditions. Verify official matters with the responsible Nepalese authority."
  };
  const inputNote = preparation[tool.category] ?? "Prepare the source information requested by the tool and check the units, format and assumptions before processing.";
  // Keep only FAQs written for this tool or its category.
  return (
    <article className="mx-auto max-w-4xl px-4 pb-14 sm:px-6">
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">Complete tool guide</p>
          <h2 className="mt-2 text-2xl font-black text-slate-950">What is the {title}?</h2>
          <p className="mt-4 leading-8 text-slate-700">{tool.description} {toolIntroductions[tool.slug] ?? "Use the instructions below with a representative input, then verify the output against the requirements of the application or document where you plan to use it."}</p>
          
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">How to use the {title} step by step</h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 leading-8 text-slate-700">
            {toolSpecificSteps[tool.slug]
              ? toolSpecificSteps[tool.slug].map((step) => <li key={step}>{step}</li>)
              : <>
                  <li><strong>Prepare the right input.</strong> {inputNote} The task on this page is to {taskDescription.toLowerCase()}.</li>
                  <li><strong>Open the tool and read its labels.</strong> Confirm that you are using the correct utility. Read the field names, units, format hints and options before entering information.</li>
                  <li><strong>Enter a representative sample.</strong> If the task is unfamiliar, start with a small sample or values whose expected result you can check. This helps reveal input mistakes early.</li>
                  <li><strong>Use the available control.</strong> Some tools update automatically as you type; others require a Convert, Calculate or Process action. Follow the control shown in the workspace.</li>
                  <li><strong>Review the output.</strong> Check the result, compare it with the original or a known answer, and look for missing content, unexpected formatting or implausible values.</li>
                  <li><strong>Save or copy only after checking.</strong> Use the output only when it meets the requirements of your task. Keep the original until you no longer need it.</li>
                </>}
          </ol>
          
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">Example and practical use cases</h2>
          <p className="mt-4 leading-8 text-slate-700">{advice.example}</p>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">Accuracy, assumptions and limitations</h2>
          <p className="mt-4 leading-8 text-slate-700">{advice.accuracy}</p>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">Tips for a reliable workflow</h2>
          <p className="mt-4 leading-8 text-slate-700">{advice.workflow}</p>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">Common mistakes to avoid</h2>
          <p className="mt-4 leading-8 text-slate-700">{advice.mistakes}</p>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">Privacy and safe use</h2>
          <p className="mt-4 leading-8 text-slate-700">Use only the information needed for the task. Do not enter passwords, authentication codes, bank-card details, private keys or other secrets. For files or business records, review the site privacy policy and keep an untouched original until you have checked the output.</p>
          <p className="mt-4 leading-8 text-slate-700">When a result is important, keep a source copy and retain any supporting records required by your organisation. If you discover an error, return to the original input, correct it and repeat the process rather than trying to patch an unreliable output.</p>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">Frequently asked questions about {title}</h2>
          <div className="mt-5 space-y-5">
            {uniqueFaqItems.map((item) => <div key={item.q}><h3 className="font-bold text-slate-950">{item.q}</h3><p className="mt-2 leading-7 text-slate-600">{item.a}</p></div>)}
          </div>
        </section>
        <section className="rounded-2xl border border-teal-100 bg-teal-50 p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">Related tools and further reading</h2>
          <p className="mt-3 leading-7 text-slate-700">You may also find these related utilities useful for the next step in your workflow. Choose the tool that matches the task rather than repeating the same operation unnecessarily.</p>
          <div className="mt-4 flex flex-wrap gap-3">{related.map((item) => <Link key={item.slug} href={`/tools/${item.slug}`} className="rounded-lg border border-teal-200 bg-white px-3 py-2 text-sm font-semibold text-teal-800 hover:bg-teal-100">{item.name}</Link>)}{guideSlug && <Link href={`/blog/${guideSlug}`} className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800">Read the detailed guide</Link>}</div>
          <p className="mt-4 text-sm leading-7 text-slate-600">For the best result, read the instructions on the tool page, test a small input and verify the final output before using it in an important task.</p>
          <HubBackLink slug={tool.slug} />
        </section>
      </div>
    </article>
  );
}