import type { Metadata } from "next";
import type { ToolGuide } from "../tool-guides";
import { hreflangMap } from "./routing";

const SITE = "https://pdora.tech";

function fitDescription(value: string, max = 155): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const shortened = clean.slice(0, max - 1);
  const boundary = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, boundary > 110 ? boundary : max - 1).replace(/[,:;–-]+$/, "")}.`;
}

/** Pure metadata builder shared by the route helper and unit tests. */
export function buildPdfToolMetadata(guide: ToolGuide | undefined, slug: string): Metadata {
  if (!guide) return { title: "PDF Tool | Pdora", robots: { index: false, follow: true } };

  const url = `${SITE}/${slug}`;
  const overrides: Record<string,{title:string;description:string}> = {
    "merge-pdf": { title: "Merge PDF Files Online – Combine Multiple PDFs", description: "Combine 2–20 PDF files into one document. Reorder files, merge and download a single PDF. Combined size limit: 50 MB." },
    "split-pdf": { title: "Split PDF Online Free – Extract Selected Pages", description: "Choose page numbers or ranges to create a separate PDF. Download the extracted pages and check page order and readability before sharing." },
    "extract-pages": { title: "Extract PDF Pages Online Free – Save Selected", description: "Extract pages from PDF by entering page numbers or ranges (1, 3, 5–8). Download a separate PDF and check the extracted pages and order." },
    "delete-pages": { title: "Delete PDF Pages Online Free – Remove Selected Pages", description: "Delete PDF pages by entering page numbers or ranges (2, 4, 6–8). Download a new PDF with the remaining pages in order, then review it before sharing." },
    "rotate-pdf": { title: "Rotate PDF Online Free – Turn Pages 90°, 180° or 270°", description: "Rotate a PDF online by 90°, 180° or 270° to fix sideways or upside-down pages. Download the corrected file and check each page orientation." },
    "pdf-to-excel": { title: "PDF to Excel Converter Online Free – Extract Tables", description: "Convert selectable PDF tables to an editable Excel XLSX workbook online. Review columns, dates, decimals and totals; scanned pages may need OCR." },
    "add-background": { title: "Add PDF Background – Colour and Text on Every Page", description: "Fill every PDF page with a pale colour and put text such as DRAFT behind the content. Choose one of four preset colours and download the marked copy." },
    "add-blank-pages": { title: "Add Blank PDF Pages – Insert Empty Pages", description: "Append blank pages to the end of a PDF for notes, dividers or double-sided printing. Enter how many pages to add and download the new file." },
    "add-bookmarks": { title: "Add PDF Bookmarks – Clickable Table of Contents", description: "Create clickable PDF bookmarks by entering one page number and title per line. Make long documents easier to navigate, then check each entry." },
    "add-page-numbers": { title: "Add PDF Page Numbers Online – Number Every Page", description: "Add page numbers to a PDF so printed or shared pages are easy to reference. Download the numbered copy and check the first and last pages." },
    "bates-numbering": { title: "Bates Numbering PDF – Prefix, Start and Digits", description: "Stamp sequential Bates numbers at the bottom right of every PDF page with your own prefix, starting number and digit length. Useful for review bundles." },
    "compare-pdf": { title: "Compare PDF Files – Find Changed Text", description: "Compare the text of two PDF versions and download a difference report. Works best with text-based PDFs; scanned pages need OCR first." },
    "compress-pdf": { title: "Compress PDF Online – Reduce File Size for Upload", description: "Reduce PDF file size for email or upload limits. Check that text and images stay readable, and keep the original until you have verified the result." },
    "crop-pdf": { title: "Crop PDF Pages – Trim Margins and Scanner Edges", description: "Crop white margins or scanner borders from PDF pages. Adjust the margins, download the cropped copy and check that no content was cut off." },
    "edit-pdf-metadata": { title: "Edit PDF Metadata – Title, Author, Subject, Keywords", description: "Change a PDF's title, author, subject and keywords so the file is easier to identify. To clear these fields instead, use Remove PDF Metadata." },
    "extract-bookmarks": { title: "Extract PDF Bookmarks – Export the Outline", description: "Export the bookmark outline of a PDF to review its section structure or reuse its navigation. Files without bookmarks have nothing to export." },
    "extract-fonts": { title: "Extract Fonts from PDF – Embedded Font Files", description: "Pull embedded font files out of a PDF as a ZIP when the document contains extractable fonts. Check the font licence before reusing any font." },
    "extract-images": { title: "Extract Images from PDF – Save Embedded Pictures", description: "Save the pictures embedded in a PDF as separate image files. To turn whole pages into images instead, use the PDF to JPG or PNG tools." },
    "extract-page-images": { title: "Extract PDF Page Images – Pages as PNG Files", description: "Render every PDF page as a separate PNG image and download all pages in a ZIP. Pages become pictures, so text is no longer selectable." },
    "flatten-pdf": { title: "Flatten PDF – Fix Form Fields and Annotations", description: "Flatten supported form fields and annotations into the page for a fixed viewing or printing copy. Keep the original if you need to edit the form." },
    "grayscale-pdf": { title: "Convert PDF to Grayscale – Black and White Copy", description: "Make a grayscale copy of a PDF for monochrome printing or consistent black-and-white review. Check that coloured charts remain readable." },
    "header-footer": { title: "Add Header and Footer to PDF – Repeating Text", description: "Add a repeating text label such as a document name or date to PDF pages. Download the result and check the label does not overlap content." },
    "images-to-pdf": { title: "Images to PDF – Combine JPG, PNG and WebP", description: "Combine JPG, PNG and WebP images into a single PDF for assignments, receipts and forms. The combined image size limit is 50 MB." },
    "page-counter": { title: "PDF Page Counter – Count Pages and File Size", description: "Count the pages in a PDF and download a short report with the page count and file size. Handy before uploading to a form with page limits." },
    "pdf-information": { title: "PDF Information – Page Size, Properties, Bookmarks", description: "Get a text report on a PDF: file size, page count, title, author, creator, bookmark count and the size of each page. Locked files must be unlocked first." },
    "pdf-to-bmp": { title: "PDF to BMP – Pages as Uncompressed Images", description: "Convert each PDF page into a BMP image and download them as a ZIP. BMP files are large; choose PNG or JPG unless BMP is required." },
    "pdf-to-csv": { title: "PDF to CSV – Extract Table Data", description: "Extract detected tables from a text-based PDF into CSV for spreadsheets. Scanned pages have no table text, so check columns and decimals afterwards." },
    "pdf-to-html": { title: "PDF to HTML – Export Selectable Text as a Web Page", description: "Export the selectable text of a PDF as an HTML document. Complex layouts are not rebuilt, so review the result before publishing it online." },
    "pdf-to-jpg": { title: "PDF to JPG – Convert PDF Pages to Images", description: "Turn PDF pages into JPG images for sharing, previews and forms that accept only pictures. The pages become images, not editable text." },
    "pdf-to-json": { title: "PDF to JSON – Text Blocks with Positions", description: "Export a PDF's text blocks, page numbers, page sizes and text positions as JSON for scripts and data work. Scanned pages have no text." },
    "pdf-to-markdown": { title: "PDF to Markdown – Text with Page Headings", description: "Convert the selectable text of a PDF into a Markdown file with a heading for each page. Tidy line breaks and headings after conversion." },
    "pdf-to-png": { title: "PDF to PNG – Sharp Page Images", description: "Render PDF pages as PNG images when crisp text and diagrams matter more than file size. Download the converted pages and check quality." },
    "pdf-to-text": { title: "PDF to Text – Extract Selectable Text", description: "Extract the selectable text of a PDF to copy, search or reuse. Scanned PDFs contain images rather than text, so they need OCR first." },
    "pdf-to-tiff": { title: "PDF to TIFF – One TIFF Image per Page", description: "Convert every PDF page into a TIFF image and download them in a ZIP. Use it when a system asks for TIFF; PNG is smaller for general use." },
    "pdf-to-webp": { title: "PDF to WebP – Compressed Page Images", description: "Create WebP images from PDF pages for web previews. Check that the place you will use them supports WebP before converting a large document." },
    "pdf-to-word": { title: "PDF to Word – Editable DOCX from Text PDFs", description: "Convert a PDF with selectable text into an editable Word document. Check layout, tables and fonts, since complex pages may not convert perfectly." },
    "protect-pdf": { title: "Protect PDF – Add a Password to Your PDF", description: "Add a password to a PDF before sharing it. Share the password through a different channel and keep it safe, because it cannot be recovered." },
    "remove-annotations": { title: "Remove PDF Annotations – Comments, Links, Form Fields", description: "Remove all annotations from a PDF, including comments, highlights, links and form fields, while keeping page content. Keep the original for your records." },
    "remove-attachments": { title: "Remove PDF Attachments – Delete Embedded Files", description: "Delete files embedded inside a PDF while keeping its pages. Useful for a lighter copy; the attachments remain only in your original file." },
    "remove-blank-pages": { title: "Remove Blank PDF Pages – Clean Up Scans", description: "Detect and remove blank pages from a scanned or exported PDF. Review the result, because nearly empty pages with faint marks may be kept." },
    "remove-pdf-links": { title: "Remove PDF Links – Make a Static Copy", description: "Remove clickable links from PDF pages while keeping the visible text. Link text stays on the page but no longer opens anything." },
    "remove-pdf-metadata": { title: "Remove PDF Metadata – Clear Author and Title", description: "Clear properties such as title, author, subject and creator from a PDF. This does not change names or text inside the pages themselves." },
    "reorder-pdf": { title: "Reorder PDF Pages – Change the Page Order", description: "Rearrange PDF pages by entering the new order, for example 3,1,2. Download the reordered file and check every page before sharing it." },
    "repair-pdf": { title: "Repair PDF – Try to Recover a Damaged File", description: "Attempt best-effort recovery of a PDF that will not open correctly. Success depends on the damage, so keep your original file untouched." },
    "rotate-selected-pages": { title: "Rotate Selected PDF Pages – Fix Individual Pages", description: "Rotate only the pages you choose and leave the others unchanged. Best for mixed-orientation PDFs; use Rotate PDF to turn every page." },
    "sign-pdf": { title: "Sign PDF – Add a Typed Signature", description: "Add a typed signature to the final page of a PDF. It is a visible mark, not a certified digital signature, so check the recipient accepts it." },
    "split-by-bookmarks": { title: "Split PDF by Bookmarks – One File per Section", description: "Split a bookmarked PDF into separate files using its outline and download the sections in a ZIP. Files without bookmarks cannot be split." },
    "unlock-pdf": { title: "Unlock PDF – Remove a Password You Know", description: "Remove password protection from a PDF when you know the password and have permission to change it. It does not recover forgotten passwords." },
    "watermark": { title: "Add Watermark to PDF – Text Watermark on Pages", description: "Add a visible text watermark such as DRAFT or CONFIDENTIAL to PDF pages. Download the marked copy and check the text does not hide content." }
  };
  const title = overrides[slug]?.title ?? `${guide.name} Online`;
  const brandedTitle = `${title} | Pdora`;
  const description = fitDescription(overrides[slug]?.description ?? guide.purpose);
  const keywords = [
    guide.name,
    guide.keyword,
    `${guide.name.toLowerCase()} online`,
    "Pdora PDF tool"
  ];

  const languages = hreflangMap(`/${slug}`);

  return {
    title,
    description,
    keywords,
    alternates: { canonical: url, ...(languages ? { languages } : {}) },
    robots: { index: true, follow: true },
    openGraph: { type: "website", title: brandedTitle, description, url, siteName: "Pdora" },
    twitter: { card: "summary", title: brandedTitle, description }
  };
}
