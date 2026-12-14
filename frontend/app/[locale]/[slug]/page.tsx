import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PDForaTool from "../../../components/PDForaTool";
import Niroj77Tool from "../../../components/Niroj77Tool";
import ToolGuide from "../../../components/ToolGuide";
import { isLocale, isRoutable, SITE_URL, type Locale } from "../../../lib/i18n/config";
import { nepaliToolGuides } from "../../../lib/i18n/tool-guides-ne";
import { nepaliToolNames } from "../../../lib/i18n/pdf-tool-names-ne";
import { hindiToolGuides } from "../../../lib/i18n/tool-guides-hi";
import { hindiToolNames } from "../../../lib/i18n/pdf-tool-names-hi";
import { getNepaliPdfRoute, nepaliPdfRoutes } from "../../../lib/i18n/nepali-pdf-routes";
import { buildLocaleMetadata } from "../../../lib/i18n/metadata";
import NepseMarketDashboard from "../../../components/NepseMarketDashboard";
import ResumeBuilder from "../../../components/ResumeBuilder";
import NepaliStaticPage from "../../../components/NepaliStaticPage";
import KundaliTool from "../../../components/KundaliTool";
import GunaMilanTool from "../../../components/GunaMilanTool";
import HindiStaticPage from "../../../components/HindiStaticPage";

type Props = { params: Promise<{ locale: string; slug: string }> };

type PdfLocaleCopy = {
  names: Record<string, string>;
  guides: Record<string, { purpose: string; steps: string[]; caution: string }>;
  badge: string;
};

/** Locales that have dedicated PDF tool pages. Hindi stays unpublished (404 / noindex) until the publishing gate passes. */
const pdfLocaleCopy: Partial<Record<Locale, PdfLocaleCopy>> = {
  ne: { names: nepaliToolNames, guides: nepaliToolGuides, badge: "Pdora नेपाली PDF टुल" },
  hi: { names: hindiToolNames, guides: hindiToolGuides, badge: "Pdora हिंदी PDF टूल" },
};

function getPdfLocaleCopy(locale: string): PdfLocaleCopy | undefined {
  return isLocale(locale) ? pdfLocaleCopy[locale] : undefined;
}

export function generateStaticParams() {
  const nepali = [...Object.keys(nepaliPdfRoutes), "market", "resume-builder", "nepali-guna-milan", "nepali-janma-kundali", "privacy", "terms", "about", "contact"].map((slug) => ({ locale: "ne", slug }));
  const hindi = isRoutable("hi") ? [...Object.keys(nepaliPdfRoutes), "about", "privacy", "terms", "contact"].map((slug) => ({ locale: "hi", slug })) : [];
  return [...nepali, ...hindi];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (locale === "ne" && slug === "market") {
    return buildLocaleMetadata({
      locale,
      path: "/market",
      title: "NEPSE बजार ड्यासबोर्ड | Pdora",
      description: "NEPSE सूचकाङ्क, शेयर मूल्य, बजारका बढेका/घटेका शेयर र ऐतिहासिक चार्टको नेपाली ड्यासबोर्ड।",
    });
  }
  if (locale === "ne" && slug === "resume-builder") {
    return buildLocaleMetadata({
      locale,
      path: "/resume-builder",
      title: "नेपाली रिजुमे बिल्डर तथा CV टेम्प्लेट | Pdora",
      description: "२० व्यावसायिक टेम्प्लेट, प्रत्यक्ष A4 पूर्वावलोकन र PDF निर्यातसहित नेपाली रिजुमे तथा CV बनाउनुहोस्।",
    });
  }
  if (locale === "ne" && slug === "nepali-guna-milan") {
    const title = "३६ गुण मिलान क्याल्कुलेटर – परम्परागत अष्टकूट | Pdora";
    const description = "दुवै व्यक्तिको जन्ममिति, स्थानीय समय र जन्मस्थानबाट परम्परागत ३६ गुण अष्टकूट मिलान हेर्नुहोस्। गणना ब्राउजरमै हुन्छ।";
    return { title, description, alternates: { canonical: `${SITE_URL}/ne/nepali-guna-milan` }, robots: { index: true, follow: true }, openGraph: { type: "website", title, description, url: `${SITE_URL}/ne/nepali-guna-milan`, siteName: "Pdora" } };
  }
  if (locale === "ne" && slug === "nepali-janma-kundali") {
    const title = "नेपाली जन्मकुण्डली – वैदिक जन्म चार्ट र दशा | Pdora";
    const description = "जन्ममिति, सही स्थानीय समय र जन्मस्थानबाट लग्न, राशि, नक्षत्र, D1 र D9 जन्मकुण्डली बनाउनुहोस्। विवरण ब्राउजरमै गणना हुन्छ।";
    return { title, description, alternates: { canonical: `${SITE_URL}/ne/nepali-janma-kundali` }, robots: { index: true, follow: true }, openGraph: { type: "website", title, description, url: `${SITE_URL}/ne/nepali-janma-kundali`, siteName: "Pdora" } };
  }
  const staticMetadata: Record<string, { title: string; description: string }> = {
    privacy: { title: "नेपाली गोपनीयता नीति | Pdora", description: "Pdora ले फाइल, कुकी, AI र तेस्रो पक्षका सेवासँग सम्बन्धित जानकारी कसरी सम्हाल्छ भन्ने नेपाली नीति।" },
    terms: { title: "नेपाली सेवा सर्तहरू | Pdora", description: "Pdora का सेवा प्रयोग, फाइल, उपलब्धता र दायित्वसम्बन्धी नेपाली सर्तहरू।" },
    about: { title: "Pdora बारेमा | नेपाली", description: "Pdora का PDF टुल, नेपाल उपयोगी क्याल्कुलेटर र प्लेटफर्मको उद्देश्यबारे नेपाली जानकारी।" },
    contact: { title: "Pdora सम्पर्क | नेपाली", description: "Pdora का टुल सहायता, सुझाव र गोपनीयता प्रश्नका लागि नेपाली सम्पर्क जानकारी।" },
  };
  const hindiStaticMetadata: Record<string, { title: string; description: string }> = {
    privacy: { title: "हिंदी गोपनीयता नीति | Pdora", description: "Pdora में फ़ाइल प्रोसेसिंग, तकनीकी जानकारी, कुकी, विज्ञापन और बाहरी सेवा प्रदाताओं के डेटा प्रबंधन की जानकारी।" },
    terms: { title: "हिंदी सेवा की शर्तें | Pdora", description: "Pdora के ऑनलाइन टूल उपयोग, फ़ाइल जिम्मेदारी, परिणामों की जाँच और सेवा उपलब्धता की हिंदी शर्तें।" },
    about: { title: "Pdora के बारे में | हिंदी", description: "Pdora के PDF, कैलकुलेटर, टेक्स्ट और डेवलपर ऑनलाइन टूल के उद्देश्य और सुविधाएँ।" },
    contact: { title: "Pdora से संपर्क | हिंदी", description: "Pdora टूल में समस्या, सुझाव और गोपनीयता प्रश्न भेजने के तरीके देखें।" },
  };
  if (locale === "hi" && isRoutable("hi") && hindiStaticMetadata[slug]) {
    return buildLocaleMetadata({ locale: "hi", path: `/${slug}`, ...hindiStaticMetadata[slug] });
  }
  if (locale === "ne" && staticMetadata[slug]) {
    return buildLocaleMetadata({ locale, path: `/${slug}`, ...staticMetadata[slug] });
  }
  const route = getNepaliPdfRoute(slug);
  const pdfCopy = getPdfLocaleCopy(locale);
  if (!route || !pdfCopy || !isLocale(locale)) return { title: "Page not found", robots: { index: false, follow: true } };
  const name = pdfCopy.names[slug] ?? route.title;
  const guide = pdfCopy.guides[slug];
  return buildLocaleMetadata({
    locale,
    path: `/${slug}`,
    title: `${name} | Pdora`,
    description: guide?.purpose ?? route.description,
  });
}

