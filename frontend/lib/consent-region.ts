"use client";

import { useEffect, useState } from "react";

const KEY = "pdfora-consent-region-v1";

/** null = still unknown, true = opt-in consent required (EU/EEA/UK/CH or unknown), false = not required. */
export function useConsentRequired(): boolean | null {
  const [required, setRequired] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    try {
      const cached = sessionStorage.getItem(KEY);
      if (cached === "1" || cached === "0") { setRequired(cached === "1"); return; }
    } catch {}
    fetch("/api/consent-region", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { required: true }))
      .catch(() => ({ required: true }))
      .then((json: { required?: boolean }) => {
        const value = json.required !== false;
        try { sessionStorage.setItem(KEY, value ? "1" : "0"); } catch {}
        if (active) setRequired(value);
      });
    return () => { active = false; };
  }, []);
  return required;
}
