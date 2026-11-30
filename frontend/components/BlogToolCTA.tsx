"use client";

import Link from "next/link";
import { trackConsentAwareEvent } from "../lib/analytics-client";
import type { Locale } from "../lib/i18n/config";

type BlogToolCTAProps = {
  blogSlug: string;
  href: string;
  label: string;
  calculator?: boolean;
  locale?: Locale;
};

export default function BlogToolCTA({ blogSlug, href, label, calculator = false, locale = "en" }: BlogToolCTAProps) {
  const isNepali = locale === "ne";
  const prompt: Record<Locale, string> = {
    en: calculator ? "Ready to use your own numbers? Open the interactive calculator." : "Ready to try this workflow? Open the matching tool.",
    ne: "यो काम आफ्नै उदाहरणसँग गर्न चाहनुहुन्छ? सम्बन्धित टुल खोल्नुहोस्।",
    hi: "इस प्रक्रिया को आज़माने के लिए संबंधित टूल खोलें।",
    bn: "এই কাজটি করতে সংশ্লিষ্ট টুলটি খুলুন।",
    ur: "اس عمل کو آزمانے کے لیے متعلقہ ٹول کھولیں۔",
    ar: "افتح الأداة المناسبة لتجربة هذه العملية.",
    es: "Abre la herramienta correspondiente para probar este proceso.",
    fr: "Ouvrez l’outil correspondant pour essayer cette méthode.",
    de: "Öffnen Sie das passende Tool, um diesen Ablauf auszuprobieren.",
    pt: "Abra a ferramenta correspondente para experimentar este processo.",
    zh: "打开相应工具来尝试此操作。",
    ja: "この手順を試すには、対応するツールを開いてください。",
  };
  const actionPrefix: Record<Locale, string> = {
    en: "Open",
    ne: "खोल्नुहोस्:",
    hi: "खोलें:",
    bn: "খুলুন:",
    ur: "کھولیں:",
    ar: "افتح:",
    es: "Abrir:",
    fr: "Ouvrir :",
    de: "Öffnen:",
    pt: "Abrir:",
    zh: "打开：",
    ja: "開く：",
  };
  const trackClick = () => {
    trackConsentAwareEvent("blog_to_tool_click", {
      blog_slug: blogSlug,
      tool_name: label,
      tool_path: href,
      language: locale,
    });
  };

  return (
    <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-teal-100 bg-teal-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm font-semibold text-slate-800">{prompt[locale]}</p>
      <Link
        href={href}
        onClick={trackClick}
        aria-label={`${actionPrefix[locale]} ${label}`}
        className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
      >
        {actionPrefix[locale]} {label}
      </Link>
    </div>
  );
}
