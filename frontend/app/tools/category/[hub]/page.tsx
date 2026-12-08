import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blogPosts, isGeneratedGuide } from "../../../../lib/blog-posts";
import { hubSlugs, hubs, isHubSlug, resolveHubTool, type HubSlug } from "../../../../lib/tool-hubs";

const SITE = "https://pdora.tech";

function safeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function generateStaticParams() {
  return hubSlugs.map((hub) => ({ hub }));
}

export async function generateMetadata({ params }: { params: Promise<{ hub: string }> }): Promise<Metadata> {
  const { hub } = await params;
  if (!isHubSlug(hub)) return { title: "Page not found", robots: { index: false, follow: true } };
  const data = hubs[hub];
  const url = `${SITE}/tools/category/${hub}`;
  return {
    title: data.title,
    description: data.description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { type: "website", url, siteName: "Pdora", title: data.title, description: data.description },
    twitter: { card: "summary", title: data.title, description: data.description },
  };
}

export default async function HubPage({ params }: { params: Promise<{ hub: string }> }) {
  const { hub: hubParam } = await params;
  if (!isHubSlug(hubParam)) notFound();
  const hub = hubs[hubParam as HubSlug];
  const url = `${SITE}/tools/category/${hub.slug}`;

  const guides = hub.guides
    .map((slug) => blogPosts.find((post) => post.slug === slug))
    .filter((post): post is NonNullable<typeof post> => Boolean(post) && !isGeneratedGuide(post!.slug));

  const itemList = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: hub.h1,
    description: hub.description,
    url,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: hub.groups
        .flatMap((group) => group.slugs)
        .map((slug) => resolveHubTool(slug))
        .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool))
        .map((tool, index) => ({ "@type": "ListItem", position: index + 1, name: tool.name, url: `${SITE}${tool.href}` })),
    },
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE },
      { "@type": "ListItem", position: 2, name: "All Tools", item: `${SITE}/tools` },
      { "@type": "ListItem", position: 3, name: hub.name, item: url },
    ],
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
          <Link href="/" className="hover:text-teal-700">Home</Link><span className="mx-2">/</span>
          <Link href="/tools" className="hover:text-teal-700">All tools</Link><span className="mx-2">/</span>
          <span aria-current="page" className="text-slate-700">{hub.name}</span>
        </nav>
        <header className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 sm:p-9">
          <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{hub.h1}</h1>
          <div className="mt-4 space-y-3 text-base leading-8 text-slate-700">
            {hub.intro.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </header>

        <div className="mt-8 space-y-8">
          {hub.groups.map((group) => {
            const tools = group.slugs.map((slug) => resolveHubTool(slug)).filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));
            if (tools.length === 0) return null;
            return (
              <section key={group.title} aria-labelledby={`g-${group.title.replace(/\W+/g, "-")}`}>
                <h2 id={`g-${group.title.replace(/\W+/g, "-")}`} className="text-xl font-black text-slate-950">{group.title}</h2>
                <p className="mt-1 text-sm leading-7 text-slate-600">{group.blurb}</p>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tools.map((tool) => (
                    <li key={tool.slug}>
                      <Link href={tool.href} className="block h-full rounded-2xl border border-slate-200 bg-white p-4 hover:border-teal-300 hover:bg-teal-50">
                        <span className="block font-bold text-slate-950">{tool.name}</span>
                        <span className="mt-1 block text-sm leading-6 text-slate-600">{tool.description}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>

        {guides.length > 0 && (
          <section className="mt-10 rounded-3xl border border-teal-100 bg-teal-50 p-6 sm:p-8">
            <h2 className="text-xl font-black text-slate-950">Guides</h2>
            <ul className="mt-4 space-y-2 text-sm leading-7">
              {guides.map((post) => (
                <li key={post.slug}><Link href={`/blog/${post.slug}`} className="font-semibold text-teal-800 underline">{post.title}</Link></li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8">
          <h2 className="text-xl font-black text-slate-950">Common questions</h2>
          <div className="mt-4 space-y-5">
            {hub.faqs.map((faq) => (
              <div key={faq.q}>
                <h3 className="font-bold text-slate-950">{faq.q}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-700">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        <nav aria-label="Other tool categories" className="mt-10 text-sm text-slate-600">
          <span className="font-bold text-slate-950">Related categories: </span>
          {hub.seeAlso.map((slug, i) => (
            <span key={slug}>{i > 0 && ", "}<Link href={`/tools/category/${slug}`} className="font-semibold text-teal-800 underline">{hubs[slug].name}</Link></span>
          ))}
          <span> · <Link href="/tools" className="font-semibold text-teal-800 underline">Search all tools</Link></span>
        </nav>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(itemList) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumb) }} />
    </main>
  );
}
