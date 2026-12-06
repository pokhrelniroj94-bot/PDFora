// PDF Worker implementation (pure functions) using pdf-lib.
// Imported by the Web Worker (frontend/app/tools/pdfWorker.ts) and by unit tests.
// Everything here runs on the user's device: no network access is performed.

import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFFont,
  PDFHexString,
  PDFName,
  PDFNull,
  PDFNumber,
  PDFPage,
  PDFRef,
  PDFString,
  StandardFonts,
  degrees,
  drawText,
  fill,
  popGraphicsState,
  pushGraphicsState,
  rectangle,
  rgb,
  setFillingRgbColor,
} from "pdf-lib";
import {
  BROWSER_PDF_LIMITS,
  PdfProcessingError,
  isStandardFontText,
  normalizeDigits,
} from "../../lib/pdf-browser-limits";

export { PdfProcessingError } from "../../lib/pdf-browser-limits";

/** Supported PDF commands. Each command carries the minimal parameters required. */
export type PdfCommand =
  | { type: "merge" }
  | { type: "imagesToPdf" }
  | { type: "crop"; margin: number; pages?: string }
  | { type: "addBlankPages"; count: number }
  | { type: "sign"; text: string }
  | { type: "pageCount" }
  | { type: "info" }
  | { type: "editMetadata"; title?: string; author?: string; subject?: string; keywords?: string }
  | { type: "removeMetadata" }
  | { type: "flatten" }
  | { type: "removeAnnotations" }
  | { type: "removeAttachments" }
  | { type: "removeLinks" }
  | { type: "split"; pages: string } // e.g. "1-3,4-6" → one PDF per segment
  | { type: "extract"; pages: string }
  | { type: "deletePages"; pages: string }
  | { type: "reorder"; order: string } // e.g. "3,1,2"
  | { type: "rotate"; angle: number } // 90,180,270 – added to existing rotation
  | { type: "rotateSelected"; angle: number; pages: string }
  | { type: "addPageNumbers"; start: number; format?: string; digits?: number; position?: string; skipFirst?: boolean; fontSize?: number }
  | { type: "headerFooter"; header?: string; footer?: string; fontSize?: number }
  | { type: "watermark"; text: string; opacity?: number; color?: string }
  | { type: "addBackground"; text: string; color: string }
  | { type: "addBookmarks"; bookmarks: string }
  | { type: "extractBookmarks" }
  | { type: "splitByBookmarks" };

export type PdfProgress = { stage: "read" | "process" | "save"; done: number; total: number };

export type PdfResult = { blob: Blob; blobs?: { blob: Blob; filename: string }[]; warnings?: string[] };

/** Background colours offered by the Add Background tool (same presets as the server). */
export const BACKGROUND_COLORS: Record<string, [number, number, number]> = {
  "#E5E7EB": [0.9, 0.91, 0.92],
  "#FDE68A": [0.99, 0.9, 0.54],
  "#DBEAFE": [0.86, 0.92, 0.99],
  "#FEE2E2": [1.0, 0.88, 0.88],
};

/** Parse a page list like "1,3-5" into sorted zero-based indices. */
export function parsePageList(pages: string, pageCount: number): number[] {
  const result: Set<number> = new Set();
  const parts = normalizeDigits(pages).split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-");
      if (!/^\d+$/.test(startStr ?? "") || !/^\d+$/.test(endStr ?? "")) throw new PdfProcessingError("INPUT", `Invalid page range token: '${part}'`);
      const start = Number(startStr);
      const end = Number(endStr);
      if (start > end) throw new PdfProcessingError("INPUT", `Reversed page range: '${part}'`);
      if (start < 1 || end > pageCount) throw new PdfProcessingError("INPUT", `Page range out of bounds: '${part}' (this PDF has ${pageCount} pages)`);
      for (let i = start - 1; i <= end - 1; i++) result.add(i);
    } else {
      if (!/^\d+$/.test(part)) throw new PdfProcessingError("INPUT", `Invalid page number: '${part}'`);
      const idx = Number(part);
      if (idx < 1 || idx > pageCount) throw new PdfProcessingError("INPUT", `Page number out of bounds: '${part}' (this PDF has ${pageCount} pages)`);
      result.add(idx - 1);
    }
  }
  const sorted = Array.from(result).sort((a, b) => a - b);
  if (sorted.length === 0) throw new PdfProcessingError("INPUT", "No valid pages selected");
  return sorted;
}

