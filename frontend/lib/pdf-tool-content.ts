// Tool-specific explanatory content for PDF pages that previously had only a title,
// a one-line description and the tool widget. Every statement here restates what the
// tool's own page copy and field labels already say; no capability is added. Where a
// tool runs (browser or server) is NOT written here: PdfToolContent derives it from
// lib/pdf-processing-modes so the copy cannot drift from the implementation.

export type PdfToolFaq = { q: string; a: string };
export type PdfToolRelated = { slug: string; label: string; why: string };

export type PdfToolContentEntry = {
  /** Root route of the tool, e.g. "pdf-to-csv" (the page lives at /pdf-to-csv). */
  slug: string;
  /** API endpoint passed to the tool widget; used only to look up the processing mode. */
  endpoint: string;
  name: string;
  /** Short answer to "what does it do and who is it for". */
  intro: string;
  steps: string[];
  input: string;
  output: string;
  useCases: string[];
  limits: string[];
  faqs: PdfToolFaq[];
  related: PdfToolRelated[];
};

export const pdfToolContent: Record<string, PdfToolContentEntry> = {
  "add-background": {
    slug: "add-background",
    endpoint: "/api/add-background",
    name: "Add PDF Background",
    intro:
      "Fills every page with a pale background colour and places your text, such as DRAFT, in grey behind the page content. It is meant for marking a working copy or a handout; it is not an image or template designer.",
    steps: [
      "Choose the PDF you want to mark.",
      "Type the background text (the default is DRAFT, up to 60 characters).",
      "Pick one of the preset colours. The default is light grey (#E5E7EB); the others are pale yellow (#FDE68A), blue (#DBEAFE) and red (#FEE2E2).",
      "Run the tool and download the new PDF.",
      "Open the result and check that the text is readable and the colour suits how you will print or view it.",
    ],
    input: "One PDF file. The background text accepts Latin letters, numbers and common symbols; Devanagari and other scripts are not supported yet.",
    output: "A new PDF with the colour and text applied to every page, drawn behind the existing content. Your original file is not changed.",
    useCases: [
      "Marking a report or contract as DRAFT before it is reviewed.",
      "Giving a handout a tinted background so it is easy to tell from the final version.",
      "Separating a working version from the final one when both are circulating.",
    ],
    limits: [
      "The same text and colour are applied to every page; you cannot choose pages or position the text.",
      "Only the four preset colours are available, and the text is centred on the page.",
      "It adds text and a colour fill only. For a more prominent mark use the Watermark tool; for logos or images you need a different editor.",
      "A tinted background uses more ink when printed.",
    ],
    faqs: [
      { q: "What is the difference between a background and a watermark?", a: "This tool tints the page and puts quiet text behind the content. The Watermark PDF tool is the better choice when you want a mark across the page." },
      { q: "Can I use Nepali or Hindi text as the background?", a: "Not yet. The tool currently accepts Latin letters, numbers and common symbols only." },
    ],
    related: [
      { slug: "watermark", label: "Watermark PDF", why: "for a stronger ownership or status mark" },
      { slug: "header-footer", label: "Add header or footer", why: "for a label at the top or bottom of each page" },
      { slug: "add-page-numbers", label: "Add page numbers", why: "to number the same pages" },
    ],
  },
  "add-bookmarks": {
    slug: "add-bookmarks",
    endpoint: "/api/add-bookmarks",
    name: "Add Bookmarks to PDF",
    intro:
      "Creates a clickable outline (the bookmark panel in most PDF readers) so people can jump to chapters or sections of a long document instead of scrolling.",
    steps: [
      "Choose the PDF that needs navigation.",
      "In the bookmarks box write one entry per line in page:title format, for example 1:Introduction, then 5:Chapter One, then 12:Conclusion.",
      "Run the tool and download the PDF.",
      "Open it in a PDF reader, show the bookmark panel and click each entry to confirm it lands on the intended page.",
    ],
    input: "One PDF and a list of page numbers with titles, one per line. Page numbers count physical pages from 1, not the numbers printed on the pages.",
    output: "A new PDF containing your bookmarks. Page content is unchanged.",
    useCases: [
      "Making a thesis, manual or report easier to navigate before sharing it.",
      "Preparing a long scanned document so reviewers can find each section.",
      "Adding an outline before using Split PDF by Bookmarks to cut a document into sections.",
    ],
    limits: [
      "Bookmarks point to the page number you give. If you add, remove or reorder pages afterwards, re-check them.",
      "The tool adds a simple list of bookmarks. It does not detect headings automatically.",
    ],
    faqs: [
      { q: "Which page number should I use if the document has a cover page?", a: "Use the position of the page in the file, counting the cover as page 1, regardless of the number printed on the page." },
      { q: "Can I see the bookmarks I already have in a PDF?", a: "Yes. Use Extract Bookmarks to export the existing outline." },
    ],
    related: [
      { slug: "extract-bookmarks", label: "Extract bookmarks", why: "to read the outline of an existing PDF" },
      { slug: "split-by-bookmarks", label: "Split PDF by bookmarks", why: "to turn each bookmarked section into its own file" },
      { slug: "reorder-pdf", label: "Reorder PDF pages", why: "to fix the page order before bookmarking" },
    ],
  },
  "bates-numbering": {
    slug: "bates-numbering",
    endpoint: "/api/bates-numbering",
    name: "Bates Numbering PDF",
    intro:
      "Stamps a sequential identifier in small type at the bottom right of every page, such as CASE-000001, CASE-000002 and so on. Bates numbers are used to reference pages in legal, audit and document-review work.",
    steps: [
      "Choose the PDF to number.",
      "Set an optional prefix (for example CASE-), the starting number and the number of digits (6 gives 000001).",
      "Run the tool and download the numbered PDF.",
      "Check the first, middle and last pages to confirm the sequence and that the stamp does not cover important content.",
    ],
    input: "One PDF, plus a prefix of up to 24 Latin characters, a starting number from 0 to 999999999 and a digit count from 1 to 9.",
    output: "A new PDF with a sequential identifier at the bottom right of every page.",
    useCases: [
      "Numbering a set of documents before sharing them with another party.",
      "Giving every page of a document bundle a unique reference.",
      "Continuing a sequence from an earlier batch by choosing a different starting number.",
    ],
    limits: [
      "Numbers are applied to every page in order and always at the bottom right; there is no per-page exclusion or position choice.",
      "To number several files in one continuous sequence, merge them first, or set each file's starting number yourself.",
      "The prefix accepts Latin letters, numbers and common symbols only.",
    ],
    faqs: [
      { q: "What is the difference between Bates numbers and page numbers?", a: "Page numbers say where you are inside one document. Bates numbers are unique identifiers, often with a prefix, that can run across many documents." },
      { q: "How do I continue numbering from a previous batch?", a: "Set the starting number to the next unused value and keep the same prefix and digit count." },
    ],
    related: [
      { slug: "add-page-numbers", label: "Add page numbers", why: "for simple 1, 2, 3 numbering with a choice of position" },
      { slug: "merge-pdf", label: "Merge PDF", why: "to combine files before numbering them as one set" },
      { slug: "header-footer", label: "Add header or footer", why: "for a case name or reference on every page" },
    ],
  },
  "extract-fonts": {
    slug: "extract-fonts",
    endpoint: "/api/extract-fonts",
    name: "Extract Fonts from PDF",
    intro:
      "Pulls out the font files embedded inside a PDF so you can see which typefaces were used. It only works for fonts that the PDF actually embeds and that can be extracted.",
    steps: [
      "Choose the PDF you want to inspect.",
      "Run the tool.",
      "If the document contains extractable embedded fonts, download the ZIP archive with the font files.",
      "If no fonts can be extracted you will see a message instead of an empty download.",
    ],
    input: "One PDF file.",
    output: "A ZIP archive of the embedded font files, when the document contains extractable ones.",
    useCases: [
      "Finding out which typeface a document was set in.",
      "Checking whether a PDF embeds its fonts before sending it to a printer.",
      "Troubleshooting text that displays with the wrong font on another computer.",
    ],
    limits: [
      "Many PDFs embed only a subset of a font, or none at all, so you may not get a complete, installable font.",
      "Fonts can be protected by licence. Use extracted fonts only as the licence allows.",
      "Scanned PDFs contain images, not fonts.",
    ],
    faqs: [
      { q: "Why did I get no fonts?", a: "The document may use standard fonts that are not embedded, may be a scan, or may use font data that cannot be extracted." },
      { q: "Can I install the extracted fonts?", a: "Subset fonts often lack characters and may not install or work correctly. Check the font licence before installing or sharing any font." },
    ],
    related: [
      { slug: "pdf-information", label: "PDF information", why: "for a general report on the document" },
      { slug: "extract-images", label: "Extract images from PDF", why: "to pull out embedded pictures instead" },
      { slug: "pdf-to-text", label: "PDF to text", why: "to extract the words rather than the fonts" },
    ],
  },
  "page-counter": {
    slug: "page-counter",
    endpoint: "/api/page-counter",
    name: "PDF Page Counter",
    intro:
      "Counts how many pages a PDF has and tells you its file size in a small text report. Useful before uploading to a form that limits pages or size.",
    steps: [
      "Choose the PDF.",
      "Run the tool.",
      "Download the .txt report and read the page count and file size.",
    ],
    input: "One PDF file.",
    output: "A short text file containing the page count and file size.",
    useCases: [
      "Checking a document against an application portal's page limit.",
      "Confirming a scan has the number of pages you expect.",
      "Checking whether a file needs compressing before you email it.",
    ],
    limits: [
      "It reports the number of pages in the file, not the page numbers printed on them.",
      "For page dimensions and document metadata use PDF Information.",
    ],
    faqs: [
      { q: "Why is the count different from the last printed page number?", a: "Covers, blank pages and front matter are counted as pages in the file even when they carry no printed number." },
      { q: "What if the file is too large for an upload form?", a: "Try Compress PDF, then count and check the size again." },
    ],
    related: [
      { slug: "pdf-information", label: "PDF information", why: "for page dimensions and document metadata" },
      { slug: "compress-pdf", label: "Compress PDF", why: "when the file size is the problem" },
      { slug: "delete-pages", label: "Delete PDF pages", why: "to cut the document down to a page limit" },
    ],
  },
  "pdf-information": {
    slug: "pdf-information",
    endpoint: "/api/pdf-info",
    name: "PDF Information",
    intro:
      "Produces a text report on a PDF: the file name and size, page count, title, author, subject, creator and producer, the number of bookmarks, and the size and rotation of each page.",
    steps: [
      "Choose the PDF.",
      "Run the tool.",
      "Download the text report and read the details.",
    ],
    input: "One PDF file that is not password-protected.",
    output: "A text report with file size, page count, document properties, bookmark count and a size for each page in points.",
    useCases: [
      "Seeing which author or title a PDF carries before sharing it.",
      "Checking page sizes (for example A4 versus Letter) before printing.",
      "Finding pages that are rotated or a different size from the rest.",
    ],
    limits: [
      "It reports what the file declares. It does not judge the content or quality of the pages.",
      "Password-protected PDFs are rejected; unlock them first if you know the password.",
      "To change the properties use Edit PDF Metadata; to clear them use Remove PDF Metadata.",
    ],
    faqs: [
      { q: "What if the report says Not set for the author?", a: "The file simply has no value stored for that property. Properties can be empty or edited by anyone." },
      { q: "Can this show who created the PDF?", a: "It shows the creator and producer properties if the file contains them. They describe the software used and can be changed or missing." },
    ],
    related: [
      { slug: "page-counter", label: "PDF page counter", why: "when you only need the page count" },
      { slug: "edit-pdf-metadata", label: "Edit PDF metadata", why: "to change the title, author or keywords" },
      { slug: "remove-pdf-metadata", label: "Remove PDF metadata", why: "to clear those properties" },
    ],
  },
  "pdf-to-bmp": {
    slug: "pdf-to-bmp",
    endpoint: "/api/pdf-to-bmp",
    name: "PDF to BMP",
    intro:
      "Turns each page of a PDF into a separate BMP image and bundles them in a ZIP archive. BMP is an uncompressed bitmap format used by some older software and hardware.",
    steps: [
      "Choose the PDF.",
      "Run the conversion.",
      "Download the ZIP file and open it to find one BMP per page.",
      "Check the images at the size you need.",
    ],
    input: "One PDF file.",
    output: "A ZIP archive containing one BMP image per page.",
    useCases: [
      "Feeding pages to legacy software that only reads BMP.",
      "Getting a lossless raster copy of a page for further editing.",
    ],
    limits: [
      "BMP files are not compressed and can be very large; conversion is limited to 200 pages per file.",
      "For sharing or the web, PDF to JPG or PDF to PNG gives much smaller files.",
      "The pages become images; the text is no longer selectable.",
    ],
    faqs: [
      { q: "Should I choose BMP, PNG or JPG?", a: "Choose BMP only when a specific program requires it. PNG keeps sharp text with smaller files, and JPG is the smallest for photographs." },
      { q: "Why is the ZIP so large?", a: "BMP stores pixels without compression, so each page is large." },
    ],
    related: [
      { slug: "pdf-to-png", label: "PDF to PNG", why: "lossless images with smaller files" },
      { slug: "pdf-to-jpg", label: "PDF to JPG", why: "the smallest option for sharing" },
      { slug: "pdf-to-tiff", label: "PDF to TIFF", why: "for archiving or print workflows" },
    ],
  },
  "pdf-to-csv": {
    slug: "pdf-to-csv",
    endpoint: "/api/pdf-to-csv",
    name: "PDF to CSV",
    intro:
      "Looks for tables in a PDF and writes every detected cell to a CSV file you can open in Excel, Google Sheets or import into other software. Each line holds one cell with its page, table, row and column number, so you may need to pivot it back into a grid. It works best on PDFs with selectable text and clearly structured tables.",
    steps: [
      "Choose a PDF that contains a table of selectable text.",
      "Run the conversion.",
      "Download the CSV and open it in a spreadsheet.",
      "Check column alignment, dates, decimals and totals against the PDF before relying on the data.",
    ],
    input: "One PDF with selectable text and clearly separated rows and columns.",
    output: "A CSV file with the columns page, table, row, column and value, one line per non-empty cell.",
    useCases: [
      "Moving a statement or report table into a spreadsheet for analysis.",
      "Preparing table data for import into another system.",
    ],
    limits: [
      "Scanned pages are images, so no table text can be detected. If no tables are found you get an error message instead of a file.",
      "Merged cells, multi-line cells and tables without clear gridlines may be split incorrectly.",
      "CSV holds plain values only; formatting and formulas are not kept.",
    ],
    faqs: [
      { q: "Should I use CSV or Excel output?", a: "CSV is plain and works everywhere. If you want an .xlsx workbook, use PDF to Excel." },
      { q: "My numbers look wrong in the spreadsheet. Why?", a: "Check the decimal and thousands separators and the date format used by your spreadsheet's locale, and compare against the PDF." },
    ],
    related: [
      { slug: "pdf-to-excel", label: "PDF to Excel", why: "for an .xlsx workbook instead of CSV" },
      { slug: "pdf-to-text", label: "PDF to text", why: "when the content is not in a table" },
      { slug: "pdf-to-json", label: "PDF to JSON", why: "for text blocks with positions" },
    ],
  },
  "pdf-to-json": {
    slug: "pdf-to-json",
    endpoint: "/api/pdf-to-json",
    name: "PDF to JSON",
    intro:
      "Exports the text of a PDF as structured JSON, including text blocks, page numbers, page dimensions and the position of each block. It is aimed at developers and data workflows rather than at readers.",
    steps: [
      "Choose a PDF with selectable text.",
      "Run the conversion.",
      "Download the JSON file.",
      "Open it in a code editor or JSON viewer and check the structure meets your needs before building on it.",
    ],
    input: "One PDF with selectable text.",
    output: "A JSON file with text blocks, page numbers, page sizes and text positions.",
    useCases: [
      "Feeding PDF text into a script, database or search index.",
      "Locating where on the page a piece of text appears.",
    ],
    limits: [
      "Scanned pages have no text layer, so they produce no text blocks.",
      "Reading order can differ from what you see, especially with columns and tables.",
    ],
    faqs: [
      { q: "Does it include images?", a: "No. The output covers text and page geometry." },
      { q: "Is there a simpler text output?", a: "Yes: PDF to Text for plain text and PDF to Markdown for text with page headings." },
    ],
    related: [
      { slug: "pdf-to-text", label: "PDF to text", why: "for plain text output" },
      { slug: "pdf-to-markdown", label: "PDF to Markdown", why: "for text with page headings" },
      { slug: "pdf-to-csv", label: "PDF to CSV", why: "for table data" },
    ],
  },
  "pdf-to-markdown": {
    slug: "pdf-to-markdown",
    endpoint: "/api/pdf-to-markdown",
    name: "PDF to Markdown",
    intro:
      "Extracts the selectable text of a PDF into a Markdown file, with a heading for each page. Handy for notes, documentation and moving content into a Markdown editor.",
    steps: [
      "Choose a PDF with selectable text.",
      "Run the conversion.",
      "Download the .md file and open it in a text or Markdown editor.",
      "Edit headings, lists and line breaks; the output is a starting point rather than a finished document.",
    ],
    input: "One PDF with selectable text.",
    output: "A Markdown file with the extracted text and a heading for each page.",
    useCases: [
      "Moving lecture notes or documentation into a Markdown-based notes app.",
      "Starting a clean edit of text that was locked inside a PDF.",
    ],
    limits: [
      "It does not rebuild tables, images or complex layouts.",
      "Scanned pages contain no selectable text.",
      "Hyphenation and line breaks from the PDF may need tidying.",
    ],
    faqs: [
      { q: "Will my headings become Markdown headings?", a: "Each page gets a heading. Headings inside the page text are not detected separately, so add the structure you need while editing." },
      { q: "What if I need an editable Word file?", a: "Use PDF to Word, which aims to keep the layout." },
    ],
    related: [
      { slug: "pdf-to-text", label: "PDF to text", why: "for plain text without Markdown" },
      { slug: "pdf-to-word", label: "PDF to Word", why: "for an editable document with layout" },
      { slug: "pdf-to-html", label: "PDF to HTML", why: "to publish text on a web page" },
    ],
  },
  "pdf-to-tiff": {
    slug: "pdf-to-tiff",
    endpoint: "/api/pdf-to-tiff",
    name: "PDF to TIFF",
    intro:
      "Converts every page of a PDF into a TIFF image and delivers them together in a ZIP archive. TIFF is common in archiving, scanning and print workflows.",
    steps: [
      "Choose the PDF.",
      "Run the conversion.",
      "Download the ZIP archive.",
      "Open the TIFF files and check size and quality for your workflow.",
    ],
    input: "One PDF file.",
    output: "A ZIP archive with one TIFF image per page.",
    useCases: [
      "Supplying page images to a system that requires TIFF.",
      "Keeping a raster copy of pages for archiving.",
    ],
    limits: [
      "TIFF files can be large, and conversion is limited to 200 pages per file.",
      "The pages become images; text is no longer selectable.",
      "The output is one TIFF per page, not a single multi-page TIFF.",
    ],
    faqs: [
      { q: "Is TIFF better than PNG?", a: "It depends on what receives the file. Use TIFF only when a system asks for it; PNG is smaller and works almost everywhere." },
      { q: "Can I get a single multi-page TIFF?", a: "No. Each page is delivered as its own file in the archive." },
    ],
    related: [
      { slug: "pdf-to-png", label: "PDF to PNG", why: "smaller lossless images" },
      { slug: "pdf-to-jpg", label: "PDF to JPG", why: "the smallest files for sharing" },
      { slug: "pdf-to-bmp", label: "PDF to BMP", why: "for software that requires BMP" },
    ],
  },
  "remove-annotations": {
    slug: "remove-annotations",
    endpoint: "/api/remove-annotations",
    name: "Remove PDF Annotations",
    intro:
      "Removes the annotation layer from every page of a PDF while keeping the page text and images. That includes comments, highlights and sticky notes, and also link areas and interactive form fields, because they are stored as annotations too.",
    steps: [
      "Choose the annotated PDF.",
      "Run the tool.",
      "Download the cleaned PDF.",
      "Open it and check that the annotations you expected to remove are gone and the page text and images are intact.",
    ],
    input: "One PDF file that is not password-protected.",
    output: "A new PDF without page annotations. Your original file stays as it is.",
    useCases: [
      "Removing reviewer comments before sending the final version.",
      "Producing a clean copy of a document that was marked up for study.",
    ],
    limits: [
      "It removes all annotations on all pages. You cannot choose to keep links or form fields.",
      "Interactive form fields are removed along with the form, so filled-in values that are not part of the page content may disappear. Use Flatten PDF first if you need them to stay visible.",
      "Anything drawn into the page content itself, such as a scanned handwritten note, stays because it is part of the page.",
      "The change cannot be undone in the new file, so keep the annotated original.",
    ],
    faqs: [
      { q: "Will this remove form fields?", a: "Yes. Form fields are annotations, and the form definition is dropped as well. To keep what a filled form looks like, run Flatten PDF first, then remove annotations." },
      { q: "Does it remove clickable links?", a: "Yes, because links are annotations too. To remove only links and keep comments, use Remove PDF Links." },
    ],
    related: [
      { slug: "flatten-pdf", label: "Flatten PDF", why: "to merge form fields into the page first" },
      { slug: "remove-pdf-links", label: "Remove PDF links", why: "to take out only the clickable links" },
      { slug: "remove-pdf-metadata", label: "Remove PDF metadata", why: "to clear author and title properties" },
    ],
  },
  "remove-attachments": {
    slug: "remove-attachments",
    endpoint: "/api/remove-attachments",
    name: "Remove PDF Attachments",
    intro:
      "Deletes files embedded inside a PDF, such as attached spreadsheets or images, while keeping the pages themselves. It can also shrink a file that carries large embedded extras.",
    steps: [
      "Choose the PDF.",
      "Run the tool.",
      "Download the new PDF. If the file had no attachments you will see a message saying none were found.",
      "Open it and confirm the pages look the same and the attachments panel is empty.",
    ],
    input: "One PDF file that is not password-protected.",
    output: "A new PDF without embedded file attachments.",
    useCases: [
      "Sending a document without the source files that were attached to it.",
      "Reducing the size of a PDF that carries large embedded files.",
    ],
    limits: [
      "Attached files are removed from the new copy only; keep the original if you need them.",
      "Images and text that are part of the pages are not attachments and are not removed.",
    ],
    faqs: [
      { q: "How do I know if a PDF has attachments?", a: "Most PDF readers show a paperclip or attachments panel." },
      { q: "Is this the same as compressing?", a: "No. Removing attachments can reduce size when they are large, but Compress PDF is the tool for optimising the pages themselves." },
    ],
    related: [
      { slug: "remove-annotations", label: "Remove annotations", why: "to clear comments and highlights too" },
      { slug: "compress-pdf", label: "Compress PDF", why: "to reduce file size further" },
      { slug: "remove-pdf-metadata", label: "Remove PDF metadata", why: "to clear document properties" },
    ],
  },
  "remove-pdf-links": {
    slug: "remove-pdf-links",
    endpoint: "/api/remove-links",
    name: "Remove PDF Links",
    intro:
      "Removes clickable link areas from PDF pages while leaving the visible text and images unchanged. Useful when a document should not send readers elsewhere.",
    steps: [
      "Choose the PDF.",
      "Run the tool.",
      "Download the new PDF. If the file had no links you will see a message saying none were found.",
      "Click a few previously linked words to confirm they no longer open anything.",
    ],
    input: "One PDF file that is not password-protected.",
    output: "A new PDF whose pages no longer contain clickable links.",
    useCases: [
      "Making a printable or archival copy that does not link out.",
      "Sharing a document where external links are not wanted.",
    ],
    limits: [
      "Link text stays visible and keeps its look; only the clickable behaviour is removed.",
      "All link areas are removed, including links that jump to another page inside the document, such as a table of contents.",
      "Comments and form fields are not touched; the bookmark outline is not a link area and stays.",
    ],
    faqs: [
      { q: "Will the underlined or blue text turn back to normal?", a: "No. The page appearance does not change; only the clickable behaviour is removed." },
      { q: "Does this remove bookmarks?", a: "No. Bookmarks are a separate outline. Use Extract Bookmarks to view them." },
    ],
    related: [
      { slug: "remove-annotations", label: "Remove annotations", why: "to clear comments and form fields as well" },
      { slug: "flatten-pdf", label: "Flatten PDF", why: "to merge form fields into the page" },
      { slug: "pdf-information", label: "PDF information", why: "to inspect the file first" },
    ],
  },
  "remove-pdf-metadata": {
    slug: "remove-pdf-metadata",
    endpoint: "/api/remove-metadata",
    name: "Remove PDF Metadata",
    intro:
      "Clears document properties such as title, author, subject, creator and keywords from a PDF. Many files carry these fields without the author noticing.",
    steps: [
      "Choose the PDF.",
      "Run the tool.",
      "Download the new PDF.",
      "Check the result in PDF Information to confirm the properties are empty.",
    ],
    input: "One PDF file.",
    output: "A new PDF with the document properties cleared.",
    useCases: [
      "Removing a personal name or software name before publishing a document.",
      "Cleaning properties on files that will be shared outside your organisation.",
    ],
    limits: [
      "Only document properties are cleared. Names, text and images inside the pages are not changed.",
      "It is not a full anonymisation tool; review the document content itself before sharing sensitive files.",
    ],
    faqs: [
      { q: "Can I just change the author instead of removing it?", a: "Yes. Use Edit PDF Metadata to set new values." },
      { q: "How can I check what the file contained before?", a: "Run PDF Information on the original to see the properties before you clear them." },
    ],
    related: [
      { slug: "edit-pdf-metadata", label: "Edit PDF metadata", why: "to set new title or author values" },
      { slug: "pdf-information", label: "PDF information", why: "to check properties before and after" },
      { slug: "remove-annotations", label: "Remove annotations", why: "to clean comments from the pages" },
    ],
  },
  "split-by-bookmarks": {
    slug: "split-by-bookmarks",
    endpoint: "/api/split-by-bookmarks",
    name: "Split PDF by Bookmarks",
    intro:
      "Cuts a PDF into separate files using the bookmarks it already contains, so each chapter or section becomes its own PDF. The sections are delivered in a ZIP archive.",
    steps: [
      "Choose a PDF that has a bookmark outline.",
      "Run the tool.",
      "Download the ZIP archive and open it to find one PDF per bookmarked section.",
      "Check that each file starts and ends on the intended pages.",
    ],
    input: "One PDF that already contains bookmarks.",
    output: "A ZIP archive with one PDF per bookmarked section.",
    useCases: [
      "Separating the chapters of a book or report into individual files.",
      "Splitting a combined document whose parts are already bookmarked.",
    ],
    limits: [
      "If the PDF has no bookmarks the tool cannot split it. Add them first, or use Split PDF with page ranges.",
      "Sections follow the bookmark destinations, so bookmarks that point to the wrong pages produce the wrong split.",
    ],
    faqs: [
      { q: "My PDF has no bookmarks. What can I do?", a: "Create them with Add Bookmarks, or use Split PDF and enter page ranges directly." },
      { q: "Does it split by sub-bookmarks too?", a: "It uses the bookmark destinations in the file. Open the result and check the sections before sharing." },
    ],
    related: [
      { slug: "add-bookmarks", label: "Add bookmarks", why: "to create an outline first" },
      { slug: "extract-bookmarks", label: "Extract bookmarks", why: "to see the existing outline" },
      { slug: "split-pdf", label: "Split PDF", why: "to split by page ranges instead" },
    ],
  },
  "protect-pdf": {
    slug: "protect-pdf",
    endpoint: "/api/protect",
    name: "Protect PDF",
    intro:
      "Encrypts a PDF with a password so that only people who know the password can open it. Use it before sending a document through email or a shared drive.",
    steps: [
      "Choose the PDF you want to protect.",
      "Type a password of at least 6 characters.",
      "Run the tool and download the protected PDF.",
      "Open the new file in a PDF reader and confirm it asks for the password before showing any page.",
    ],
    input: "One PDF and a password of at least 6 characters.",
    output: "A new, password-protected PDF. Your original file stays unprotected, so store or delete it deliberately.",
    useCases: [
      "Sending a financial statement, contract or ID copy by email.",
      "Adding a password before storing a document in a shared folder.",
    ],
    limits: [
      "If the password is lost it cannot be recovered by Pdora. Keep it in a password manager.",
      "Share the password through a different channel from the file, for example a phone call rather than the same email.",
      "A longer password made of several unrelated words is harder to guess than a short one.",
    ],
    faqs: [
      { q: "Can I remove the password later?", a: "Yes, if you know it. Use Unlock PDF with the same password." },
      { q: "Does protecting a PDF hide its metadata or file name?", a: "No. The file name and, depending on the reader, some properties may remain visible. Use Remove PDF Metadata first if the properties are sensitive." },
    ],
    related: [
      { slug: "unlock-pdf", label: "Unlock PDF", why: "to remove a password you know" },
      { slug: "remove-pdf-metadata", label: "Remove PDF metadata", why: "to clear author and title before protecting" },
      { slug: "watermark", label: "Watermark PDF", why: "to mark a confidential copy" },
    ],
  },
  "unlock-pdf": {
    slug: "unlock-pdf",
    endpoint: "/api/unlock",
    name: "Unlock PDF",
    intro:
      "Removes password protection from a PDF when you already know the correct password, so the file opens without a prompt and can be edited with other tools.",
    steps: [
      "Choose the protected PDF.",
      "Enter the existing password of the file.",
      "Run the tool and download the unlocked copy.",
      "Open it to confirm it no longer asks for a password.",
    ],
    input: "One password-protected PDF and its existing password.",
    output: "A new PDF without password protection.",
    useCases: [
      "Preparing a protected document for merging, splitting or compressing.",
      "Removing a password you set yourself that is no longer needed.",
    ],
    limits: [
      "You need the correct password. The tool does not find, guess or bypass passwords.",
      "Only unlock files you own or have permission to change.",
    ],
    faqs: [
      { q: "I forgot the password. Can you recover it?", a: "No. Pdora cannot recover or bypass a password. Try to find it from the person or system that created the file." },
      { q: "Why do other tools say my PDF is encrypted?", a: "Many page-editing tools cannot read protected files. Unlock the PDF first, then use the other tool." },
    ],
    related: [
      { slug: "protect-pdf", label: "Protect PDF", why: "to add a password again after editing" },
      { slug: "merge-pdf", label: "Merge PDF", why: "to combine the unlocked file with others" },
      { slug: "compress-pdf", label: "Compress PDF", why: "to make the unlocked file smaller" },
    ],
  },
  "sign-pdf": {
    slug: "sign-pdf",
    endpoint: "/api/sign",
    name: "Sign PDF",
    intro:
      "Places your typed name as a visible signature on the last page of a PDF. It is a simple visual mark, not a certificate-based digital signature.",
    steps: [
      "Choose the PDF to sign.",
      "Type the name to show as the signature, using basic English letters, numbers and common symbols.",
      "Run the tool and download the signed copy.",
      "Open the last page and check the signature is where you expect and readable.",
    ],
    input: "One PDF and the name to display as the signature. Nepali and other non-Latin characters are not supported in this tool.",
    output: "A new PDF with the typed signature added to the final page.",
    useCases: [
      "Signing a form or letter that the recipient accepts with a typed signature.",
      "Adding a quick sign-off to the last page of an internal document.",
    ],
    limits: [
      "It is not a certified or legally verified digital signature. Check what the recipient requires.",
      "The signature goes on the final page only. For other pages or a drawn signature you need a different editor.",
    ],
    faqs: [
      { q: "Is this a legally valid electronic signature?", a: "This tool only adds visible text. Whether that is accepted depends on the organisation and the type of document, so check their rules." },
      { q: "Can I sign a page other than the last one?", a: "Not with this tool. Extract or reorder pages first if the signature must appear on a particular page." },
    ],
    related: [
      { slug: "reorder-pdf", label: "Reorder PDF pages", why: "to move the page to be signed to the end" },
      { slug: "extract-pages", label: "Extract PDF pages", why: "to sign only part of a document" },
      { slug: "flatten-pdf", label: "Flatten PDF", why: "to fix form fields before signing" },
    ],
  },
  "reorder-pdf": {
    slug: "reorder-pdf",
    endpoint: "/api/reorder",
    name: "Reorder PDF Pages",
    intro:
      "Rearranges the pages of a PDF into the order you type, for example 3,1,2. Useful when scans were captured out of sequence or an appendix needs to move.",
    steps: [
      "Choose the PDF.",
      "Type the new page order as page numbers separated by commas, for example 3,1,2. Include every page exactly once.",
      "Run the tool and download the reordered PDF.",
      "Scroll through the result and confirm every page is in the position you intended.",
    ],
    input: "One PDF and a list that contains each page number exactly once, in the order you want.",
    output: "A new PDF with the pages in your chosen order.",
    useCases: [
      "Fixing scanned pages that were fed in the wrong order.",
      "Moving a cover page or appendix to a different position.",
    ],
    limits: [
      "The list must contain every page exactly once. A missing, repeated or out-of-range number is rejected with an error.",
      "Page numbers are physical positions in the file, not the numbers printed on the pages.",
      "To drop pages or keep only some of them, use Delete PDF Pages or Extract PDF Pages instead.",
    ],
    faqs: [
      { q: "Can I reverse all pages?", a: "Yes. Enter the page numbers from last to first, for example 5,4,3,2,1 for a five-page file." },
      { q: "Can I leave pages out or repeat one?", a: "No. Reordering needs each page exactly once. Use Delete PDF Pages to remove pages, or Extract PDF Pages to build a file from selected pages." },
    ],
    related: [
      { slug: "delete-pages", label: "Delete PDF pages", why: "to remove pages instead of moving them" },
      { slug: "extract-pages", label: "Extract PDF pages", why: "to save only the pages you need" },
      { slug: "rotate-selected-pages", label: "Rotate selected pages", why: "to fix the orientation of individual pages" },
    ],
  },
  "pdf-to-text": {
    slug: "pdf-to-text",
    endpoint: "/api/pdf-to-text",
    name: "PDF to Text",
    intro:
      "Extracts the selectable text from each page of a PDF into a plain TXT file. Use it to quote, search, copy or reuse the wording of a document.",
    steps: [
      "Choose a PDF whose text you can select in a PDF reader.",
      "Run the extraction.",
      "Download the TXT file and open it in a text editor.",
      "Check line breaks and special characters, and tidy them where needed.",
    ],
    input: "One PDF with selectable text.",
    output: "A plain text file with the extracted text.",
    useCases: [
      "Copying passages from a report into notes or a document.",
      "Searching a document's wording with a text editor or other tools.",
    ],
    limits: [
      "Scanned pages are images and require OCR before text can be extracted.",
      "Tables, columns and layout are not preserved; use PDF to Excel or PDF to CSV for tables.",
      "Reading order can differ from what you see on multi-column pages.",
    ],
    faqs: [
      { q: "Why is my output empty?", a: "The PDF is probably a scan or an image-only file. These have no text layer to extract." },
      { q: "Which output keeps structure?", a: "PDF to Markdown adds page headings, and PDF to JSON keeps text positions. PDF to Word aims to keep the layout." },
    ],
    related: [
      { slug: "pdf-to-markdown", label: "PDF to Markdown", why: "for text with page headings" },
      { slug: "pdf-to-word", label: "PDF to Word", why: "for an editable document with layout" },
      { slug: "pdf-to-csv", label: "PDF to CSV", why: "when the content is a table" },
    ],
  },
};

export const pdfToolContentSlugs = Object.keys(pdfToolContent);
