"use client";

import { useEffect, useRef } from "react";
import { useAdvertisingConsent } from "./useAdvertisingConsent";

declare global {
  interface Window {
    atOptions?: {
      key: string;
      format: string;
      height: number;
      width: number;
      params: Record<string, never>;
    };
  }
}

/** Responsive 300x250 Adsterra banner for eligible PDF and utility tool pages. */
export default function AdsterraSkyscraper() {
  const allowed = useAdvertisingConsent();
  const slotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slot = slotRef.current;
    if (!allowed || !slot || slot.dataset.loaded === "true") return;

    window.atOptions = {
      key: "b5621ae74e6ef5fce838d2720e042d9d",
      format: "iframe",
      height: 250,
      width: 300,
      params: {},
    };

    const script = document.createElement("script");
    script.src = "https://bauval.org/22/b5621ae74e6ef5fce838d2720e042d9d";
    script.async = true;
    script.dataset.cfasync = "false";
    slot.dataset.loaded = "true";
    slot.appendChild(script);

    return () => {
      script.remove();
      if (slot.dataset.loaded === "true") delete slot.dataset.loaded;
    };
  }, [allowed]);

  if (!allowed) return null;

  return (
    <aside
      aria-label="Advertisement"
      className="pointer-events-auto mx-auto mb-8 block w-full max-w-[300px]"
    >
      <p className="mb-2 text-center text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        Advertisement
      </p>
      <div
        ref={slotRef}
        className="mx-auto h-[250px] w-[300px] max-w-full overflow-hidden bg-white"
      />
    </aside>
  );
}