export default async function NepaliPdfToolPage({ params }: Props) {
  const { locale, slug } = await params;
  if (locale === "ne" && slug === "market") {
    return <NepseMarketDashboard locale="ne" />;
  }
  if (locale === "ne" && slug === "resume-builder") {
    return <ResumeBuilder locale="ne" />;
  }
  if (locale === "ne" && slug === "nepali-guna-milan") {
    return <main lang="ne" className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6"><div className="mx-auto max-w-5xl"><h1 className="mb-6 text-center text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">नेपाली गुण मिलान क्याल्कुलेटर</h1><GunaMilanTool /></div></main>;
  }
  if (locale === "ne" && slug === "nepali-janma-kundali") {
    return <main lang="ne" className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6"><div className="mx-auto max-w-5xl"><h1 className="mb-6 text-center text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">नेपाली जन्मकुण्डली</h1><KundaliTool /></div></main>;
  }
  if (locale === "hi" && isRoutable("hi") && ["privacy", "terms", "about", "contact"].includes(slug)) {
    return <HindiStaticPage page={slug as "privacy" | "terms" | "about" | "contact"} />;
  }
  if (locale === "ne" && ["privacy", "terms", "about", "contact"].includes(slug)) {
    return <NepaliStaticPage page={slug as "privacy" | "terms" | "about" | "contact"} />;
  }
  const route = getNepaliPdfRoute(slug);
  const pdfCopy = getPdfLocaleCopy(locale);
  if (!pdfCopy || !isLocale(locale) || !isRoutable(locale) || !route) notFound();

  const guide = pdfCopy.guides[slug];
  const localizedName = pdfCopy.names[slug] ?? route.title;
  const localizedDescription = guide?.purpose ?? route.description;
  const commonProps = {
    endpoint: route.endpoint,
    title: localizedName,
    description: localizedDescription,
    multiple: route.multiple,
    accept: route.accept,
    downloadName: route.downloadName,
    fieldName: route.fieldName,
    formField: route.formField,
    formPlaceholder: route.formPlaceholder,
    queryField: route.queryField,
    queryDefault: route.queryDefault,
  };

  return (
    <main lang={locale} className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <header className="text-center">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">{pdfCopy.badge}</p>
          <h1 className="mt-3 text-3xl font-black text-slate-950 sm:text-5xl">{localizedName}</h1>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">{localizedDescription}</p>
        </header>
        <div className="mt-8">
          {route.component === "pdfora" ? <PDForaTool {...commonProps} /> : <Niroj77Tool {...commonProps} extraFields={route.extraFields} />}
        </div>
        {guide && <ToolGuide locale={locale} guide={{ ...guide, slug, name: localizedName, keyword: "", related: [], blogSlug: "" }} />}
      </div>
    </main>
  );
}
