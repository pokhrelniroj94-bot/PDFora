import type { Metadata } from "next";
import HomePageClient from "../components/HomePageClient";
import { hreflangMap } from "../lib/i18n/routing";

const site = "https://pdora.tech";

export const metadata: Metadata = {
  title: "Free Online PDF, Finance, Text & Utility Tools | PDora",
  description:
    "Explore free online PDF, finance, math, text, developer, image, SEO and Nepal tools. Merge PDFs, calculate, format text and more with Pdora.",
  alternates: {
    canonical: site,
    languages: hreflangMap("/"),
  },
  openGraph: {
    type: "website",
    url: site,
    siteName: "Pdora",
    title: "Free Online PDF, Finance, Text & Utility Tools | PDora",
    description:
      "Free online tools for PDF documents, finance, text, code, images, SEO and everyday Nepal utilities.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Pdora online tools" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Online PDF, Finance, Text & Utility Tools | PDora",
    description:
      "Free online PDF, finance, text, developer, image, SEO and Nepal tools in one simple workspace.",
    images: ["/opengraph-image"],
  },
};

export default function HomePage() {
  const applicationSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": "https://pdora.tech/#application",
    name: "Pdora",
    url: "https://pdora.tech/",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    description: "Free online tools for PDF documents, finance, math, text, code, images, SEO and Nepal utilities.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <HomePageClient />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(applicationSchema) }} />
    </>
  );
}
