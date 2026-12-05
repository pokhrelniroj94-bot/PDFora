/**
 * @jest-environment node
 */
import { BROWSER_PDF_ENDPOINTS, SERVER_PDF_ENDPOINTS, buildBrowserCommand, processingModeFor } from "../lib/pdf-processing-modes";
import { nepaliPdfRoutes } from "../lib/i18n/nepali-pdf-routes";

// The processing-mode registry drives the privacy notice on every PDF tool,
// so it must classify every routed tool and never return a silent server path
// for a browser tool.
describe("PDF processing-mode registry", () => {
  const endpoints = Array.from(new Set(Object.values(nepaliPdfRoutes).map((route) => route.endpoint)));

  test("every routed PDF tool is classified exactly once", () => {
    for (const endpoint of endpoints) {
      const inBrowser = (BROWSER_PDF_ENDPOINTS as readonly string[]).includes(endpoint);
      const inServer = endpoint in SERVER_PDF_ENDPOINTS;
      expect(inBrowser !== inServer).toBe(true);
    }
  });

  test("browser endpoints always yield a command or an explicit error, never a silent server path", () => {
    for (const endpoint of BROWSER_PDF_ENDPOINTS) {
      const result = buildBrowserCommand(endpoint, "", {});
      expect(result).not.toBe(null);
    }
    for (const endpoint of Object.keys(SERVER_PDF_ENDPOINTS)) {
      expect(buildBrowserCommand(endpoint, "x", {})).toBe(null);
      expect(processingModeFor(endpoint)).toBe("server");
    }
  });

  test("routes default values build valid browser commands", () => {
    for (const route of Object.values(nepaliPdfRoutes)) {
      if (processingModeFor(route.endpoint) !== "browser") continue;
      const extra = Object.fromEntries((route.extraFields ?? []).map((field) => [field.name, field.defaultValue ?? ""]));
      const sampleValue = route.queryDefault ?? ({ "/api/split": "1-2", "/api/extract-pages": "1", "/api/delete-pages": "1", "/api/reorder": "2,1", "/api/sign": "Ram", "/api/watermark": "DRAFT", "/api/crop": "36", "/api/header-footer": "Header" } as Record<string, string>)[route.endpoint] ?? "";
      const result = buildBrowserCommand(route.endpoint, sampleValue, extra);
      if (!result?.ok) throw new Error(`${route.slug}: ${result ? result.message : "null"}`);
    }
  });

  test("text that the browser fonts cannot draw is rejected instead of uploaded", () => {
    expect(buildBrowserCommand("/api/watermark", "गोप्य", {})).toMatchObject({ ok: false, code: "UNSUPPORTED_TEXT" });
    expect(buildBrowserCommand("/api/add-background", "", { text: "मस्यौदा" })).toMatchObject({ ok: false, code: "UNSUPPORTED_TEXT" });
    expect(buildBrowserCommand("/api/bates-numbering", "", { prefix: "मुद्दा-" })).toMatchObject({ ok: false, code: "UNSUPPORTED_TEXT" });
    expect(buildBrowserCommand("/api/header-footer", "", { footer: "पृष्ठ" })).toMatchObject({ ok: false, code: "UNSUPPORTED_TEXT" });
  });

  test("Bates accepts a zero start and Devanagari digits", () => {
    expect(buildBrowserCommand("/api/bates-numbering", "", { prefix: "CASE-", start: "०", digits: "६" })).toMatchObject({ ok: true, cmd: { start: 0, digits: 6 } });
  });
});
