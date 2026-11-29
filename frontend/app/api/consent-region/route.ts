import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// EU/EEA, UK and Switzerland: visitors there must opt in before advertising/analytics cookies load.
const CONSENT_REQUIRED = new Set([
  "AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE",
  "IS","LI","NO","GB","CH",
]);

export function GET(request: Request) {
  const country = (request.headers.get("x-vercel-ip-country") || "").toUpperCase();
  // Unknown country => stay on the safe side and ask for consent.
  const required = !country || CONSENT_REQUIRED.has(country);
  return NextResponse.json({ required }, { headers: { "Cache-Control": "private, no-store" } });
}
