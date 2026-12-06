// Single source of truth for *where* each PDF tool processes files.
// Used by the tool UI (privacy notices, routing) and by tests/audits, so the
// notices shown to users cannot drift from the actual implementation.

import type { PdfCommand } from "../app/tools/pdfWorkerImpl";
import { isStandardFontText, normalizeDigits } from "./pdf-browser-limits";

export type ProcessingMode = "browser" | "server";

/** Endpoints handled entirely by the in-browser Web Worker. */
export const BROWSER_PDF_ENDPOINTS = [
  "/api/merge", "/api/split", "/api/crop", "/api/add-blank-pages", "/api/sign", "/api/page-counter",
  "/api/pdf-info", "/api/metadata", "/api/remove-metadata", "/api/flatten", "/api/remove-annotations",
  "/api/remove-attachments", "/api/add-background", "/api/rotate", "/api/rotate-selected-pages",
  "/api/extract-pages", "/api/delete-pages", "/api/reorder", "/api/watermark", "/api/bates-numbering",
  "/api/page-numbers", "/api/header-footer", "/api/remove-links", "/api/add-bookmarks",
  "/api/extract-bookmarks", "/api/split-by-bookmarks", "/api/images-to-pdf",
] as const;

/**
 * Endpoints that still need the Pdora processing server, and why. The reason
 * is technical: these need PDF rendering, text-layout analysis, encryption or
 * native libraries that the site does not ship to browsers today.
 */
export const SERVER_PDF_ENDPOINTS: Record<string, string> = {
  "/api/compress": "Real compression re-encodes images and fonts with native libraries (PyMuPDF/pikepdf); pdf-lib cannot do this.",
  "/api/protect": "PDF encryption is not supported by pdf-lib.",
  "/api/unlock": "Decrypting password-protected PDFs is not supported by pdf-lib.",
  "/api/pdf-to-word": "Layout-preserving Word conversion needs pdf2docx on the server.",
  "/api/pdf-to-excel": "Table detection and spreadsheet output need server-side libraries.",
  "/api/pdf-to-jpg": "Rendering pages to images needs a PDF renderer that is not bundled in the browser app.",
  "/api/pdf-to-png": "Rendering pages to images needs a PDF renderer that is not bundled in the browser app.",
  "/api/pdf-to-webp": "Rendering pages to images needs a PDF renderer that is not bundled in the browser app.",
  "/api/pdf-to-bmp": "Rendering pages to images needs a PDF renderer that is not bundled in the browser app.",
  "/api/pdf-to-tiff": "Rendering pages to images needs a PDF renderer that is not bundled in the browser app.",
  "/api/extract-page-images": "Rendering pages to images needs a PDF renderer that is not bundled in the browser app.",
  "/api/pdf-to-text": "Reliable text extraction needs a text-layout engine (PyMuPDF) on the server.",
  "/api/pdf-to-markdown": "Reliable text extraction needs a text-layout engine (PyMuPDF) on the server.",
  "/api/pdf-to-json": "Reliable text extraction needs a text-layout engine (PyMuPDF) on the server.",
  "/api/pdf-to-csv": "Reliable text extraction needs a text-layout engine (PyMuPDF) on the server.",
  "/api/pdf-to-html": "Reliable text extraction needs a text-layout engine (PyMuPDF) on the server.",
  "/api/compare": "Comparing PDFs needs text extraction on the server.",
  "/api/grayscale": "Converting colours requires rendering and re-encoding pages on the server.",
  "/api/repair": "Repairing damaged PDFs needs native repair tools (pikepdf/qpdf).",
  "/api/extract-images": "Decoding the many embedded image formats needs native image libraries.",
  "/api/extract-fonts": "Font extraction needs native font tooling on the server.",
  "/api/remove-blank-pages": "Detecting visually blank pages requires rendering each page.",
};

const browserSet = new Set<string>(BROWSER_PDF_ENDPOINTS);

export function processingModeFor(endpoint: string): ProcessingMode {
  return browserSet.has(endpoint) ? "browser" : "server";
}

export type CommandResult =
  | { ok: true; cmd: PdfCommand }
  | { ok: false; code: "INPUT" | "UNSUPPORTED_TEXT"; message: string };

