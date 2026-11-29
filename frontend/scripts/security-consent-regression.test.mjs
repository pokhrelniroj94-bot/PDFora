import fs from "node:fs";
import assert from "node:assert/strict";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");
const config = read("../next.config.ts");
const consentHook = read("../app/components/useAdvertisingConsent.ts");
const popunder = read("../app/components/BlogPopunder.tsx");
const skyscraper = read("../app/components/AdsterraSkyscraper.tsx");
const banner = read("../app/components/Adsterra160x600.tsx");
const native = read("../app/components/AdsterraNative.tsx");
const rootLayout = read("../app/layout.tsx");
const footer = read("../components/SiteFooter.tsx");

const checks = [
  ["CSP has a self-only default", /default-src 'self'/.test(config)],
  ["CSP blocks plugin objects", /object-src 'none'/.test(config)],
  ["CSP blocks framing", /frame-ancestors 'none'/.test(config)],
  ["CSP restricts form destinations", /form-action 'self'/.test(config)],
  ["CSP does not enable unsafe-eval", (() => { const policy = config.match(/"Content-Security-Policy"[\s\S]*?value:\s*\[([\s\S]*?)\]\.join\("; "\)/)?.[1] ?? ""; return !/unsafe-eval/.test(policy); })()],
  ["CSP permits PDF worker blobs", /worker-src 'self' blob:/.test(config)],
  ["CSP permits PDF worker child contexts", /child-src 'self' blob:/.test(config)],
  ["CSP uses an explicit script host list", /script-src 'self' 'unsafe-inline'[^"]*https:\/\/www\.googletagmanager\.com/.test(config)],
  ["CSP does not allow runtime CDN script hosts", !/script-src[^"]*(unpkg\.com|cdn\.jsdelivr\.net)/.test(config)],
  ["CSP no longer permits retired popunder host", !/https:\/\/abscloud\.org/.test(config)],
  ["ad placements are enabled without app consent storage", /return true/.test(consentHook) && !/localStorage|document\.cookie|cookie-preferences/.test(consentHook)],
  ["blog popunder remains disabled", /return null/.test(popunder) && !/next\/script|abscloud\.org/.test(popunder)],
  ["skyscraper loads without a consent gate", /useAdvertisingConsent/.test(skyscraper) && /if \(!allowed/.test(skyscraper)],
  ["160x600 banner loads without a consent gate", /useAdvertisingConsent/.test(banner) && /if \(!allowed/.test(banner)],
  ["native ad has no cookie-consent dependency", !/localStorage|consent-updated|cookie-preferences/.test(native)],
  ["cookie banner is not mounted in the root layout", !/CookieConsent|CookieSettingsLink/.test(rootLayout)],
  ["cookie settings link is removed from the footer", !/CookieSettingsLink|cookie settings/i.test(footer)],
];

for (const [name, passed] of checks) assert.equal(passed, true, name);
console.log(`Security and advertising regression checks passed: ${checks.length}/${checks.length}`);
