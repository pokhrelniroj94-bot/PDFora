"use client";

import Script from "next/script";
import { useAdvertisingConsent } from "./useAdvertisingConsent";

export default function AdsterraNative() {
  const allowed = useAdvertisingConsent();

  if (!allowed) return null;

  return (
    <section
      aria-label="Advertisement"
      className="mx-auto max-w-6xl px-4 py-6 sm:px-6"
    >
      <p className="mb-3 text-center text-[10px] font-semibold uppercase tracking-widest text-slate-400">
        Advertisement
      </p>

      <div className="min-h-[100px] overflow-hidden rounded-xl border border-slate-100 bg-white p-2">
        <Script
          src="https://bauval.org/21/e5eb2bd8b19a67996e6ef084b169ea5a"
          strategy="afterInteractive"
          data-cfasync="false"
          fetchPriority="high"
        />

        <div id="container-e5eb2bd8b19a67996e6ef084b169ea5a" />
      </div>
    </section>
  );
}