/** Parse an order list like "3,1,2" (1-based) that must contain every page exactly once. */
function parseOrder(order: string, pageCount: number): number[] {
  const parts = normalizeDigits(order).split(/[,;\s]+/).map((s) => s.trim()).filter(Boolean);
  if (parts.length !== pageCount) throw new PdfProcessingError("INPUT", `Reorder must contain each of the ${pageCount} pages exactly once`);
  const result: number[] = [];
  const seen = new Set<number>();
  for (const part of parts) {
    if (!/^\d+$/.test(part)) throw new PdfProcessingError("INPUT", `Invalid page number: '${part}'`);
    const idx = Number(part) - 1;
    if (idx < 0 || idx >= pageCount) throw new PdfProcessingError("INPUT", `Page number out of bounds: '${part}'`);
    if (seen.has(idx)) throw new PdfProcessingError("INPUT", `Duplicate page number: '${part}'`);
    seen.add(idx);
    result.push(idx);
  }
  return result;
}

async function readFileBytes(file: File): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === "function") return file.arrayBuffer();
  return new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (reader.result instanceof ArrayBuffer ? resolve(reader.result) : reject(new Error("Unable to read file.")));
    reader.onerror = () => reject(reader.error ?? new Error("Unable to read file."));
    reader.readAsArrayBuffer(file);
  });
}

function pdfBlob(bytes: Uint8Array): Blob {
  // Blob accepts the Uint8Array view directly; no extra ArrayBuffer copy is needed.
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}

function textBlob(text: string): Blob {
  return new Blob([text], { type: "text/plain;charset=utf-8" });
}

function baseName(file: File): string {
  const raw = file.name.replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N}_-]+/gu, "_").replace(/^_+|_+$/g, "");
  return raw.slice(0, 60) || "document";
}

function requireStandardText(text: string, field: string): void {
  if (!isStandardFontText(text)) {
    throw new PdfProcessingError("UNSUPPORTED_TEXT", `${field} can only use Latin letters, numbers and common symbols in the browser fonts.`);
  }
}

// ---------------------------------------------------------------------------
// Rotation-aware text placement. Coordinates are given in the page's *visual*
// space (what the reader sees after /Rotate is applied), origin bottom-left.
// ---------------------------------------------------------------------------

type VisualBox = { width: number; height: number; toUser: (u: number, v: number) => { x: number; y: number }; rotation: number };

function visualBox(page: PDFPage): VisualBox {
  const box = page.getCropBox();
  const rotation = ((page.getRotation().angle % 360) + 360) % 360;
  const { x: x0, y: y0, width: w, height: h } = box;
  switch (rotation) {
    case 90:
      return { width: h, height: w, rotation, toUser: (u, v) => ({ x: x0 + w - v, y: y0 + u }) };
    case 180:
      return { width: w, height: h, rotation, toUser: (u, v) => ({ x: x0 + w - u, y: y0 + h - v }) };
    case 270:
      return { width: h, height: w, rotation, toUser: (u, v) => ({ x: x0 + v, y: y0 + h - u }) };
    default:
      return { width: w, height: h, rotation: 0, toUser: (u, v) => ({ x: x0 + u, y: y0 + v }) };
  }
}

function drawVisualText(page: PDFPage, text: string, opts: { u: number; v: number; size: number; font: PDFFont; color?: ReturnType<typeof rgb>; angle?: number; opacity?: number }): void {
  const vb = visualBox(page);
  const angle = opts.angle ?? 0;
  const { x, y } = vb.toUser(opts.u, opts.v);
  page.drawText(text, { x, y, size: opts.size, font: opts.font, color: opts.color ?? rgb(0, 0, 0), rotate: degrees(angle + vb.rotation), opacity: opts.opacity });
}

/** Font size that keeps `text` within `maxWidth`, never above `preferred` or below 5pt. */
function fitFontSize(font: PDFFont, text: string, preferred: number, maxWidth: number): number {
  const width = font.widthOfTextAtSize(text, preferred);
  if (width <= maxWidth || width === 0) return preferred;
  return Math.max(5, (preferred * maxWidth) / width);
}

/** Point where text must start so that its visual centre lands on (cu, cv) when drawn at `angle`. */
function centredStart(font: PDFFont, text: string, size: number, cu: number, cv: number, angle: number) {
  const width = font.widthOfTextAtSize(text, size);
  const capHeight = font.heightAtSize(size, { descender: false });
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  // Offset from the start point to the text box centre, rotated by `angle`.
  const dx = (width / 2) * cos - (capHeight / 2) * sin;
  const dy = (width / 2) * sin + (capHeight / 2) * cos;
  return { u: cu - dx, v: cv - dy };
}

// ---------------------------------------------------------------------------
// Bookmarks (document outline)
// ---------------------------------------------------------------------------

type OutlineEntry = { level: number; title: string; pageIndex: number | null };

function decodePdfText(value: unknown): string {
  if (value instanceof PDFString || value instanceof PDFHexString) return value.decodeText();
  return "";
}

