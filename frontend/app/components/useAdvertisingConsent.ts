"use client";

import { useEffect, useState } from "react";
import { useConsentRequired } from "../../lib/consent-region";

const CONSENT_KEY = "pdora-advertising-consent";

/** Ads load by default where opt-in is not required; otherwise only after explicit opt-in. */
export function useAdvertisingConsent(): boolean {
  const consentRequired = useConsentRequired();
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    const sync = () => setAccepted(window.localStorage.getItem(CONSENT_KEY) === "accepted");
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("pdora-ad-consent-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pdora-ad-consent-change", sync);
    };
  }, []);

  return consentRequired === false || (consentRequired === true && accepted);
}
