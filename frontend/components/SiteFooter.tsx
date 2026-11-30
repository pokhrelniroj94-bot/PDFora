"use client";

import { usePathname } from "next/navigation";
import { getSharedUiCopy, localeFromPathname } from "../lib/i18n/shared-ui";
import { localizedOrFallbackPath } from "../lib/i18n/routing";

const SMARTLINK_URL = "https://araplhn.org/4/baf6c2eee57bbbb207023764af5a9212";

export default function SiteFooter() {
  const pathname = usePathname() || "/";
  const locale = localeFromPathname(pathname);
  const copy = getSharedUiCopy(locale);
  const allToolsHref = localizedOrFallbackPath("/tools", locale);
  const guidesHref = localizedOrFallbackPath("/blog", locale);
  return (
    <footer className="border-t border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-600">
      <nav aria-label={copy.footerNavigation} className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2">
        <a href={allToolsHref} className="font-semibold text-blue-700 hover:underline">{copy.allTools}</a>
        <span aria-hidden="true">·</span>
        <a href={guidesHref} className="font-semibold text-blue-700 hover:underline">{copy.guides}</a>
        <span aria-hidden="true">·</span>
        <a href="/how-to-use" className="font-semibold text-blue-700 hover:underline">How to use</a>
        <span aria-hidden="true">·</span>
        <a href={localizedOrFallbackPath("/about", locale)} className="hover:underline">{copy.about}</a>
        <span aria-hidden="true">·</span>
        <a href={localizedOrFallbackPath("/contact", locale)} className="hover:underline">{copy.contact}</a>
      </nav>
      <p className="mt-3 text-xs text-slate-500">
        <a href={SMARTLINK_URL} target="_blank" rel="sponsored nofollow noopener noreferrer" className="hover:underline">
          Sponsored link
        </a>
      </p>
    </footer>
  );
}
