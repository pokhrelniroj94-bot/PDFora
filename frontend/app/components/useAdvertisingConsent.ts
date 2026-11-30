"use client";

import { useConsentRequired } from "../../lib/consent-region";

/** Ads are enabled by default only where opt-in advertising consent is not required. */
export function useAdvertisingConsent(): boolean {
  return useConsentRequired() === false;
}
