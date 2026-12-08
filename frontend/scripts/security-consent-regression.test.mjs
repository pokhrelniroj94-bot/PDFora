import fs from "node:fs";
import assert from "node:assert/strict";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");
const config = read("../next.config.ts");
const consentHook = read("../app/components/useAdvertisingConsent.ts");
const popunder = read("../app/components/BlogPopunder.tsx");
const skyscraper = read("../app/components/AdsterraSkyscraper.tsx");
const native = read("../app/components/AdsterraNative.tsx");
const region = read("../app/api/consent-region/route.ts");
const cookieConsent = read("../components/CookieConsent.tsx");

const checks = [
  ["CSP has a self-only default", /default-src 'self'/.test(config)],
  ["CSP blocks plugin objects", /object-src 'none'/.test(config)],
  ["CSP blocks framing", /frame-ancestors 'none'/.test(config)],
  ["CSP restricts form destinations", /form-action 'self'/.test(config)],
  ["CSP does not enable unsafe-eval", (() => { const policy = config.match(/"Content-Security-Policy"[\s\S]*?value:\s*\[([\s\S]*?)\]\.join\("; "\)/)?.[1] ?? ""; return !/unsafe-eval/.test(policy); })()],
  ["CSP permits PDF worker blobs", /worker-src 'self' blob:/.test(config)],
  ["CSP permits PDF worker child contexts", /child-src 'self' blob:/.test(config)],
  ["CSP uses an explicit script host list", /script-src 'self' 'unsafe-inline'[^"]*https:\/\/www\.googletagmanager\.com/.test(config)],
  ["CSP does not allow runtime CDN script hosts (Nepali typing is bundled locally)", !/script-src[^"]*(unpkg\.com|cdn\.jsdelivr\.net)/.test(config)],
  ["CSP no longer permits retired popunder host", !/https:\/\/abscloud\.org/.test(config)],
  ["unknown regions default to consent-required and regulated regions require opt-in", /json\.required !== false/.test(read("../lib/consent-region.ts")) && /required = !country \|\| CONSENT_REQUIRED\.has\(country\)/.test(region)],
  ["ads are enabled by default outside opt-in regions and after explicit opt-in inside them", /consentRequired === false \|\| \(consentRequired === true && accepted\)/.test(consentHook)],
  ["blog popunder is fully disabled", /return null/.test(popunder) && !/next\/script|abscloud\.org/.test(popunder)],
  ["skyscraper uses shared consent before loading", /useAdvertisingConsent/.test(skyscraper) && /!allowed/.test(skyscraper)],
  ["retired 160x600 ad component is removed", !fs.existsSync(new URL("../app/components/Adsterra160x600.tsx", import.meta.url))],
  ["native ad uses shared consent hook and the new publisher key", /useAdvertisingConsent/.test(native) && /if \(!allowed\) return null/.test(native) && /e5eb2bd8b19a67996e6ef084b169ea5a/.test(native)],
  ["new social bar script loads only when ads are allowed", /consentRequired === false \|\| \(consentRequired === true && choice === "accepted"\)/.test(cookieConsent) && /bauval\.org\/14\/089d11ba123e2b25249865a2a0e2bd5d/.test(cookieConsent)],
  ["obsolete social bar publisher key is removed", !/38ed7250c45fe280d3bdcf13969b4498/.test(cookieConsent)],
  ["smartlink uses the supplied sponsored URL", /araplhn\.org\/4\/baf6c2eee57bbbb207023764af5a9212/.test(read("../components/SiteFooter.tsx"))],
  ["300x250 banner retains the supplied publisher key", /b5621ae74e6ef5fce838d2720e042d9d/.test(skyscraper)],
  ["consent is optional to open and no blocking consent popup is rendered", /Privacy &amp; ad settings/.test(cookieConsent) && /settingsOpen \?/.test(cookieConsent) && !/choice === null \|\| settingsOpen/.test(cookieConsent)],
  ["visitors can reopen privacy and advertising settings at any time", /onClick=\{\(\) => setSettingsOpen\(true\)\}/.test(cookieConsent)],
];

for (const [name, passed] of checks) {
  assert.equal(passed, true, name);
}
console.log(`Security and ad-consent regression checks passed: ${checks.length}/${checks.length}`);
