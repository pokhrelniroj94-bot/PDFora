// Shared limits and error codes for browser-side PDF processing.
// Imported by the Web Worker implementation and by the UI so both enforce
// the same numbers. These are deliberately conservative so jobs complete on
// mid-range phones; they are not promises of what every device can handle.

export const BROWSER_PDF_LIMITS = {
  /** Combined input size accepted for one browser job. */
  maxTotalBytes: 50 * 1024 * 1024,
  /** Above this combined size the UI warns that low-memory devices may struggle. */
  warnTotalBytes: 25 * 1024 * 1024,
  /** Maximum pages across all inputs of one job. */
  maxPages: 500,
  /** Maximum files for merge / images-to-PDF. */
  maxFiles: 20,
  /** Combined decoded pixels allowed for PNG/converted images (matches the server limit). */
  maxImagePixels: 40_000_000,
} as const;

/**
 * Error codes the worker reports. The UI maps them to localized messages and
 * decides whether a server retry may be *offered* (never performed
 * automatically).
 */
export type PdfErrorCode =
  | "ENCRYPTED"
  | "INVALID_PDF"
  | "INVALID_IMAGE"
  | "TOO_LARGE"
  | "TOO_MANY_PAGES"
  | "TOO_MANY_FILES"
  | "UNSUPPORTED_TEXT"
  | "NO_BOOKMARKS"
  | "INPUT"
  | "UNKNOWN";

export class PdfProcessingError extends Error {
  code: PdfErrorCode;
  constructor(code: PdfErrorCode, message: string) {
    super(message);
    this.name = "PdfProcessingError";
    this.code = code;
  }
}

/** Errors where the Pdora server might succeed where the browser could not. */
export const SERVER_RETRY_ELIGIBLE: ReadonlySet<PdfErrorCode> = new Set<PdfErrorCode>(["INVALID_PDF", "INVALID_IMAGE", "UNKNOWN"]);

// Characters the built-in PDF standard fonts (WinAnsi encoding) can draw:
// printable ASCII, Latin-1 supplement and the Windows-1252 extras.
const WIN_ANSI_EXTRAS = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";

/** True when the standard PDF fonts used in the browser can draw every character. */
export function isStandardFontText(text: string): boolean {
  for (const char of text) {
    const code = char.codePointAt(0) ?? 0;
    if (code >= 0x20 && code <= 0x7e) continue;
    if (code >= 0xa0 && code <= 0xff) continue;
    if (WIN_ANSI_EXTRAS.includes(char)) continue;
    return false;
  }
  return true;
}

/** Convert Devanagari digits (०-९) to ASCII so Nepali/Hindi users can type page numbers naturally. */
export function normalizeDigits(value: string): string {
  return value.replace(/[०-९]/g, (digit) => String(digit.charCodeAt(0) - 0x0966));
}
