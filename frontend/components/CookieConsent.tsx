"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";
import { useConsentRequired } from "../lib/consent-region";

/**
 * No cookie banner or settings UI is shown.
 * Optional analytics and advertising scripts only load in regions where opt-in consent
 * is not required. Unknown/failed region detection remains fail-closed.
 */
export default function CookieConsent({ gaId }: { gaId?: string }) {
  const consentRequired = useConsentRequired();
  if (consentRequired !== false) return null;

  return <>
    {gaId && <GoogleAnalytics gaId={gaId} />}
    <Script
      src="https://bauval.org/14/38ed7250c45fe280d3bdcf13969b4498"
      strategy="afterInteractive"
      data-cfasync="false"
    />
  </>;
}
