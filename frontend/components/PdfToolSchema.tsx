import { getPdfToolMetadata } from "../lib/i18n/pdf-tool-seo";

const SITE = "https://pdora.tech";

function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * BreadcrumbList + SoftwareApplication JSON-LD for PDF tool pages that do not render
 * PdfToolContent. Name and description come from the page's own metadata, so the
 * schema always matches the title and description shown to users. Same shape as
 * ToolSEOContent and PdfToolContent. Server component.
 */
export default function PdfToolSchema({ slug }: { slug: string }) {
  const meta = getPdfToolMetadata(slug);
  const title = typeof meta.title === "string" ? meta.title : slug;
  const name = title.replace(/\s*\|\s*Pdora$/, "");
  const description = typeof meta.description === "string" ? meta.description : undefined;
  const url = `${SITE}/${slug}`;
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "PDF Tools", item: `${SITE}/tools/category/pdf` },
      { "@type": "ListItem", position: 3, name, item: url },
    ],
  };
  const software = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    ...(description ? { description } : {}),
    url,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(software) }} />
    </>
  );
}
