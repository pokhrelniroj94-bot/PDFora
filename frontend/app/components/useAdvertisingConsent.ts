"use client";

/**
 * Ad placements are enabled for every visitor without an app-managed consent
 * cookie or localStorage preference. Ad providers remain responsible for
 * honoring applicable regional privacy requirements on their own scripts.
 */
export function useAdvertisingConsent(): boolean {
  return true;
}
