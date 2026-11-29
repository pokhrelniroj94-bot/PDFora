"use client";

import { useEffect, useState } from "react";

let pending: Promise<boolean> | null = null;

/** One shared request per page load: true = opt-in consent required (or unknown), false = not required. */
function fetchConsentRequired(): Promise<boolean> {
  if (!pending) {
    pending = fetch("/api/consent-region", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : { required: true }))
      .catch(() => ({ required: true }))
      .then((json: { required?: boolean }) => json.required !== false);
  }
  return pending;
}

/** null = still unknown, true = opt-in consent required (EU/EEA/UK/CH or unknown), false = not required. */
export function useConsentRequired(): boolean | null {
  const [required, setRequired] = useState<boolean | null>(null);
  useEffect(() => {
    let active = true;
    void fetchConsentRequired().then((value) => { if (active) setRequired(value); });
    return () => { active = false; };
  }, []);
  return required;
}
