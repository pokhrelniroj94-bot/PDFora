"use client";

import Script from "next/script";
import { useConsentRequired } from "../lib/consent-region";

/**
 * No cookie popup or settings UI. Advertising scripts load by default in regions
 * where opt-in consent is not required. In EU/EEA, UK, Switzerland, and unknown
 * regions, ads remain off unless a compliant consent flow is added.
 */
export default function CookieConsent({ gaId }: { gaId?: string }) {
  const consentRequired = useConsentRequired();
  if (consentRequired !== false) return null;

  return (
    <>
      {gaId ? <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" /> : null}
      {gaId ? <Script id="pdfora-google-analytics" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){window.dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${gaId}');
      `}</Script> : null}
      <Script src="https://bauval.org/14/38ed7250c45fe280d3bdcf13969b4498" strategy="afterInteractive" data-cfasync="false" />
    </>
  );
}
