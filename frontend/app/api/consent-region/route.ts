import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// EU/EEA, UK and Switzerland: visitors there must opt in before advertising/analytics cookies load.
const CONSENT_REQUIRED = new Set([
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE",
  "IS","LI","NO","GB","CH",
]);

export function GET(request: Request) {
  // Cloudflare is the production edge; retain Vercel's header for deployments there.
  const country = (
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-vercel-ip-country") ||
    ""
  ).trim().toUpperCase();

  // Unknown/special Cloudflare values (for example XX or T1) fail closed.
  const knownCountry = /^[A-Z]{2}$/.test(country) && country !== "XX";
  const required = !knownCountry || CONSENT_REQUIRED.has(country);

  return NextResponse.json({ required }, { headers: { "Cache-Control": "private, no-store" } });
}
