"use client";

import { useEffect, useState } from "react";
import { useConsentRequired } from "../../lib/consent-region";

const STORAGE_KEY = "pdfora-cookie-preferences-v1";

/**
 * Advertising code stays unloaded until the visitor opts in where consent is required
 * (EU/EEA, UK, Switzerland, or unknown location). Elsewhere ads load by default, unless the
 * visitor previously saved a choice that turns advertising off.
 */
export function useAdvertisingConsent(): boolean {
  const [saved, setSaved] = useState<boolean | null>(null);
  const required = useConsentRequired();

  useEffect(() => {
    const readConsent = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        setSaved(raw ? JSON.parse(raw).advertising === true : null);
      } catch {
        setSaved(null);
      }
    };

    readConsent();
    window.addEventListener("pdfora:consent-updated", readConsent);
    return () => window.removeEventListener("pdfora:consent-updated", readConsent);
  }, []);

  if (saved !== null) return saved;
  return required === false;
}