const input = (message: string): CommandResult => ({ ok: false, code: "INPUT", message });
const unsupportedText = (field: string): CommandResult => ({
  ok: false,
  code: "UNSUPPORTED_TEXT",
  message: `${field} can only use Latin letters, numbers and common symbols. Devanagari and other scripts are not supported yet.`,
});
const int = (raw: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(normalizeDigits(raw ?? "").trim(), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
};

/**
 * Build the worker command for a browser endpoint from the form values.
 * Returns null for server endpoints. Never returns null for a browser
 * endpoint: invalid input becomes an error instead of a silent server upload.
 */
export function buildBrowserCommand(endpoint: string, value: string, extra: Record<string, string>): CommandResult | null {
  if (!browserSet.has(endpoint)) return null;
  const text = value.trim();
  switch (endpoint) {
    case "/api/merge": return { ok: true, cmd: { type: "merge" } };
    case "/api/images-to-pdf": return { ok: true, cmd: { type: "imagesToPdf" } };
    case "/api/split": return text ? { ok: true, cmd: { type: "split", pages: text } } : input("Enter page ranges, e.g. 1-3,4-6.");
    case "/api/extract-pages": return text ? { ok: true, cmd: { type: "extract", pages: text } } : input("Enter the pages to extract.");
    case "/api/delete-pages": return text ? { ok: true, cmd: { type: "deletePages", pages: text } } : input("Enter the pages to delete.");
    case "/api/reorder": return text ? { ok: true, cmd: { type: "reorder", order: text } } : input("Enter the new page order, e.g. 3,1,2.");
    case "/api/crop": {
      const margin = Number.parseFloat(normalizeDigits(text || "36"));
      return Number.isFinite(margin) && margin >= 0 && margin <= 1000 ? { ok: true, cmd: { type: "crop", margin, pages: extra.pages || "all" } } : input("Enter a crop margin between 0 and 1000 points.");
    }
    case "/api/add-blank-pages": {
      const count = int(extra.count, 1);
      return count >= 1 && count <= 50 ? { ok: true, cmd: { type: "addBlankPages", count } } : input("Add between 1 and 50 blank pages.");
    }
    case "/api/sign":
      if (!text) return input("Enter the name to display as a signature.");
      return isStandardFontText(text) ? { ok: true, cmd: { type: "sign", text } } : unsupportedText("Signature text");
    case "/api/page-counter": return { ok: true, cmd: { type: "pageCount" } };
    case "/api/pdf-info": return { ok: true, cmd: { type: "info" } };
    case "/api/metadata": return { ok: true, cmd: { type: "editMetadata", title: extra.title || "", author: extra.author || "", subject: extra.subject || "", keywords: extra.keywords || "" } };
    case "/api/remove-metadata": return { ok: true, cmd: { type: "removeMetadata" } };
    case "/api/flatten": return { ok: true, cmd: { type: "flatten" } };
    case "/api/remove-annotations": return { ok: true, cmd: { type: "removeAnnotations" } };
    case "/api/remove-attachments": return { ok: true, cmd: { type: "removeAttachments" } };
    case "/api/remove-links": return { ok: true, cmd: { type: "removeLinks" } };
    case "/api/extract-bookmarks": return { ok: true, cmd: { type: "extractBookmarks" } };
    case "/api/split-by-bookmarks": return { ok: true, cmd: { type: "splitByBookmarks" } };
    case "/api/add-bookmarks": {
      const bookmarks = (extra.bookmarks || "").trim();
      return bookmarks ? { ok: true, cmd: { type: "addBookmarks", bookmarks } } : input("Enter at least one bookmark, e.g. 1:Introduction.");
    }
    case "/api/add-background": {
      const bg = (extra.text || "DRAFT").trim();
      if (!bg || bg.length > 60) return input("Enter background text up to 60 characters.");
      if (!isStandardFontText(bg)) return unsupportedText("Background text");
      return { ok: true, cmd: { type: "addBackground", text: bg, color: (extra.color || "#E5E7EB").trim().toUpperCase() } };
    }
    case "/api/rotate": {
      const angle = int(text, NaN);
      return [90, 180, 270].includes(angle) ? { ok: true, cmd: { type: "rotate", angle } } : input("Rotation must be 90, 180 or 270 degrees.");
    }
    case "/api/rotate-selected-pages": {
      const angle = int(extra.degrees || "90", NaN);
      const pages = (extra.pages || "all").trim();
      return [90, 180, 270].includes(angle) && pages ? { ok: true, cmd: { type: "rotateSelected", angle, pages } } : input("Rotation must be 90, 180 or 270 degrees.");
    }
    case "/api/watermark":
      if (!text) return input("Enter watermark text.");
      if (text.length > 200) return input("Watermark text is too long (200 characters maximum).");
      return isStandardFontText(text) ? { ok: true, cmd: { type: "watermark", text } } : unsupportedText("Watermark text");
    case "/api/bates-numbering": {
      const prefix = (extra.prefix || "").replace(/%/g, "").slice(0, 24);
      if (!isStandardFontText(prefix)) return unsupportedText("Bates prefix");
      const start = int(extra.start || "1", NaN);
      const digits = int(extra.digits || "6", NaN);
      if (!(start >= 0 && start <= 999_999_999) || !(digits >= 1 && digits <= 9)) return input("Start must be 0–999999999 and digits must be 1–9.");
      return { ok: true, cmd: { type: "addPageNumbers", start, format: `${prefix}%d`, digits, position: "bottom-right", fontSize: 9 } };
    }
    case "/api/page-numbers": {
      const position = extra.position || "bottom-center";
      if (!/^(top|bottom)-(left|center|right)$/.test(position)) return input("Position must be top-left, top-center, top-right, bottom-left, bottom-center or bottom-right.");
      return { ok: true, cmd: {
        type: "addPageNumbers",
        start: Math.max(0, int(extra.start_number || "1", 1)),
        position,
        skipFirst: /^(true|yes|1|हो|हाँ)$/i.test((extra.skip_first || "").trim()),
        fontSize: Math.max(6, Math.min(48, int(extra.font_size || "11", 11))),
      } };
    }
    case "/api/header-footer": {
      const footer = (extra.footer || "").trim();
      if (!text && !footer) return input("Enter header or footer text.");
      if (text.length > 300 || footer.length > 300) return input("Header and footer text can be up to 300 characters each.");
      if (!isStandardFontText(text + footer)) return unsupportedText("Header and footer text");
      const fontSize = int(extra.font_size || "10", NaN);
      if (!(fontSize >= 6 && fontSize <= 24)) return input("Font size must be between 6 and 24.");
      return { ok: true, cmd: { type: "headerFooter", header: text, footer, fontSize } };
    }
    default: return null;
  }
}
