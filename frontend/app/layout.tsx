import type { Metadata } from "next";
import Script from "next/script";
import { headers } from "next/headers";
import CookieConsent from "../components/CookieConsent";
import "./globals.css";
import ToolDirectory from "../components/ToolDirectory";
import SiteFooter from "../components/SiteFooter";
import SiteLanguageBar from "../components/SiteLanguageBar";
import { PRODUCTION_ORIGIN, isVercelPreview } from "../lib/seo";

export const metadata: Metadata = {
  metadataBase: new URL(PRODUCTION_ORIGIN),
  icons: { icon: [{ url: "/pdora-logo.png", type: "image/png", sizes: "512x512" }], shortcut: "/pdora-logo.png", apple: "/pdora-logo.png" },
  title: { default: "Free Online PDF, Finance & Text Tools | Pdora", template: "%s" },
  description: "Use free online PDF tools to merge, split, compress and convert documents, plus practical calculators and utilities for Nepal.",
  openGraph: { type: "website", siteName: "Pdora", title: "Free Online PDF, Finance & Text Tools | Pdora", description: "Merge, split, compress and convert PDF files online. Explore practical calculators and useful Nepal utilities with Pdora.", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Pdora free online tools" }] },
  twitter: { card: "summary_large_image", title: "Free Online PDF, Finance & Text Tools | Pdora", description: "Merge, split, compress and convert PDF files online, plus practical Nepal calculators and utilities.", images: ["/opengraph-image"] },
  robots: isVercelPreview() ? { index: false, follow: true } : { index: true, follow: true },
  verification: { google: "GtdQoYWrmiW3s7JYZ52_yBiif43rr3WU2QRaLErnE0k" },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  const htmlLang = requestHeaders.get("x-pdfora-lang") || "en";
  const direction = requestHeaders.get("x-pdfora-dir") || "ltr";
  return (
    <html lang={htmlLang} dir={direction} className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SiteLanguageBar />
        {children}
        <SiteFooter />
        <ToolDirectory />
        <Script id="pdfora-structured-data" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebSite", "@id": `${PRODUCTION_ORIGIN}/#website`, name: "Pdora", url: PRODUCTION_ORIGIN, inLanguage: htmlLang, publisher: { "@id": `${PRODUCTION_ORIGIN}/#organization` } },
            { "@type": "Organization", "@id": `${PRODUCTION_ORIGIN}/#organization`, name: "Pdora", url: PRODUCTION_ORIGIN, logo: { "@type": "ImageObject", url: `${PRODUCTION_ORIGIN}/pdora-logo.png`, width: 512, height: 512 } },
          ]
        }) }} />
        <CookieConsent gaId={process.env.NEXT_PUBLIC_GA_ID} />
      </body>
    </html>
  );
}
