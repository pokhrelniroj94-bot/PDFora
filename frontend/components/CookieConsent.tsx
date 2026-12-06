"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { useConsentRequired } from "../lib/consent-region";

const CONSENT_KEY = "pdora-advertising-consent";
type Choice = "accepted" | "rejected" | null;

/** Avoid a blocking popup. In opt-in regions, ads stay off until the visitor opens settings and opts in. */
export default function CookieConsent({ gaId }: { gaId?: string }) {
  const consentRequired = useConsentRequired();
  const [choice, setChoice] = useState<Choice>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      const stored = window.localStorage.getItem(CONSENT_KEY);
      setChoice(stored === "accepted" || stored === "rejected" ? stored : null);
    };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("pdora-ad-consent-change", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("pdora-ad-consent-change", sync);
    };
  }, []);

  const saveChoice = (next: Exclude<Choice, null>) => {
    window.localStorage.setItem(CONSENT_KEY, next);
    setChoice(next);
    setSettingsOpen(false);
    window.dispatchEvent(new Event("pdora-ad-consent-change"));
  };

  const loadAds = consentRequired === false || (consentRequired === true && choice === "accepted");

  return (
    <>
      {loadAds && gaId ? <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`} strategy="afterInteractive" /> : null}
      {loadAds && gaId ? <Script id="pdora-google-analytics" strategy="afterInteractive">{`
        window.dataLayer = window.dataLayer || [];
        function gtag(){window.dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${gaId}');
      `}</Script> : null}
      {loadAds ? <Script src="https://bauval.org/14/089d11ba123e2b25249865a2a0e2bd5d" strategy="afterInteractive" data-cfasync="false" /> : null}

      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="fixed bottom-3 right-3 z-[99] rounded-full border border-slate-300 bg-white/95 px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg backdrop-blur sm:bottom-5 sm:right-5"
        aria-label="Open privacy and advertising settings"
      >
        Privacy &amp; ad settings
      </button>

      {settingsOpen ? (
        <aside role="dialog" aria-modal="true" aria-label="Advertising privacy choices" className="fixed inset-x-3 bottom-14 z-[100] mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl sm:inset-x-auto sm:bottom-20 sm:right-5">
          <p className="text-sm font-bold text-slate-900">Advertising choices</p>
          <p className="mt-1 text-xs leading-5 text-slate-600">Pdora uses advertising partners that may store or access information on your device. In regions where opt-in is required, ads and analytics remain off until you allow them. You can change this choice later.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => saveChoice("accepted")} className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white">Allow advertising</button>
            <button type="button" onClick={() => saveChoice("rejected")} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Reject advertising</button>
            <button type="button" onClick={() => setSettingsOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700">Close</button>
          </div>
          {choice ? <p className="mt-2 text-xs text-slate-500">Saved choice: {choice === "accepted" ? "Advertising allowed" : "Advertising rejected"}.</p> : null}
        </aside>
      ) : null}
    </>
  );
}
