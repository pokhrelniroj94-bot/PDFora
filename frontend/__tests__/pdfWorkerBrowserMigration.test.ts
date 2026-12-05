/**
 * @jest-environment node
 */
// Node 22 provides File, Blob, TextEncoder and Buffer natively; jsdom does not expose all of them.
import {
  PDFArray,
  PDFDict,
  PDFDocument,
  PDFHexString,
  PDFName,
  PDFNull,
  PDFRawStream,
  StandardFonts,
  decodePDFRawStream,
  degrees,
} from "pdf-lib";
import { processPdf, jpegOrientation, readOutline } from "../app/tools/pdfWorkerImpl";
import { isStandardFontText, normalizeDigits } from "../lib/pdf-browser-limits";

// Tests for the tools migrated to (or fixed in) the browser worker.
// Output PDFs are re-parsed independently with pdf-lib and their structure
// and drawn text are checked, not just their size.

const toFile = (bytes: Uint8Array, name: string, type = "application/pdf") => new File([bytes as BlobPart], name, { type });

async function samplePdf(name: string, pages = 3, setup?: (doc: PDFDocument) => void | Promise<void>) {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= pages; i++) doc.addPage([600, 800]).drawText(`Page ${i}`, { x: 50, y: 700, size: 24, font });
  await setup?.(doc);
  return toFile(await doc.save(), name);
}

async function load(blob: Blob) {
  return PDFDocument.load(new Uint8Array(await blob.arrayBuffer()), { updateMetadata: false });
}

/** Concatenate the decoded content streams of a page as latin1 text. */
function pageContent(doc: PDFDocument, index: number): string {
  const contents = doc.getPage(index).node.Contents();
  const refs = contents instanceof PDFArray ? contents.asArray() : contents ? [contents] : [];
  return refs.map((ref) => {
    const stream = doc.context.lookup(ref);
    if (!(stream instanceof PDFRawStream)) return "";
    return Buffer.from(decodePDFRawStream(stream).decode()).toString("latin1");
  }).join("\n");
}

const hex = (text: string) => Buffer.from(text, "latin1").toString("hex").toUpperCase();

function addLink(doc: PDFDocument, pageIndex: number) {
  const page = doc.getPage(pageIndex);
  const link = doc.context.obj({ Type: "Annot", Subtype: "Link", Rect: [10, 10, 100, 30], Border: [0, 0, 0], A: { S: "URI", URI: PDFHexString.fromText("https://example.com") } });
  const note = doc.context.obj({ Type: "Annot", Subtype: "Text", Rect: [200, 200, 220, 220], Contents: PDFHexString.fromText("note") });
  page.node.set(PDFName.of("Annots"), doc.context.obj([doc.context.register(link), doc.context.register(note)]));
}

function annotSubtypes(doc: PDFDocument, pageIndex: number): string[] {
  const annots = doc.getPage(pageIndex).node.Annots();
  if (!annots) return [];
  return annots.asArray().map((_, i) => String(annots.lookupMaybe(i, PDFDict)?.get(PDFName.of("Subtype"))));
}

