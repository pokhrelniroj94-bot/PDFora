"use client";

import { useConsentRequired } from "../../lib/consent-region";

/**
 * Ads load by default only where opt-in consent is not required.
 * EU/EEA/UK/Switzerland and unknown locations remain blocked without a CMP.
 */
export function useAdvertisingConsent(): boolean {
  return useConsentRequired() === false;
}