function lookupNameTree(doc: PDFDocument, tree: PDFDict | undefined, key: string, depth = 0): unknown {
  if (!tree || depth > 32) return undefined;
  const names = tree.lookupMaybe(PDFName.of("Names"), PDFArray);
  if (names) {
    for (let i = 0; i + 1 < names.size(); i += 2) {
      if (decodePdfText(names.lookup(i)) === key) return names.lookup(i + 1);
    }
  }
  const kids = tree.lookupMaybe(PDFName.of("Kids"), PDFArray);
  if (kids) {
    for (let i = 0; i < kids.size(); i++) {
      const found = lookupNameTree(doc, kids.lookupMaybe(i, PDFDict), key, depth + 1);
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

function resolveDestination(doc: PDFDocument, dest: unknown, pageRefs: Map<string, number>, depth = 0): number | null {
  if (depth > 8 || dest === undefined || dest === null) return null;
  if (dest instanceof PDFRef) return resolveDestination(doc, doc.context.lookup(dest), pageRefs, depth + 1);
  if (dest instanceof PDFArray) {
    const target = dest.get(0);
    if (target instanceof PDFRef) return pageRefs.get(target.toString()) ?? null;
    if (target instanceof PDFNumber) {
      const index = target.asNumber();
      return index >= 0 && index < doc.getPageCount() ? index : null;
    }
    return null;
  }
  if (dest instanceof PDFDict) return resolveDestination(doc, dest.get(PDFName.of("D")), pageRefs, depth + 1);
  if (dest instanceof PDFName || dest instanceof PDFString || dest instanceof PDFHexString) {
    const key = dest instanceof PDFName ? dest.decodeText() : dest.decodeText();
    const legacy = doc.catalog.lookupMaybe(PDFName.of("Dests"), PDFDict);
    const fromLegacy = legacy?.get(PDFName.of(key));
    if (fromLegacy) return resolveDestination(doc, fromLegacy, pageRefs, depth + 1);
    const names = doc.catalog.lookupMaybe(PDFName.of("Names"), PDFDict);
    const tree = names?.lookupMaybe(PDFName.of("Dests"), PDFDict);
    return resolveDestination(doc, lookupNameTree(doc, tree, key), pageRefs, depth + 1);
  }
  return null;
}

export function readOutline(doc: PDFDocument): OutlineEntry[] {
  const outlines = doc.catalog.lookupMaybe(PDFName.of("Outlines"), PDFDict);
  if (!outlines) return [];
  const pageRefs = new Map(doc.getPages().map((page, index) => [page.ref.toString(), index]));
  const entries: OutlineEntry[] = [];
  const visited = new Set<string>();
  const walk = (firstRef: unknown, level: number) => {
    let ref = firstRef;
    while (ref instanceof PDFRef && !visited.has(ref.toString()) && entries.length < 5000) {
      visited.add(ref.toString());
      const item = doc.context.lookupMaybe(ref, PDFDict);
      if (!item) break;
      let pageIndex = resolveDestination(doc, item.get(PDFName.of("Dest")), pageRefs);
      if (pageIndex === null) {
        const action = item.lookupMaybe(PDFName.of("A"), PDFDict);
        if (action && action.get(PDFName.of("S"))?.toString() === "/GoTo") pageIndex = resolveDestination(doc, action.get(PDFName.of("D")), pageRefs);
      }
      entries.push({ level, title: decodePdfText(item.lookup(PDFName.of("Title"))).trim() || "Untitled", pageIndex });
      walk(item.get(PDFName.of("First")), level + 1);
      ref = item.get(PDFName.of("Next"));
    }
  };
  walk(outlines.get(PDFName.of("First")), 1);
  return entries;
}

function parseBookmarkLines(input: string, pageCount: number): { title: string; pageIndex: number }[] {
  const items: { title: string; pageIndex: number }[] = [];
  for (const rawLine of input.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const sep = line.indexOf(":");
    if (sep < 0) throw new PdfProcessingError("INPUT", "Use one bookmark per line in page:title format, e.g. 1:Introduction");
    const pageText = normalizeDigits(line.slice(0, sep).trim());
    const title = line.slice(sep + 1).trim().slice(0, 200);
    if (!/^\d+$/.test(pageText)) throw new PdfProcessingError("INPUT", "Bookmark page numbers must be whole numbers.");
    const page = Number(pageText);
    if (page < 1 || page > pageCount || !title) throw new PdfProcessingError("INPUT", `Invalid bookmark. Pages must be 1 to ${pageCount} and titles cannot be empty.`);
    items.push({ title, pageIndex: page - 1 });
  }
  if (!items.length) throw new PdfProcessingError("INPUT", "Enter at least one bookmark.");
  if (items.length > 500) throw new PdfProcessingError("INPUT", "Add up to 500 bookmarks at a time.");
  return items;
}

function writeOutline(doc: PDFDocument, items: { title: string; pageIndex: number }[]): void {
  const { context } = doc;
  const pages = doc.getPages();
  const outlinesRef = context.nextRef();
  const refs = items.map(() => context.nextRef());
  items.forEach((item, index) => {
    const dict = context.obj({});
    dict.set(PDFName.of("Title"), PDFHexString.fromText(item.title));
    dict.set(PDFName.of("Parent"), outlinesRef);
    dict.set(PDFName.of("Dest"), context.obj([pages[item.pageIndex].ref, PDFName.of("XYZ"), PDFNull, PDFNull, PDFNull]));
    if (index > 0) dict.set(PDFName.of("Prev"), refs[index - 1]);
    if (index < refs.length - 1) dict.set(PDFName.of("Next"), refs[index + 1]);
    context.assign(refs[index], dict);
  });
  const outlines = context.obj({});
  outlines.set(PDFName.of("Type"), PDFName.of("Outlines"));
  outlines.set(PDFName.of("First"), refs[0]);
  outlines.set(PDFName.of("Last"), refs[refs.length - 1]);
  outlines.set(PDFName.of("Count"), PDFNumber.of(refs.length));
  context.assign(outlinesRef, outlines);
  doc.catalog.set(PDFName.of("Outlines"), outlinesRef);
  doc.catalog.set(PDFName.of("PageMode"), PDFName.of("UseOutlines"));
}

// ---------------------------------------------------------------------------
// Images
// ---------------------------------------------------------------------------

/** Read the EXIF orientation tag (1–8) from JPEG bytes; returns 1 when absent. */
export function jpegOrientation(bytes: Uint8Array): number {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return 1;
  let offset = 2;
  while (offset + 4 < bytes.length) {
    if (bytes[offset] !== 0xff) return 1;
    const marker = bytes[offset + 1];
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (marker === 0xda || length < 2) return 1; // start of scan: no more metadata
    if (marker === 0xe1 && bytes[offset + 4] === 0x45 && bytes[offset + 5] === 0x78 && bytes[offset + 6] === 0x69 && bytes[offset + 7] === 0x66) {
      const tiff = offset + 10;
      const little = bytes[tiff] === 0x49;
      const read16 = (at: number) => (little ? bytes[at] | (bytes[at + 1] << 8) : (bytes[at] << 8) | bytes[at + 1]);
      const read32 = (at: number) => (little ? (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0 : ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0);
      const ifd = tiff + read32(tiff + 4);
      if (ifd + 2 > bytes.length) return 1;
      const count = read16(ifd);
      for (let i = 0; i < count; i++) {
        const entry = ifd + 2 + i * 12;
        if (entry + 10 > bytes.length) return 1;
        if (read16(entry) === 0x0112) {
          const value = read16(entry + 8);
          return value >= 1 && value <= 8 ? value : 1;
        }
      }
      return 1;
    }
    offset += 2 + length;
  }
  return 1;
}

function isPng(bytes: Uint8Array): boolean {
  return bytes.length > 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
}

function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function pngPixels(bytes: Uint8Array): number {
  if (bytes.length < 24) return 0;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getUint32(16) * view.getUint32(20);
}

async function imagesToPdf(files: File[], onProgress?: (p: PdfProgress) => void): Promise<PdfResult> {
  if (files.length > BROWSER_PDF_LIMITS.maxFiles) throw new PdfProcessingError("TOO_MANY_FILES", `Convert up to ${BROWSER_PDF_LIMITS.maxFiles} images at once.`);
  const output = await PDFDocument.create();
  let decodedPixels = 0;
  const warnings: string[] = [];
  for (const [index, file] of files.entries()) {
    onProgress?.({ stage: "process", done: index, total: files.length });
    const bytes = new Uint8Array(await readFileBytes(file));
    let orientation = 1;
    let image;
    try {
      if (isJpeg(bytes)) {
        orientation = jpegOrientation(bytes);
        image = await output.embedJpg(bytes);
      } else if (isPng(bytes)) {
        decodedPixels += pngPixels(bytes);
        if (decodedPixels > BROWSER_PDF_LIMITS.maxImagePixels) throw new PdfProcessingError("TOO_LARGE", "The combined PNG images are too large to convert safely in the browser (40 megapixels).");
        image = await output.embedPng(bytes);
      } else {
        throw new PdfProcessingError("INVALID_IMAGE", `Unsupported or unreadable image: ${file.name}. Use JPG, PNG or WebP.`);
      }
    } catch (err) {
      if (err instanceof PdfProcessingError) throw err;
      throw new PdfProcessingError("INVALID_IMAGE", `Invalid image: ${file.name}`);
    }
    const w = image.width;
    const h = image.height;
    if ([2, 4, 5, 7].includes(orientation)) warnings.push(`${file.name}: mirrored EXIF orientation is not applied.`);
    if (orientation === 6) {
      // Display needs a 90° clockwise turn.
      output.addPage([h, w]).drawImage(image, { x: 0, y: w, width: w, height: h, rotate: degrees(-90) });
    } else if (orientation === 8) {
      output.addPage([h, w]).drawImage(image, { x: h, y: 0, width: w, height: h, rotate: degrees(90) });
    } else if (orientation === 3) {
      output.addPage([w, h]).drawImage(image, { x: w, y: h, width: w, height: h, rotate: degrees(180) });
    } else {
      output.addPage([w, h]).drawImage(image, { x: 0, y: 0, width: w, height: h });
    }
  }
  onProgress?.({ stage: "save", done: files.length, total: files.length });
  return { blob: pdfBlob(await output.save()), warnings: warnings.length ? warnings : undefined };
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

async function loadPdf(file: File, options: { updateMetadata: boolean }): Promise<PDFDocument> {
  const bytes = await readFileBytes(file);
  try {
    const doc = await PDFDocument.load(bytes, { updateMetadata: options.updateMetadata });
    // pdf-lib is lenient while parsing; touching the page tree surfaces broken files here.
    doc.getPages();
    return doc;
  } catch (err) {
    const message = err instanceof Error ? err.message : "";
    if (/encrypted/i.test(message)) throw new PdfProcessingError("ENCRYPTED", `${file.name} is password-protected. Unlock it first, then try again.`);
    throw new PdfProcessingError("INVALID_PDF", `Invalid PDF: ${file.name}`);
  }
}

export async function processPdf(cmd: PdfCommand, files: File[], onProgress?: (p: PdfProgress) => void): Promise<PdfResult> {
  if (!files.length) throw new PdfProcessingError("INPUT", "No files provided");
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
  if (totalBytes > BROWSER_PDF_LIMITS.maxTotalBytes) throw new PdfProcessingError("TOO_LARGE", "Browser processing is limited to 50 MB combined input.");
  if (files.length > BROWSER_PDF_LIMITS.maxFiles) throw new PdfProcessingError("TOO_MANY_FILES", `Choose no more than ${BROWSER_PDF_LIMITS.maxFiles} files at once.`);

  if (cmd.type === "imagesToPdf") return imagesToPdf(files, onProgress);

  // removeMetadata must not let pdf-lib write its own Producer/Creator/dates.
  const updateMetadata = cmd.type !== "removeMetadata";
  const docs: PDFDocument[] = [];
  for (const [index, file] of files.entries()) {
    onProgress?.({ stage: "read", done: index, total: files.length });
    docs.push(await loadPdf(file, { updateMetadata }));
  }
  const totalPages = docs.reduce((sum, doc) => sum + doc.getPageCount(), 0);
  if (totalPages > BROWSER_PDF_LIMITS.maxPages) throw new PdfProcessingError("TOO_MANY_PAGES", `Browser processing is limited to ${BROWSER_PDF_LIMITS.maxPages} pages per job on this device.`);
  if (totalPages === 0) throw new PdfProcessingError("INVALID_PDF", "This PDF has no pages.");
  onProgress?.({ stage: "process", done: 0, total: totalPages });

  const src = docs[0];
  const warnings: string[] = [];
  const finish = async (doc: PDFDocument, options?: { useObjectStreams?: boolean }): Promise<PdfResult> => {
    onProgress?.({ stage: "save", done: totalPages, total: totalPages });
    return { blob: pdfBlob(await doc.save(options)), warnings: warnings.length ? warnings : undefined };
  };
  const copyInto = async (indices: number[]): Promise<PDFDocument> => {
    const out = await PDFDocument.create();
    const pages = await out.copyPages(src, indices);
    pages.forEach((page) => out.addPage(page));
    return out;
  };
  const selection = (pages: string | undefined): Set<number> =>
    !pages || pages.trim().toLowerCase() === "all" || pages.trim() === "सबै" || pages.trim() === "सभी"
      ? new Set(src.getPageIndices())
      : new Set(parsePageList(pages, src.getPageCount()));

  switch (cmd.type) {
    case "merge": {
      const out = await PDFDocument.create();
      for (const doc of docs) {
        const pages = await out.copyPages(doc, doc.getPageIndices());
        pages.forEach((page) => out.addPage(page));
      }
      return finish(out);
    }
    case "split": {
      const segments = normalizeDigits(cmd.pages).split(/[;,]+/).map((s) => s.trim()).filter(Boolean);
      if (!segments.length) throw new PdfProcessingError("INPUT", "Enter at least one page range, e.g. 1-3,4-6");
      if (segments.length > 100) throw new PdfProcessingError("INPUT", "Create up to 100 parts at a time.");
      const name = baseName(files[0]);
      const blobs: { blob: Blob; filename: string }[] = [];
      for (const [index, segment] of segments.entries()) {
        const part = await copyInto(parsePageList(segment, src.getPageCount()));
        blobs.push({ blob: pdfBlob(await part.save()), filename: `${name}-part-${index + 1}.pdf` });
      }
      return blobs.length === 1 ? { blob: blobs[0].blob } : { blob: blobs[0].blob, blobs };
    }
    case "extract":
      return finish(await copyInto(parsePageList(cmd.pages, src.getPageCount())));
    case "deletePages": {
      const toDelete = new Set(parsePageList(cmd.pages, src.getPageCount()));
      const keep = src.getPageIndices().filter((i) => !toDelete.has(i));
      if (!keep.length) throw new PdfProcessingError("INPUT", "Cannot delete every page from a PDF");
      return finish(await copyInto(keep));
    }
    case "reorder":
      return finish(await copyInto(parseOrder(cmd.order, src.getPageCount())));
    case "rotate":
    case "rotateSelected": {
      if (![90, 180, 270].includes(cmd.angle)) throw new PdfProcessingError("INPUT", "Rotation must be 90, 180 or 270 degrees");
      const selected = cmd.type === "rotate" ? new Set(src.getPageIndices()) : selection(cmd.pages);
      src.getPages().forEach((page, index) => {
        // Add to the existing rotation so already-rotated pages turn by the requested amount.
        if (selected.has(index)) page.setRotation(degrees((page.getRotation().angle + cmd.angle) % 360));
      });
      return finish(src);
    }
    case "crop": {
      const margin = Number.isFinite(cmd.margin) ? Math.max(0, cmd.margin) : 0;
      const selected = selection(cmd.pages);
      src.getPages().forEach((page, index) => {
        if (!selected.has(index)) return;
        const box = page.getCropBox();
        if (margin * 2 >= box.width || margin * 2 >= box.height) throw new PdfProcessingError("INPUT", "Crop margin is too large for page " + (index + 1));
        page.setCropBox(box.x + margin, box.y + margin, box.width - margin * 2, box.height - margin * 2);
      });
      return finish(src);
    }
    case "addBlankPages": {
      const count = Math.max(1, Math.min(50, Math.floor(cmd.count)));
      const last = src.getPage(src.getPageCount() - 1);
      const { width, height } = last.getSize();
      for (let index = 0; index < count; index += 1) src.addPage([width, height]);
      return finish(src);
    }
    case "sign": {
      const text = cmd.text.trim().slice(0, 120);
      if (!text) throw new PdfProcessingError("INPUT", "Enter the name to display as a signature.");
      requireStandardText(text, "Signature text");
      const page = src.getPage(src.getPageCount() - 1);
      const font = await src.embedFont(StandardFonts.HelveticaOblique);
      const vb = visualBox(page);
      const size = fitFontSize(font, text, 20, vb.width - 96);
      drawVisualText(page, text, { u: 48, v: 48, size, font, color: rgb(0.08, 0.2, 0.42) });
      return finish(src);
    }
    case "addPageNumbers": {
      const font = await src.embedFont(StandardFonts.Helvetica);
      const fontSize = cmd.fontSize && Number.isFinite(cmd.fontSize) ? Math.min(48, Math.max(6, cmd.fontSize)) : 11;
      const position = cmd.position || "bottom-center";
      if (cmd.format) requireStandardText(cmd.format, "Number prefix");
      src.getPages().forEach((page, idx) => {
        if (cmd.skipFirst && idx === 0) return;
        const numberText = String(cmd.start + idx).padStart(Math.max(0, Math.min(12, cmd.digits ?? 0)), "0");
        const label = cmd.format ? cmd.format.replace("%d", numberText) : numberText;
        const vb = visualBox(page);
        const size = fitFontSize(font, label, fontSize, vb.width - 56);
        const textWidth = font.widthOfTextAtSize(label, size);
        const u = position.endsWith("left") ? 28 : position.endsWith("right") ? vb.width - textWidth - 28 : (vb.width - textWidth) / 2;
        const v = position.startsWith("top") ? vb.height - size - 24 : 20;
        drawVisualText(page, label, { u: Math.max(8, u), v: Math.max(8, v), size, font });
      });
      return finish(src);
    }
    case "headerFooter": {
      const header = (cmd.header ?? "").trim().slice(0, 300);
      const footer = (cmd.footer ?? "").trim().slice(0, 300);
      if (!header && !footer) throw new PdfProcessingError("INPUT", "Enter header or footer text.");
      requireStandardText(header + footer, "Header and footer text");
      const fontSize = Math.min(24, Math.max(6, Math.round(cmd.fontSize ?? 10)));
      const font = await src.embedFont(StandardFonts.Helvetica);
      src.getPages().forEach((page) => {
        const vb = visualBox(page);
        if (header) {
          const size = fitFontSize(font, header, fontSize, vb.width - 72);
          drawVisualText(page, header, { u: 36, v: vb.height - 24 - size, size, font });
        }
        if (footer) {
          const size = fitFontSize(font, footer, fontSize, vb.width - 72);
          drawVisualText(page, footer, { u: 36, v: 20, size, font });
        }
      });
      return finish(src);
    }
    case "watermark": {
      const text = cmd.text.trim().slice(0, 200);
      if (!text) throw new PdfProcessingError("INPUT", "Watermark text is required.");
      requireStandardText(text, "Watermark text");
      const font = await src.embedFont(StandardFonts.HelveticaBold);
      const opacity = typeof cmd.opacity === "number" ? Math.min(1, Math.max(0.02, cmd.opacity)) : 0.3;
      const colorHex = (cmd.color || "#BFBFBF").replace(/^#/, "");
      if (!/^[0-9a-fA-F]{6}$/.test(colorHex)) throw new PdfProcessingError("INPUT", "Enter a valid six-digit HEX colour.");
      const color = rgb(parseInt(colorHex.slice(0, 2), 16) / 255, parseInt(colorHex.slice(2, 4), 16) / 255, parseInt(colorHex.slice(4, 6), 16) / 255);
      src.getPages().forEach((page) => {
        const vb = visualBox(page);
        const diagonal = Math.hypot(vb.width, vb.height);
        const size = fitFontSize(font, text, 48, diagonal * 0.7);
        const start = centredStart(font, text, size, vb.width / 2, vb.height / 2, 45);
        drawVisualText(page, text, { ...start, size, font, color, angle: 45, opacity });
      });
      return finish(src);
    }
    case "addBackground": {
      const text = cmd.text.trim().slice(0, 60);
      if (!text) throw new PdfProcessingError("INPUT", "Enter background text up to 60 characters.");
      requireStandardText(text, "Background text");
      const fillColor = BACKGROUND_COLORS[cmd.color.toUpperCase()];
      if (!fillColor) throw new PdfProcessingError("INPUT", "Choose one of the supported background colors: " + Object.keys(BACKGROUND_COLORS).join(", "));
      const font = await src.embedFont(StandardFonts.Helvetica);
      const textColor = rgb(0.55, 0.55, 0.55);
      src.getPages().forEach((page) => {
        // Build a content stream drawn *before* the existing page content, so the
        // colour and text sit behind the document instead of covering it.
        page.node.normalizedEntries();
        const fontKey = page.node.newFontDictionary("PdoraBg", font.ref);
        const box = page.getCropBox();
        const vb = visualBox(page);
        const size = fitFontSize(font, text, 34, vb.width - 60);
        const start = centredStart(font, text, size, vb.width / 2, vb.height / 2, 0);
        const at = vb.toUser(start.u, start.v);
        const ops = [
          pushGraphicsState(),
          setFillingRgbColor(...fillColor),
          rectangle(box.x, box.y, box.width, box.height),
          fill(),
          ...drawText(font.encodeText(text), { color: textColor, font: fontKey, size, rotate: degrees(vb.rotation), xSkew: degrees(0), ySkew: degrees(0), x: at.x, y: at.y }),
          popGraphicsState(),
        ];
        const streamRef = src.context.register(src.context.contentStream(ops));
        const contents = page.node.Contents();
        if (contents instanceof PDFArray) contents.insert(0, streamRef);
        else page.node.set(PDFName.of("Contents"), src.context.obj([streamRef]));
      });
      return finish(src);
    }
    case "pageCount":
      return { blob: textBlob(`Pdora PDF page report\nFile: ${files[0].name}\nPages: ${src.getPageCount()}\nFile size: ${files[0].size} bytes\n`) };
    case "info": {
      const pages = src.getPages().map((page, index) => {
        const { width, height } = page.getSize();
        const rotation = page.getRotation().angle;
        return `${index + 1}: ${Math.round(width)} × ${Math.round(height)} pt${rotation ? ` (rotated ${rotation}°)` : ""}`;
      });
      const report = [
        "Pdora PDF information", "File: " + files[0].name, "Size: " + files[0].size + " bytes",
        "Pages: " + src.getPageCount(), "Title: " + (src.getTitle() || "Not set"),
        "Author: " + (src.getAuthor() || "Not set"), "Subject: " + (src.getSubject() || "Not set"),
        "Creator: " + (src.getCreator() || "Not set"), "Producer: " + (src.getProducer() || "Not set"),
        "Bookmarks: " + readOutline(src).length,
        "Page dimensions:", ...pages,
      ].join("\n");
      return { blob: textBlob(report + "\n") };
    }
    case "editMetadata": {
      if (cmd.title !== undefined) src.setTitle(cmd.title.slice(0, 240));
      if (cmd.author !== undefined) src.setAuthor(cmd.author.slice(0, 160));
      if (cmd.subject !== undefined) src.setSubject(cmd.subject.slice(0, 240));
      if (cmd.keywords !== undefined) src.setKeywords(cmd.keywords.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 30));
      return finish(src);
    }
    case "removeMetadata": {
      const infoRef = src.context.trailerInfo.Info;
      const info = infoRef ? src.context.lookupMaybe(infoRef, PDFDict) : undefined;
      if (info) for (const key of info.keys()) info.delete(key);
      src.catalog.delete(PDFName.of("Metadata")); // XMP metadata stream
      return finish(src);
    }
    case "flatten": {
      try {
        src.getForm().flatten();
      } catch {
        throw new PdfProcessingError("UNKNOWN", "This PDF form could not be flattened safely in the browser.");
      }
      return finish(src);
    }
    case "removeAnnotations": {
      src.getPages().forEach((page) => page.node.delete(PDFName.of("Annots")));
      // Form fields lived in widget annotations; drop the now-orphaned form dictionary.
      src.catalog.delete(PDFName.of("AcroForm"));
      return finish(src);
    }
    case "removeLinks":
    case "removeAttachments": {
      const subtype = cmd.type === "removeLinks" ? "/Link" : "/FileAttachment";
      let removed = 0;
      src.getPages().forEach((page) => {
        const annots = page.node.Annots();
        if (!annots) return;
        for (let i = annots.size() - 1; i >= 0; i--) {
          const annot = annots.lookupMaybe(i, PDFDict);
          if (annot?.get(PDFName.of("Subtype"))?.toString() === subtype) {
            annots.remove(i);
            removed += 1;
          }
        }
      });
      if (cmd.type === "removeAttachments") {
        const names = src.catalog.lookupMaybe(PDFName.of("Names"), PDFDict);
        if (names?.has(PDFName.of("EmbeddedFiles"))) {
          names.delete(PDFName.of("EmbeddedFiles"));
          removed += 1;
        }
        src.catalog.delete(PDFName.of("AF"));
      }
      if (!removed) warnings.push(cmd.type === "removeLinks" ? "No links were found in this PDF." : "No attachments were found in this PDF.");
      return finish(src);
    }
    case "addBookmarks": {
      writeOutline(src, parseBookmarkLines(cmd.bookmarks, src.getPageCount()));
      return finish(src);
    }
    case "extractBookmarks": {
      const outline = readOutline(src);
      if (!outline.length) throw new PdfProcessingError("NO_BOOKMARKS", "This PDF does not contain bookmarks.");
      const lines = ["Pdora - PDF Bookmarks", "=======================", ""];
      for (const entry of outline) lines.push(`${"  ".repeat(Math.max(0, entry.level - 1))}Page ${entry.pageIndex === null ? "?" : entry.pageIndex + 1}: ${entry.title}`);
      return { blob: textBlob(lines.join("\n") + "\n") };
    }
    case "splitByBookmarks": {
      const outline = readOutline(src);
      if (!outline.length) throw new PdfProcessingError("NO_BOOKMARKS", "This PDF has no bookmarks to split by.");
      const starts = Array.from(new Set(outline.map((e) => e.pageIndex).filter((i): i is number => i !== null))).sort((a, b) => a - b);
      if (!starts.length) throw new PdfProcessingError("NO_BOOKMARKS", "No valid bookmark destinations were found.");
      if (starts[0] !== 0) starts.unshift(0); // keep pages before the first bookmark
      const blobs: { blob: Blob; filename: string }[] = [];
      for (const [index, start] of starts.entries()) {
        const end = index + 1 < starts.length ? starts[index + 1] - 1 : src.getPageCount() - 1;
        const indices = Array.from({ length: end - start + 1 }, (_, i) => start + i);
        const part = await copyInto(indices);
        const title = outline.find((entry) => entry.pageIndex === start)?.title ?? (start === 0 ? "Front-matter" : `Section-${index + 1}`);
        const safe = title.replace(/[^\p{L}\p{N}_-]+/gu, "_").replace(/^_+|_+$/g, "").slice(0, 60) || `Section-${index + 1}`;
        blobs.push({ blob: pdfBlob(await part.save()), filename: `${String(index + 1).padStart(2, "0")}-${safe}.pdf` });
        onProgress?.({ stage: "process", done: end + 1, total: totalPages });
      }
      return blobs.length === 1 ? { blob: blobs[0].blob, blobs } : { blob: blobs[0].blob, blobs };
    }
    default: {
      const exhaustive: never = cmd;
      void exhaustive;
      throw new PdfProcessingError("INPUT", "Unsupported PDF command");
    }
  }
}