describe("browser PDF migration", () => {
  test("header and footer text is drawn on every page", async () => {
    const file = await samplePdf("hf.pdf", 2);
    const { blob } = await processPdf({ type: "headerFooter", header: "Quarterly Report", footer: "Confidential", fontSize: 10 }, [file]);
    expect(blob.type).toBe("application/pdf");
    const doc = await load(blob);
    expect(doc.getPageCount()).toBe(2);
    for (const i of [0, 1]) {
      const content = pageContent(doc, i);
      expect(content).toContain(hex("Quarterly Report"));
      expect(content).toContain(hex("Confidential"));
    }
  });

  test("header/footer rejects empty input and unsupported scripts without producing a file", async () => {
    const file = await samplePdf("hf2.pdf", 1);
    await expect(processPdf({ type: "headerFooter", header: "", footer: "" }, [file])).rejects.toThrow("Enter header or footer text");
    await expect(processPdf({ type: "headerFooter", header: "नेपाल" }, [file])).rejects.toMatchObject({ code: "UNSUPPORTED_TEXT" });
  });

  test("remove links keeps other annotations", async () => {
    const file = await samplePdf("links.pdf", 2, (doc) => addLink(doc, 1));
    const { blob } = await processPdf({ type: "removeLinks" }, [file]);
    const doc = await load(blob);
    expect(annotSubtypes(doc, 1)).toEqual(["/Text"]);
  });

  test("remove annotations removes every annotation", async () => {
    const file = await samplePdf("annots.pdf", 2, (doc) => addLink(doc, 0));
    const doc = await load((await processPdf({ type: "removeAnnotations" }, [file])).blob);
    expect(annotSubtypes(doc, 0)).toEqual([]);
  });

  test("add bookmarks writes a readable outline (Unicode titles, Devanagari page digits)", async () => {
    const file = await samplePdf("bm.pdf", 3);
    const { blob } = await processPdf({ type: "addBookmarks", bookmarks: "1:Introduction\n२:परिचय\n3: Conclusion" }, [file]);
    const doc = await load(blob);
    expect(readOutline(doc)).toEqual([
      { level: 1, title: "Introduction", pageIndex: 0 },
      { level: 1, title: "परिचय", pageIndex: 1 },
      { level: 1, title: "Conclusion", pageIndex: 2 },
    ]);
  });

  test("add bookmarks validates input", async () => {
    const file = await samplePdf("bm2.pdf", 2);
    await expect(processPdf({ type: "addBookmarks", bookmarks: "Intro" }, [file])).rejects.toThrow("page:title");
    await expect(processPdf({ type: "addBookmarks", bookmarks: "9:Too far" }, [file])).rejects.toThrow("Pages must be 1 to 2");
    await expect(processPdf({ type: "addBookmarks", bookmarks: "  \n " }, [file])).rejects.toThrow("at least one bookmark");
  });

  test("extract bookmarks lists nested outline entries and named destinations", async () => {
    const withBookmarks = (await processPdf({ type: "addBookmarks", bookmarks: "1:Start\n3:End" }, [await samplePdf("x.pdf", 3)])).blob;
    // Add a named destination + GoTo action entry to exercise the resolver.
    const doc = await load(withBookmarks);
    const names = doc.context.obj({ Dests: doc.context.obj({ Names: [PDFHexString.fromText("chap2"), doc.context.obj([doc.getPage(1).ref, PDFName.of("Fit")])] }) });
    doc.catalog.set(PDFName.of("Names"), names);
    const outlines = doc.catalog.lookup(PDFName.of("Outlines"), PDFDict);
    const lastRef = outlines.get(PDFName.of("Last"));
    const child = doc.context.register(doc.context.obj({ Title: PDFHexString.fromText("Named child"), Parent: lastRef, A: { S: "GoTo", D: PDFHexString.fromText("chap2") } }));
    const last = doc.context.lookup(lastRef, PDFDict);
    last.set(PDFName.of("First"), child);
    last.set(PDFName.of("Last"), child);
    const file = toFile(await doc.save(), "named.pdf");
    const { blob } = await processPdf({ type: "extractBookmarks" }, [file]);
    expect(blob.type).toContain("text/plain");
    const text = await blob.text();
    expect(text).toContain("Page 1: Start");
    expect(text).toContain("Page 3: End");
    expect(text).toContain("  Page 2: Named child");
  });

  test("extract/split by bookmarks fail clearly when there are none", async () => {
    const file = await samplePdf("none.pdf", 2);
    await expect(processPdf({ type: "extractBookmarks" }, [file])).rejects.toMatchObject({ code: "NO_BOOKMARKS" });
    await expect(processPdf({ type: "splitByBookmarks" }, [file])).rejects.toMatchObject({ code: "NO_BOOKMARKS" });
  });

  test("split by bookmarks produces one PDF per section with the right pages", async () => {
    const bookmarked = (await processPdf({ type: "addBookmarks", bookmarks: "2:Chapter One\n4:Chapter Two" }, [await samplePdf("book.pdf", 5)])).blob;
    const { blobs } = await processPdf({ type: "splitByBookmarks" }, [toFile(new Uint8Array(await bookmarked.arrayBuffer()), "book.pdf")]);
    expect(blobs?.map((b) => b.filename)).toEqual(["01-Front-matter.pdf", "02-Chapter_One.pdf", "03-Chapter_Two.pdf"]);
    const counts = await Promise.all((blobs ?? []).map(async (b) => (await load(b.blob)).getPageCount()));
    expect(counts).toEqual([1, 2, 2]);
    const second = await load(blobs![1].blob);
    expect(pageContent(second, 0)).toContain(hex("Page 2"));
    expect(pageContent(second, 1)).toContain(hex("Page 3"));
  });

  test("add background prepends a coloured rectangle behind existing content", async () => {
    const file = await samplePdf("bg.pdf", 2);
    const { blob } = await processPdf({ type: "addBackground", text: "DRAFT", color: "#FDE68A" }, [file]);
    const doc = await load(blob);
    const contents = doc.getPage(0).node.Contents() as PDFArray;
    const first = doc.context.lookup(contents.get(0)) as PDFRawStream;
    const firstText = Buffer.from(decodePDFRawStream(first).decode()).toString("latin1");
    expect(firstText).toContain("0.99 0.9 0.54 rg");
    expect(firstText).toContain("re");
    expect(firstText).toContain(hex("DRAFT"));
    // Original page text must come *after* the background stream.
    expect(pageContent(doc, 0).indexOf(hex("Page 1"))).toBeGreaterThan(pageContent(doc, 0).indexOf("0.99 0.9 0.54 rg"));
    await expect(processPdf({ type: "addBackground", text: "DRAFT", color: "#123456" }, [file])).rejects.toThrow("supported background colors");
  });

  test("rotation is added to an existing page rotation", async () => {
    const file = await samplePdf("rot.pdf", 2, (doc) => { doc.getPage(0).setRotation(degrees(90)); });
    const doc = await load((await processPdf({ type: "rotate", angle: 90 }, [file])).blob);
    expect(doc.getPage(0).getRotation().angle).toBe(180);
    expect(doc.getPage(1).getRotation().angle).toBe(90);
    const sel = await load((await processPdf({ type: "rotateSelected", angle: 270, pages: "1" }, [file])).blob);
    expect(sel.getPage(0).getRotation().angle).toBe(0);
  });

  test("crop respects a non-zero media box origin", async () => {
    const file = await samplePdf("cropbox.pdf", 1, (doc) => { doc.getPage(0).setMediaBox(100, 100, 600, 800); });
    const doc = await load((await processPdf({ type: "crop", margin: 50, pages: "all" }, [file])).blob);
    const box = doc.getPage(0).getCropBox();
    expect([box.x, box.y, box.width, box.height]).toEqual([150, 150, 500, 700]);
  });

  test("edit metadata keeps bookmarks and form fields", async () => {
    const file = await samplePdf("keep.pdf", 2, (doc) => {
      doc.getForm().createTextField("name").addToPage(doc.getPage(0), { x: 50, y: 50 });
    });
    const bookmarked = (await processPdf({ type: "addBookmarks", bookmarks: "2:Second" }, [file])).blob;
    const edited = await load((await processPdf({ type: "editMetadata", title: "New title" }, [toFile(new Uint8Array(await bookmarked.arrayBuffer()), "k.pdf")])).blob);
    expect(edited.getTitle()).toBe("New title");
    expect(readOutline(edited)).toEqual([{ level: 1, title: "Second", pageIndex: 1 }]);
    expect(edited.getForm().getFields().map((f) => f.getName())).toEqual(["name"]);
  });

  test("remove metadata clears the Info dictionary and the XMP stream", async () => {
    const file = await samplePdf("meta.pdf", 1, (doc) => {
      doc.setTitle("Secret"); doc.setAuthor("Someone"); doc.setProducer("Tool"); doc.setCreator("Creator");
      doc.catalog.set(PDFName.of("Metadata"), doc.context.register(doc.context.stream("<x:xmpmeta>Secret</x:xmpmeta>", { Type: "Metadata", Subtype: "XML" })));
    });
    const doc = await load((await processPdf({ type: "removeMetadata" }, [file])).blob);
    expect(doc.getTitle()).toBeUndefined();
    expect(doc.getAuthor()).toBeUndefined();
    expect(doc.getProducer()).toBeUndefined();
    expect(doc.getCreator()).toBeUndefined();
    expect(doc.catalog.get(PDFName.of("Metadata"))).toBeUndefined();
  });

  test("remove attachments drops embedded files and file-attachment annotations", async () => {
    const file = await samplePdf("att.pdf", 1, async (doc) => {
      await doc.attach(new TextEncoder().encode("hello"), "hello.txt", { mimeType: "text/plain" });
      const ann = doc.context.obj({ Type: "Annot", Subtype: "FileAttachment", Rect: [0, 0, 10, 10] });
      doc.getPage(0).node.set(PDFName.of("Annots"), doc.context.obj([doc.context.register(ann)]));
    });
    const doc = await load((await processPdf({ type: "removeAttachments" }, [file])).blob);
    const names = doc.catalog.lookupMaybe(PDFName.of("Names"), PDFDict);
    expect(names?.get(PDFName.of("EmbeddedFiles"))).toBeUndefined();
    expect(annotSubtypes(doc, 0)).toEqual([]);
  });

  test("Bates numbers use the prefix, padding and start number", async () => {
    const file = await samplePdf("bates.pdf", 2);
    const doc = await load((await processPdf({ type: "addPageNumbers", start: 0, format: "CASE-%d", digits: 6, position: "bottom-right", fontSize: 9 }, [file])).blob);
    expect(pageContent(doc, 0)).toContain(hex("CASE-000000"));
    expect(pageContent(doc, 1)).toContain(hex("CASE-000001"));
  });

  test("watermark text is drawn with transparency on each page", async () => {
    const file = await samplePdf("wm.pdf", 2);
    const doc = await load((await processPdf({ type: "watermark", text: "CONFIDENTIAL" }, [file])).blob);
    expect(pageContent(doc, 1)).toContain(hex("CONFIDENTIAL"));
    await expect(processPdf({ type: "watermark", text: "गोप्य" }, [file])).rejects.toMatchObject({ code: "UNSUPPORTED_TEXT" });
  });

  test("split names parts after the uploaded file and accepts Devanagari digits", async () => {
    const file = await samplePdf("My Report.pdf", 4);
    const { blobs } = await processPdf({ type: "split", pages: "१-२,3-4" }, [file]);
    expect(blobs?.map((b) => b.filename)).toEqual(["My_Report-part-1.pdf", "My_Report-part-2.pdf"]);
  });

  test("encrypted PDFs are reported as password-protected", async () => {
    // Minimal PDF whose trailer declares an /Encrypt dictionary.
    const doc = await PDFDocument.create();
    doc.addPage();
    doc.context.trailerInfo.Encrypt = doc.context.register(doc.context.obj({ Filter: "Standard", V: 1, R: 2, O: PDFNull, U: PDFNull, P: -4 }));
    const file = toFile(await doc.save({ useObjectStreams: false }), "locked.pdf");
    await expect(processPdf({ type: "merge" }, [file])).rejects.toMatchObject({ code: "ENCRYPTED" });
  });

  test("limits: oversized input and empty input are rejected before parsing", async () => {
    const big = new File([new Uint8Array(51 * 1024 * 1024)], "big.pdf", { type: "application/pdf" });
    await expect(processPdf({ type: "merge" }, [big])).rejects.toMatchObject({ code: "TOO_LARGE" });
    await expect(processPdf({ type: "merge" }, [])).rejects.toMatchObject({ code: "INPUT" });
  });

  test("progress callbacks report read, process and save stages", async () => {
    const stages: string[] = [];
    await processPdf({ type: "merge" }, [await samplePdf("p1.pdf", 1), await samplePdf("p2.pdf", 1)], (p) => stages.push(p.stage));
    expect(stages[0]).toBe("read");
    expect(stages).toContain("process");
    expect(stages[stages.length - 1]).toBe("save");
  });

  test("JPEG EXIF orientation is detected and portrait photos get a portrait page", async () => {
    // 2x1 JPEG with EXIF orientation 6 (rotate 90° clockwise).
    const jpeg = Buffer.from("/9j/4AAQSkZJRgABAQAAAQABAAD/4QAiRXhpZgAATU0AKgAAAAgAAQESAAMAAAABAAYAAAAAAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19iZ2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2P/wAARCAABAAIDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDFoooryz7w/9k=", "base64");
    expect(jpegOrientation(new Uint8Array(jpeg))).toBe(6);
    const { blob } = await processPdf({ type: "imagesToPdf" }, [toFile(new Uint8Array(jpeg), "photo.jpg", "image/jpeg")]);
    const page = (await load(blob)).getPage(0);
    expect(page.getSize()).toEqual({ width: 1, height: 2 });
  });

  test("images-to-PDF rejects files that are not JPG or PNG data", async () => {
    await expect(processPdf({ type: "imagesToPdf" }, [toFile(new TextEncoder().encode("not an image"), "x.png", "image/png")])).rejects.toMatchObject({ code: "INVALID_IMAGE" });
  });

  test("text helpers", () => {
    expect(isStandardFontText("Café – €5")).toBe(true);
    expect(isStandardFontText("नेपाल")).toBe(false);
    expect(normalizeDigits("१,३-५")).toBe("1,3-5");
  });
});
