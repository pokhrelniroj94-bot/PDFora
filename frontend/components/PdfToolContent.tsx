import Link from "next/link";
import { pdfToolContent } from "../lib/pdf-tool-content";
import { processingModeFor } from "../lib/pdf-processing-modes";
import { BROWSER_PDF_LIMITS } from "../lib/pdf-browser-limits";

const SITE = "https://pdora.tech";

function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * Server-rendered explanatory content for PDF tool pages that previously had none.
 * The processing sentence is derived from lib/pdf-processing-modes, the same registry
 * the tool widget uses for its privacy notice, so it cannot contradict the widget.
 */
export default function PdfToolContent({ slug }: { slug: string }) {
  const entry = pdfToolContent[slug];
  if (!entry) return null;
  const mode = processingModeFor(entry.endpoint);
  const url = `${SITE}/${entry.slug}`;
  const processing =
    mode === "browser"
      ? `This tool runs in your browser, so the file is not sent to the Pdora processing server. It accepts up to ${BROWSER_PDF_LIMITS.maxTotalBytes / (1024 * 1024)} MB and ${BROWSER_PDF_LIMITS.maxPages} pages per job; very large files may be slow on older phones. Password-protected PDFs may be rejected, so unlock them first if you know the password.`
      : "This tool needs the Pdora processing server, because the conversion cannot be done reliably inside the browser. The privacy notes on this page explain how files are handled. Do not upload documents you are not allowed to share.";

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "PDF Tools", item: `${SITE}/tools/category/pdf` },
      { "@type": "ListItem", position: 3, name: entry.name, item: url },
    ],
  };

  // Same shape as the shared ToolSEOContent schema, so these pages match the other PDF tool pages.
  const software = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: entry.name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    description: entry.intro,
    url,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <article className="mx-auto mt-12 max-w-3xl space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/" className="hover:text-teal-700">Home</Link><span className="mx-2">/</span>
        <Link href="/tools/category/pdf" className="hover:text-teal-700">PDF Tools</Link><span className="mx-2">/</span>
        <span aria-current="page" className="text-slate-700">{entry.name}</span>
      </nav>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-black text-slate-950">What {entry.name} does</h2>
        <p className="mt-4 text-sm leading-7 text-slate-700">{entry.intro}</p>
        <dl className="mt-5 grid gap-4 text-sm leading-7 text-slate-700 sm:grid-cols-2">
          <div><dt className="font-bold text-slate-950">You provide</dt><dd>{entry.input}</dd></div>
          <div><dt className="font-bold text-slate-950">You get</dt><dd>{entry.output}</dd></div>
        </dl>
        <p className="mt-5 text-sm leading-7 text-slate-600">{processing}</p>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-black text-slate-950">How to use it</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-7 text-slate-700">
          {entry.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-black text-slate-950">When it is useful</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700">
          {entry.useCases.map((item) => <li key={item}>{item}</li>)}
        </ul>
        <h3 className="mt-6 font-bold text-slate-950">Limits to know about</h3>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700">
          {entry.limits.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h2 className="text-2xl font-black text-slate-950">Common questions</h2>
        <div className="mt-4 space-y-5">
          {entry.faqs.map((faq) => (
            <div key={faq.q}>
              <h3 className="font-bold text-slate-950">{faq.q}</h3>
              <p className="mt-2 text-sm leading-7 text-slate-700">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-teal-100 bg-teal-50 p-6 sm:p-8">
        <h2 className="text-xl font-black text-slate-950">Related PDF tools</h2>
        <ul className="mt-4 space-y-2 text-sm leading-7 text-slate-700">
          {entry.related.map((item) => (
            <li key={item.slug}>
              <Link href={`/${item.slug}`} className="font-semibold text-teal-800 underline">{item.label}</Link> {item.why}.
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-slate-600">
          Browse every PDF tool in the <Link href="/tools/category/pdf" className="font-semibold text-teal-800 underline">PDF tools hub</Link>.
        </p>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(software) }} />
    </article>
  );
}
