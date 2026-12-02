import type { Metadata } from "next";
import { hasPublicAuthor, siteAuthor } from "../../lib/site-author";
import { hreflangMap } from "../../lib/i18n/routing";

const localizedAlternates = hreflangMap("/about");

export const metadata: Metadata = {
  title: "About Pdora",
  alternates: { canonical: "https://pdora.tech/about", ...(localizedAlternates ? { languages: localizedAlternates } : {}) },
  openGraph: { type: "website", url: "https://pdora.tech/about", siteName: "Pdora", title: "About Pdora", description: "Learn about Pdora, an independent platform of free PDF, text, finance and everyday utility tools in English, Nepali and Hindi." },
  description:
    "Learn about Pdora, an independent platform of free PDF, text, finance and everyday utility tools in English, Nepali and Hindi.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-4 text-4xl font-bold">About Pdora</h1>

        <p className="mb-8 text-gray-600">
          Free online tools for everyday digital tasks, in English, Nepali and Hindi.
        </p>

        <section className="space-y-6 leading-7">
          <div>
            <h2 className="mb-2 text-2xl font-semibold">What is Pdora?</h2>
            <p>
              Pdora is an independent online tools platform designed to make everyday digital tasks easier and more
              accessible. It brings together free tools that you can use directly in your browser.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-2xl font-semibold">What you can do here</h2>
            <ul className="list-disc space-y-1 pl-6">
              <li>PDF tools such as merge, split, compress and convert.</li>
              <li>Document management utilities.</li>
              <li>Text conversion and text tools.</li>
              <li>Finance and calculation tools.</li>
              <li>Productivity and everyday utilities.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 text-2xl font-semibold">Our goals</h2>
            <ul className="list-disc space-y-1 pl-6">
              <li>Make useful digital tools accessible for free.</li>
              <li>Provide simple and user-friendly interfaces.</li>
              <li>Improve accessibility for multilingual users.</li>
              <li>Focus on useful functionality and privacy-conscious processing.</li>
            </ul>
          </div>

          <div>
            <h2 className="mb-2 text-2xl font-semibold">Languages</h2>
            <p>
              Pdora is available in English, Nepali and Hindi. Some tools and guides are not yet available in every
              language; pages are only published in a language once they are ready.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-2xl font-semibold">Privacy</h2>
            <p>
              Documents can contain sensitive information. Pdora is designed to process uploaded files temporarily
              rather than maintain a permanent personal file library. For details, please read our Privacy Policy.
            </p>
          </div>

          {hasPublicAuthor() ? (
            <div>
              <h2 className="mb-2 text-2xl font-semibold">Site owner</h2>
              {siteAuthor.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={siteAuthor.photo} alt={siteAuthor.name ?? ""} width={96} height={96} className="mb-3 h-24 w-24 rounded-full object-cover" />
              ) : null}
              <p className="font-semibold">
                {siteAuthor.name}
                {siteAuthor.role ? ` — ${siteAuthor.role}` : ""}
              </p>
              {siteAuthor.bio ? <p className="mt-2 whitespace-pre-line">{siteAuthor.bio}</p> : null}
            </div>
          ) : null}

          <div>
            <h2 className="mb-2 text-2xl font-semibold">Contact Us</h2>
            <p>
              Questions, suggestions or a problem with a tool? Please use the Contact page and describe what you were
              trying to do.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
