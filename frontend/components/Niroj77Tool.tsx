"use client";

import { usePathname } from "next/navigation";
import BrandMark from "./BrandMark";
import AdsterraSkyscraper from "../app/components/AdsterraSkyscraper";
import ToolViewAnalytics from "./ToolViewAnalytics";
import { trackConsentAwareEvent } from "../lib/analytics-client";
import ToolSEOContent from "./ToolSEOContent";
import { getPdfToolCopy } from "../lib/i18n/pdf-tool-ui";
import { nepaliToolNames } from "../lib/i18n/pdf-tool-names-ne";
import { nepaliToolGuides } from "../lib/i18n/tool-guides-ne";
import { getNepaliPdfFieldText } from "../lib/i18n/pdf-tool-fields-ne";
import { hindiToolNames } from "../lib/i18n/pdf-tool-names-hi";
import { hindiToolGuides } from "../lib/i18n/tool-guides-hi";
import { getHindiPdfFieldText } from "../lib/i18n/pdf-tool-fields-hi";
import { getPdfBrowserCopy } from "../lib/i18n/pdf-browser-messages";
import { buildBrowserCommand, processingModeFor } from "../lib/pdf-processing-modes";
import { BROWSER_PDF_LIMITS, SERVER_RETRY_ELIGIBLE, type PdfErrorCode } from "../lib/pdf-browser-limits";
import { convertImageToPng, runPdfWorker, WorkerJobError } from "../lib/pdf-worker-client";
import type { PdfProgress } from "../app/tools/pdfWorkerImpl";

import { ChangeEvent, DragEvent, useEffect, useRef, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://pdfora-493r.onrender.com";

type Props = {
  endpoint: string;
  title: string;
  description: string;
  multiple?: boolean;
  accept?: string;
  downloadName: string;
  fieldName?: string;
  formField?: string;
  formPlaceholder?: string;
  queryField?: string;
  queryDefault?: string;
  extraFields?: { name: string; label: string; placeholder?: string; defaultValue?: string; multiline?: boolean }[];
  showSeoContent?: boolean;
};

export default function NirojToolsTool({
  endpoint,
  title,
  description,
  multiple = false,
  accept = "application/pdf,.pdf",
  downloadName,
  fieldName = "file",
  formField,
  formPlaceholder,
  queryField,
  queryDefault = "",
  extraFields = [],
  showSeoContent = true,
}: Props) {
  const pathname = usePathname();
  const currentSlug = pathname.split("/").filter(Boolean).pop() ?? "";
  const ui = getPdfToolCopy(pathname);
  const localeSegment = pathname.split("/").filter(Boolean)[0] ?? "en";
  const locale = ["ne", "hi", "es", "fr", "de", "ar", "zh", "ja", "ko"].includes(localeSegment) ? localeSegment : "en";
  const imageUpload = accept.includes("image/");
  const chooseDropLabel = imageUpload ? (locale === "ne" ? "तस्बिर फाइल छान्नुहोस् वा यहाँ छोड्नुहोस्" : locale === "hi" ? "चित्र फ़ाइलें चुनें या यहाँ छोड़ें" : "Choose or drop image files") : (multiple ? ui.chooseDropMultiple : ui.chooseDropSingle);
  const uploadLimitLabel = endpoint === "/api/images-to-pdf" ? (locale === "ne" ? "सबै तस्बिरको जम्मा आकार अधिकतम ५० MB" : locale === "hi" ? "सभी चित्रों का कुल आकार अधिकतम 50 MB" : "Combined image upload limit: 50 MB total") : imageUpload ? (locale === "ne" ? "प्रत्येक तस्बिर अधिकतम ५० MB" : locale === "hi" ? "हर चित्र अधिकतम 50 MB" : "Image files up to 50 MB each") : ui.pdfFilesLimit;
  const homeHref = locale === "en" ? "/" : `/${locale}`;
  const displayTitle = locale === "ne" ? nepaliToolNames[currentSlug] || title : locale === "hi" ? hindiToolNames[currentSlug] || title : title;
  const displayDescription = locale === "ne" ? nepaliToolGuides[currentSlug]?.purpose || description : locale === "hi" ? hindiToolGuides[currentSlug]?.purpose || description : description;
  const localizedFormPlaceholder = locale === "ne" ? getNepaliPdfFieldText(formPlaceholder) : locale === "hi" ? getHindiPdfFieldText(formPlaceholder) : formPlaceholder;
  const localizedExtraFields = locale === "ne" ? extraFields.map((field) => ({ ...field, label: getNepaliPdfFieldText(field.label) || field.label, placeholder: getNepaliPdfFieldText(field.placeholder), defaultValue: getNepaliPdfFieldText(field.defaultValue) || field.defaultValue })) : locale === "hi" ? extraFields.map((field) => ({ ...field, label: getHindiPdfFieldText(field.label) || field.label, placeholder: getHindiPdfFieldText(field.placeholder), defaultValue: getHindiPdfFieldText(field.defaultValue) || field.defaultValue })) : extraFields;
  const [files, setFiles] = useState<File[]>([]);
  const [value, setValue] = useState(queryDefault);
  const [extraValues, setExtraValues] = useState<Record<string, string>>(() => Object.fromEntries(extraFields.map((field) => [field.name, locale === "ne" ? getNepaliPdfFieldText(field.defaultValue) || field.defaultValue || "" : locale === "hi" ? getHindiPdfFieldText(field.defaultValue) || field.defaultValue || "" : field.defaultValue || ""])));
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [localDownloads, setLocalDownloads] = useState<{ url: string; name: string }[]>([]);
  const [dragActive, setDragActive] = useState(false);
  useEffect(() => () => { localDownloads.forEach((item) => URL.revokeObjectURL(item.url)); }, [localDownloads]);
  // Where this tool processes files comes from one registry (lib/pdf-processing-modes),
  // so notices and behaviour cannot drift apart.
  const browserOnly = processingModeFor(endpoint) === "browser";
  const browserCopy = getPdfBrowserCopy(locale);
  const latinOnlyFields = new Set(["/api/watermark", "/api/sign", "/api/header-footer"].includes(endpoint) ? ["__main", "footer"] : endpoint === "/api/add-background" ? ["text"] : endpoint === "/api/bates-numbering" ? ["prefix"] : []);
  const [progress, setProgress] = useState<PdfProgress | null>(null);
  const [status, setStatus] = useState<"" | "success" | "error">("");
  const [serverOffer, setServerOffer] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);
  const combinedBytes = files.reduce((total, file) => total + file.size, 0);
  const showLargeFileWarning = browserOnly && combinedBytes > BROWSER_PDF_LIMITS.warnTotalBytes;

  const inputRef = useRef<HTMLInputElement>(null);

  function showError(text: string) {
    setStatus("error");
    setMessage(text);
  }

  function applyFiles(selectedFiles: File[]) {
    const selected = multiple ? selectedFiles : selectedFiles.slice(0, 1);
    setServerOffer(false);
    setStatus("");
    const combinedSize = selected.reduce((total, file) => total + file.size, 0);
    if ((endpoint === "/api/images-to-pdf" || browserOnly) && combinedSize > BROWSER_PDF_LIMITS.maxTotalBytes) {
      setFiles([]);
      showError(endpoint === "/api/images-to-pdf"
        ? (locale === "ne" ? "सबै छानिएका तस्बिरको जम्मा आकार ५० MB भन्दा बढी हुनु हुँदैन।" : locale === "hi" ? "चुने गए सभी चित्रों का कुल आकार 50 MB से अधिक नहीं होना चाहिए।" : "The combined size of all selected images must not exceed 50 MB.")
        : (locale === "ne" ? "ब्राउजर प्रोसेसिङका लागि जम्मा फाइल आकार ५० MB भित्र राख्नुहोस्।" : locale === "hi" ? "ब्राउज़र प्रोसेसिंग के लिए कुल फ़ाइल आकार 50 MB के भीतर रखें।" : "Keep the combined file size under 50 MB for browser processing."));
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (multiple && selected.length > BROWSER_PDF_LIMITS.maxFiles) {
      setFiles([]);
      showError(browserCopy.errors.TOO_MANY_FILES);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    const invalidImage = imageUpload && selected.find((file) =>
      file.type
        ? !["image/jpeg", "image/png", "image/webp"].includes(file.type)
        : !/\.(jpe?g|png|webp)$/i.test(file.name)
    );
    if (invalidImage) {
      setFiles([]);
      showError(locale === "ne" ? "JPG, JPEG, PNG वा WebP तस्बिर मात्र छान्नुहोस्।" : locale === "hi" ? "केवल JPG, JPEG, PNG या WebP चित्र फ़ाइलें चुनें।" : "Choose JPG, JPEG, PNG or WebP image files only.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    const oversized = selected.find((file) => file.size > 50 * 1024 * 1024);
    if (oversized) {
      setFiles([]);
      showError(ui.maxSizeError.replace("{name}", oversized.name));
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    setFiles(selected);
    setMessage("");
  }

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    applyFiles(Array.from(event.target.files || []));
    event.target.value = "";
  }

  function handleDrop(event: DragEvent<HTMLButtonElement>) {
    event.preventDefault();
    setDragActive(false);
    if (loading) return;
    applyFiles(Array.from(event.dataTransfer.files || []));
  }

  function removeFile(index: number) {
    setFiles((current) =>
      current.filter((_, fileIndex) => fileIndex !== index)
    );
    setServerOffer(false);
    setStatus("");
    setMessage("");
  }

  function chooseFiles() {
    inputRef.current?.click();
  }

  function triggerDownload(blob: Blob, name: string) {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
  }

  function cancelProcessing() {
    abortRef.current?.abort();
  }

  function localizedJobError(error: unknown): string {
    const code = error instanceof WorkerJobError ? error.code : "UNKNOWN";
    const base = browserCopy.errors[code] ?? browserCopy.errors.UNKNOWN;
    const detail = error instanceof Error ? error.message : "";
    // Input errors carry the specific problem (e.g. which page is out of range).
    if ((code === "INPUT" || code === "INVALID_IMAGE") && detail && detail !== base) {
      return locale === "en" ? detail : `${base} (${browserCopy.detailPrefix}: ${detail})`;
    }
    return base;
  }

  async function runBrowserJob() {
    const built = buildBrowserCommand(endpoint, value, extraValues);
    if (!built) return;
    if (!built.ok) {
      showError(locale === "en" ? built.message : `${browserCopy.errors[built.code]}${built.code === "INPUT" ? ` (${browserCopy.detailPrefix}: ${built.message})` : ""}`);
      return;
    }
    trackConsentAwareEvent("tool_start", { tool_slug: currentSlug, tool_category: "pdf", processing_mode: "browser" });
    const controller = new AbortController();
    abortRef.current = controller;
    setLocalDownloads([]);
    setServerOffer(false);
    setLoading(true);
    setStatus("");
    setMessage("");
    setProgress({ stage: "read", done: 0, total: files.length });
    try {
      // WebP is decoded to PNG on this device (canvas) before the worker embeds it.
      const inputFiles = endpoint === "/api/images-to-pdf"
        ? await Promise.all(files.map((file) => (file.type === "image/webp" || /\.webp$/i.test(file.name) ? convertImageToPng(file) : Promise.resolve(file))))
        : files;
      if (controller.signal.aborted) throw new WorkerJobError("CANCELLED", "Processing was cancelled.");
      const result = await runPdfWorker(built.cmd, inputFiles, { onProgress: setProgress, signal: controller.signal });
      const outputs = result.blobs?.length ? result.blobs : [{ blob: result.blob, filename: downloadName }];
      if (outputs.length > 1) {
        setLocalDownloads(outputs.map((item) => ({ url: window.URL.createObjectURL(item.blob), name: item.filename })));
        setMessage(locale === "ne" ? "PDF भागहरू ब्राउजरमै तयार भए। तलबाट प्रत्येक फाइल डाउनलोड गर्नुहोस्।" : locale === "hi" ? "PDF के भाग ब्राउज़र में ही तैयार हो गए। नीचे से हर फ़ाइल डाउनलोड करें।" : "PDF parts were created locally. Download each part below.");
      } else {
        triggerDownload(outputs[0].blob, outputs[0].filename || downloadName);
        const done = locale === "ne" ? "फाइल ब्राउजरमै प्रोसेस भयो; सर्भरमा पठाइएको छैन।" : locale === "hi" ? "फ़ाइल ब्राउज़र में ही प्रोसेस हुई; सर्वर पर नहीं भेजी गई।" : "Processed locally; your file was not uploaded.";
        setMessage(result.warnings?.length ? `${done} ${browserCopy.warningsPrefix}: ${result.warnings.join(" ")}` : done);
      }
      setStatus("success");
      trackConsentAwareEvent("tool_complete", { tool_slug: currentSlug, tool_category: "pdf", processing_mode: "browser" });
      setFiles([]);
      if (inputRef.current) inputRef.current.value = "";
    } catch (error) {
      const code = error instanceof WorkerJobError ? error.code : "UNKNOWN";
      if (code !== "CANCELLED") trackConsentAwareEvent("tool_error", { tool_slug: currentSlug, tool_category: "pdf", processing_mode: "browser" });
      showError(code === "CANCELLED" ? browserCopy.cancelled : localizedJobError(error));
      // Never upload automatically: only *offer* the server when it could plausibly help.
      setServerOffer(code !== "CANCELLED" && (SERVER_RETRY_ELIGIBLE.has(code as PdfErrorCode) || code === "WORKER_CRASH"));
    } finally {
      abortRef.current = null;
      setProgress(null);
      setLoading(false);
    }
  }

  async function runServerJob() {
    trackConsentAwareEvent("tool_start", { tool_slug: currentSlug, tool_category: "pdf", processing_mode: "server" });
    const controller = new AbortController();
    abortRef.current = controller;
    setLocalDownloads([]);
    setServerOffer(false);
    setLoading(true);
    setStatus("");
    setMessage("");
    try {
      const formData = new FormData();
      if (multiple) {
        for (const file of files) formData.append(fieldName === "file" ? "files" : fieldName, file);
      } else {
        formData.append(fieldName, files[0]);
      }
      if (formField) formData.append(formField, value);
      for (const field of extraFields) formData.append(field.name, extraValues[field.name] || "");

      const url = new URL(`${API_URL}${endpoint}`);
      if (queryField) url.searchParams.set(queryField, value);

      const response = await fetch(url.toString(), {
        method: "POST",
        body: formData,
        // Avoid an indefinitely hanging request while allowing Render to wake from idle.
        signal: AbortSignal.any ? AbortSignal.any([controller.signal, AbortSignal.timeout(180_000)]) : AbortSignal.timeout(180_000),
      });

      if (!response.ok) {
        const text = await response.text();
        let errorMessage = ui.processingFailed;
        try {
          const data = JSON.parse(text);
          if (data?.detail) errorMessage = data.detail;
        } catch {
          if (text) errorMessage = text;
        }
        throw new Error(errorMessage);
      }

      triggerDownload(await response.blob(), downloadName);
      setFiles([]);
      if (inputRef.current) inputRef.current.value = "";
      setStatus("success");
      setMessage(ui.completed);
      trackConsentAwareEvent("tool_complete", { tool_slug: currentSlug, tool_category: "pdf", processing_mode: "server" });
    } catch (error) {
      const cancelled = controller.signal.aborted;
      if (!cancelled) trackConsentAwareEvent("tool_error", { tool_slug: currentSlug, tool_category: "pdf", processing_mode: "server" });
      console.error(error);
      const timedOut = error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError");
      showError(
        cancelled
          ? (locale === "ne" ? "प्रोसेसिङ रद्द गरियो।" : locale === "hi" ? "प्रोसेसिंग रद्द कर दी गई।" : "Processing was cancelled.")
          : timedOut
            ? ui.serverTimeout
            : locale === "ne" || locale === "hi"
              ? ui.processingFailed
              : error instanceof Error
                ? error.message
                : ui.couldNotProcess
      );
    } finally {
      abortRef.current = null;
      setLoading(false);
    }
  }

  async function processPDF() {
    if (files.length === 0) {
      showError(ui.selectFile);
      return;
    }
    if ((formField || queryField) && !value.trim() && endpoint !== "/api/header-footer") {
      showError(ui.requiredInfo);
      return;
    }
    if (browserOnly) await runBrowserJob();
    else await runServerJob();
  }

  const success = status === "success";
  const progressLabel = progress
    ? progress.stage === "read"
      ? browserCopy.reading
      : progress.stage === "save"
        ? browserCopy.saving
        : browserCopy.processingPages(progress.done, progress.total)
    : "";

  return (
    <div className="pdfora-workspace min-h-screen text-slate-950">
      <ToolViewAnalytics toolSlug={currentSlug} toolCategory="PDF" />
      {/* Header */}
      <header className="pdfora-workspace-header sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 shadow-[0_8px_30px_rgba(15,23,42,.04)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a
            href={homeHref}
            className="flex min-h-11 items-center gap-2"
          >
            <BrandMark size={38} />
            <span className="text-xl font-black tracking-tight">
              <span className="text-slate-950">PDF</span><span className="text-teal-700">ora</span>
            </span>
          </a>

          <a
            href="/"
            className="flex min-h-11 items-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold transition hover:bg-slate-50"
          >
            <span className="hidden sm:inline">
              ← {ui.allTools}
            </span>

            <span className="sm:hidden">
              ← {ui.back}
            </span>
          </a>
        </div>
      </header>

      {/* Main */}
      <section className="pdfora-workspace-content mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-14">
        {/* Heading */}
        <div className="pdfora-workspace-hero text-center">
          <p className="text-xs font-black uppercase tracking-widest text-teal-700">
            {ui.toolLabel}
          </p>

          <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            {displayTitle}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">
            {displayDescription}
          </p>
        </div>

        {/* Tool Card */}
        <div className="pdfora-tool-card mt-8 rounded-[2rem] border border-white/80 bg-white/90 p-4 shadow-[0_24px_80px_rgba(15,23,42,.09)] ring-1 ring-slate-900/[0.03] backdrop-blur sm:mt-10 sm:p-8">
          {/* Upload Area */}
          <button
            type="button"
            onClick={chooseFiles}
            onDragOver={(event) => { event.preventDefault(); if (!loading) setDragActive(true); }}
            onDragLeave={(event) => { event.preventDefault(); setDragActive(false); }}
            onDrop={handleDrop}
            aria-label={ui.chooseFilesAria}
            className={`pdfora-dropzone flex min-h-56 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 text-center transition active:scale-[0.99] sm:min-h-64 ${dragActive ? "border-teal-500 bg-teal-50" : "border-slate-300 bg-slate-50/80 hover:border-teal-400 hover:bg-teal-50"}`}
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-50 to-cyan-100 text-3xl ring-1 ring-teal-900/5">
              {imageUpload ? "🖼️" : "📄"}
            </div>

            <h2 className="mt-4 text-base font-black sm:text-lg">
              {files.length > 0
                ? `${files.length} ${ui.filesSelected}`
                : chooseDropLabel}
            </h2>

            <p className="mt-2 text-xs text-slate-500 sm:text-sm">
              {uploadLimitLabel}
            </p>

            <span className="mt-5 inline-flex min-h-12 items-center rounded-xl bg-gradient-to-r from-teal-600 to-cyan-700 px-5 text-sm font-bold text-white shadow-md shadow-teal-900/15">
              {ui.chooseFile}
            </span>
          </button>

          <input
            ref={inputRef}
            id="pdfora-file"
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleFiles}
            aria-label={locale === "ne" ? (imageUpload ? "तस्बिर फाइल छान्नुहोस्" : "PDF फाइल छान्नुहोस्") : locale === "hi" ? (imageUpload ? "चित्र फ़ाइलें चुनें" : "PDF फ़ाइलें चुनें") : (imageUpload ? "Choose image files" : "Choose PDF files")}
            className="hidden"
          />

          {/* Selected files */}
          {files.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <div className="border-b border-slate-200 px-4 py-3">
                <p className="text-sm font-black">
                  {ui.selectedFiles}
                </p>
              </div>

              <div className="max-h-64 overflow-y-auto p-2">
                {files.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center gap-3 rounded-xl px-2 py-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-lg shadow-sm">
                      {imageUpload ? "🖼️" : "📄"}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {file.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFile(index)}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold text-slate-500 hover:bg-white hover:text-red-600"
                      aria-label={`${ui.removeFile} ${file.name}`}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Extra inputs */}
          {(formField || queryField) && (
            <div className="mt-4">
              <label htmlFor="pdf-form-field" className="mb-2 block text-sm font-bold">
                {queryField === "degrees"
                  ? ui.rotationAngle
                  : localizedFormPlaceholder || ui.enterValue}
              </label>

              <input
                id="pdf-form-field"
                value={value}
                onChange={(event) =>
                  setValue(event.target.value)
                }
                type={
                  queryField === "degrees"
                    ? "number"
                    : "text"
                }
                placeholder={
                  localizedFormPlaceholder || ui.enterValue
                }
                className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
              />
              {latinOnlyFields.has("__main") && <p className="mt-1 text-xs text-slate-500">{browserCopy.latinOnlyHint}</p>}
            </div>
          )}

          {localizedExtraFields.map((field) => (
            <div key={field.name} className="mt-4">
              <label className="mb-2 block text-sm font-bold" htmlFor={field.name}>{field.label}</label>
              {field.multiline ? (
                <textarea id={field.name} value={extraValues[field.name] || ""} onChange={(event) => setExtraValues((current) => ({ ...current, [field.name]: event.target.value }))} placeholder={field.placeholder || field.label} rows={5} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100" />
              ) : (
                <input id={field.name} value={extraValues[field.name] || ""} onChange={(event) => setExtraValues((current) => ({ ...current, [field.name]: event.target.value }))} placeholder={field.placeholder || field.label} className="min-h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100" />
              )}
              {latinOnlyFields.has(field.name) && <p className="mt-1 text-xs text-slate-500">{browserCopy.latinOnlyHint}</p>}
            </div>
          ))}

          {showLargeFileWarning && !loading && (
            <p role="note" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">
              {browserCopy.largeFileWarning(Math.round(combinedBytes / (1024 * 1024)))}
            </p>
          )}

          {/* Main action */}
          <button
            type="button"
            onClick={processPDF}
            disabled={loading || files.length === 0}
            className="pdfora-primary-action mt-5 flex min-h-14 w-full items-center justify-center rounded-2xl bg-gradient-to-r from-teal-600 to-cyan-700 px-5 text-sm font-black text-white shadow-lg shadow-teal-900/15 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-teal-900/20 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                {ui.processing}
              </span>
            ) : (
              displayTitle
            )}
          </button>

          {loading && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2" role="status" aria-live="polite">
              <span className="text-sm font-semibold text-slate-700">{progressLabel || ui.processing}</span>
              <button type="button" onClick={cancelProcessing} className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700 hover:bg-slate-100">
                {browserCopy.cancel}
              </button>
            </div>
          )}

          {/* Message */}
          {localDownloads.length > 0 && (
            <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4" aria-label={locale === "ne" ? "डाउनलोड फाइलहरू" : locale === "hi" ? "डाउनलोड फ़ाइलें" : "Download files"}>
              <p className="mb-3 text-sm font-bold text-emerald-900">{locale === "ne" ? "तयार भएका PDF फाइलहरू" : locale === "hi" ? "तैयार PDF फ़ाइलें" : "Created PDF files"}</p>
              <ul className="space-y-2">
                {localDownloads.map((item) => <li key={item.name}><a className="inline-flex min-h-11 items-center rounded-lg bg-white px-3 py-2 text-sm font-semibold text-emerald-800 underline" href={item.url} download={item.name}>{item.name}</a></li>)}
              </ul>
            </div>
          )}
          {message && (
            <div
              role="status"
              aria-live="polite"
              className={`mt-4 rounded-xl border px-4 py-3 text-center text-sm font-semibold ${
                success
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {message}
            </div>
          )}
          {serverOffer && !loading && files.length > 0 && (
            <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900" data-testid="server-offer">
              <p className="font-bold">{browserCopy.serverOfferTitle}</p>
              <p className="mt-1">{browserCopy.serverOfferBody}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={runServerJob} className="min-h-11 rounded-lg bg-sky-700 px-4 text-sm font-bold text-white hover:bg-sky-800">{browserCopy.serverOfferButton}</button>
                <button type="button" onClick={() => setServerOffer(false)} className="min-h-11 rounded-lg border border-sky-300 bg-white px-4 text-sm font-bold text-sky-800">{browserCopy.serverOfferDismiss}</button>
              </div>
            </div>
          )}
        </div>

        {/* Benefits */}
        <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
          <InfoCard
            icon="⚡"
            title={ui.easy}
            description={ui.easyDescription}
          />

          <InfoCard
            icon={browserOnly ? "🛡️" : "🔒"}
            title={(browserOnly ? (locale === "ne" ? "ब्राउजरमै सुरक्षित" : locale === "hi" ? "ब्राउज़र में ही सुरक्षित" : "Local browser processing") : ui.private)}
            description={(browserOnly
              ? (locale === "ne" ? "फाइल तपाईंको डिभाइसबाट बाहिर पठाइँदैन।" : locale === "hi" ? "चुनी गई फ़ाइलें प्रोसेसिंग के दौरान आपके डिवाइस पर ही रहती हैं।" : "Selected files stay on your device during processing.")
              : ui.privateDescription)}
          />

          <InfoCard
            icon="📱"
            title={ui.mobileReady}
            description={ui.mobileDescription}
          />
        </div>
        {locale === "ne" ? (
        <section className="pdfora-trust-panel mt-6 rounded-3xl border p-5 sm:p-7" aria-labelledby="pdfora-trust-title">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pdfora-trust-icon" aria-hidden="true">{browserOnly ? "🛡️" : "🔐"}</span>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">Pdora गोपनीयता जानकारी</p>
            {browserOnly && <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">ब्राउजरमै चल्ने</span>}
          </div>
          <h2 id="pdfora-trust-title" className="mt-3 text-xl font-black tracking-tight sm:text-2xl">तपाईंको फाइल कसरी ह्यान्डल हुन्छ?</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="pdfora-trust-detail"><h3>फाइल कहाँ जान्छ?</h3><p>{(browserOnly ? "यो टुलको फाइल प्रोसेसिङ तपाईंको आफ्नै ब्राउजरमा हुन्छ। फाइल Pdora को प्रोसेसिङ सर्भरमा पठाइँदैन।" : "प्रक्रिया सुरु गर्दा फाइल अनुरोध पूरा गर्न Pdora को प्रोसेसिङ सर्भरमा पठाइन्छ। यो टुल पूर्ण रूपमा तपाईंको ब्राउजरभित्र मात्र चल्दैन।")}</p></div>
            <div className="pdfora-trust-detail"><h3>कहिले हटाइन्छ?</h3><p>{(browserOnly ? "फाइल ब्राउजर मेमोरीमा रहन्छ र पेज बन्द वा रिफ्रेस गर्दा हट्छ। डाउनलोड गरिएको नतिजा तपाईंको डिभाइसमा रहन्छ।" : "सामान्य अवस्थामा नतिजा पठाइसकेपछि अनुरोधका अस्थायी फाइलहरू सफा गरिन्छन्। अनुरोध बीचमै अवरुद्ध भए बाँकी फाइलहरू अर्को प्रोसेसिङ अनुरोधमा ६ घण्टाभन्दा पुराना भेटिएपछि सफा गरिन्छन्।")}</p></div>
            <div className="pdfora-trust-detail"><h3>स्थायी फाइल इतिहास राखिन्छ?</h3><p>Pdora मा प्रयोगकर्ताको स्थायी फाइल लाइब्रेरी वा अकाउन्टमा आधारित फाइल इतिहास छैन। डाउनलोड गरिएको नतिजा आफ्नै डिभाइसमा सुरक्षित राख्नुहोस्।</p></div>
            <div className="pdfora-trust-detail"><h3>कस्तो फाइल अपलोड नगर्ने?</h3><p>{(browserOnly ? "यो टुलले फाइल सर्भरमा अपलोड गर्दैन। साझा डिभाइसमा डाउनलोड भएको नतिजा खुला नराख्नुहोस्।" : "इन्टरनेटमार्फत होस्ट गरिएको सर्भरमा प्रोसेस गर्न नचाहने अत्यन्त संवेदनशील कागजात अपलोड नगर्नुहोस्। इन्टरनेट प्रसारण वा सर्भर प्रणालीलाई शतप्रतिशत जोखिमरहित भन्न सकिँदैन।")}</p></div>
          </div>
          <a className="pdfora-trust-link mt-5 inline-flex items-center gap-2 text-sm font-bold" href="/ne/privacy">विस्तृत गोपनीयता नीति पढ्नुहोस् <span aria-hidden="true">↗</span></a>
        </section>

        ) : locale === "hi" ? (
        <section className="pdfora-trust-panel mt-6 rounded-3xl border p-5 sm:p-7" aria-labelledby="pdfora-trust-title">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pdfora-trust-icon" aria-hidden="true">{browserOnly ? "🛡️" : "🔐"}</span>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">Pdora गोपनीयता जानकारी</p>
            {browserOnly && <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">ब्राउज़र में ही चलता है</span>}
          </div>
          <h2 id="pdfora-trust-title" className="mt-3 text-xl font-black tracking-tight sm:text-2xl">आपकी फ़ाइल कैसे संभाली जाती है?</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="pdfora-trust-detail"><h3>फ़ाइल कहाँ जाती है?</h3><p>{(browserOnly ? "इस टूल में फ़ाइल की प्रोसेसिंग आपके अपने ब्राउज़र में होती है। फ़ाइल Pdora के प्रोसेसिंग सर्वर पर नहीं भेजी जाती।" : "प्रोसेसिंग शुरू करने पर आपका अनुरोध पूरा करने के लिए फ़ाइल Pdora के प्रोसेसिंग सर्वर पर भेजी जाती है। यह टूल पूरी तरह आपके ब्राउज़र के भीतर नहीं चलता।")}</p></div>
            <div className="pdfora-trust-detail"><h3>कब हटाई जाती है?</h3><p>{(browserOnly ? "फ़ाइल ब्राउज़र की मेमोरी में रहती है और पेज बंद या रीफ़्रेश करने पर हट जाती है। डाउनलोड किया गया नतीजा आपके डिवाइस पर रहता है।" : "सामान्य स्थिति में नतीजा भेजने के बाद अनुरोध की अस्थायी फ़ाइलें साफ़ कर दी जाती हैं। अनुरोध बीच में रुक जाए तो बची हुई फ़ाइलें अगले प्रोसेसिंग अनुरोध में 6 घंटे से पुरानी मिलने पर साफ़ की जाती हैं।")}</p></div>
            <div className="pdfora-trust-detail"><h3>क्या स्थायी फ़ाइल इतिहास रखा जाता है?</h3><p>Pdora में उपयोगकर्ता की स्थायी फ़ाइल लाइब्रेरी या खाते पर आधारित फ़ाइल इतिहास नहीं है। डाउनलोड किया गया नतीजा अपने ही डिवाइस पर सुरक्षित रखें।</p></div>
            <div className="pdfora-trust-detail"><h3>कौन-सी फ़ाइल अपलोड न करें?</h3><p>{(browserOnly ? "यह टूल फ़ाइल को सर्वर पर अपलोड नहीं करता। साझा डिवाइस पर डाउनलोड किया गया नतीजा खुला न छोड़ें।" : "ऐसे बेहद संवेदनशील दस्तावेज़ अपलोड न करें जिन्हें आप इंटरनेट पर होस्ट किए गए सर्वर पर प्रोसेस करने में सहज नहीं हैं। इंटरनेट ट्रांसमिशन या सर्वर प्रणाली को पूरी तरह जोखिम-मुक्त नहीं कहा जा सकता।")}</p></div>
          </div>
          <a className="pdfora-trust-link mt-5 inline-flex items-center gap-2 text-sm font-bold" href="/privacy">पूरी गोपनीयता नीति (अंग्रेज़ी में) पढ़ें <span aria-hidden="true">↗</span></a>
        </section>

        ) : (
        <section className="pdfora-trust-panel mt-6 rounded-3xl border p-5 sm:p-7" aria-labelledby="pdfora-trust-title">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pdfora-trust-icon" aria-hidden="true">{browserOnly ? "🛡️" : "🔐"}</span>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">Pdora privacy details</p>
            {browserOnly && <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">Runs in your browser</span>}
          </div>
          <h2 id="pdfora-trust-title" className="mt-3 text-xl font-black tracking-tight sm:text-2xl">How your files are handled</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="pdfora-trust-detail"><h3>Where does my file go?</h3><p>{(browserOnly ? "This tool processes your file locally in your browser. The file is not sent to the Pdora processing server." : "When you start processing, your file is sent to the Pdora processing server to complete your request. This tool does not run entirely inside your browser.")}</p></div>
            <div className="pdfora-trust-detail"><h3>When is it deleted?</h3><p>{(browserOnly ? "Files remain in browser memory during processing and are released when you close or refresh the page. The downloaded result remains on your device." : "Under normal operation, temporary request files are cleaned up after the result has been sent. If a request is interrupted, leftover files are cleaned when a later processing request finds them more than six hours old.")}</p></div>
            <div className="pdfora-trust-detail"><h3>Is a permanent file history kept?</h3><p>Pdora does not provide a permanent user file library or account-based file history. Save your downloaded result on your own device.</p></div>
            <div className="pdfora-trust-detail"><h3>What should I avoid uploading?</h3><p>{(browserOnly ? "This tool does not upload files to a server. Avoid leaving downloaded results on shared devices." : "Do not upload highly sensitive documents that you are not comfortable processing on an internet-hosted server. No internet transmission or server system can be described as completely risk-free.")}</p></div>
          </div>
          <a className="pdfora-trust-link mt-5 inline-flex items-center gap-2 text-sm font-bold" href="/privacy">Read the full Privacy Policy <span aria-hidden="true">↗</span></a>
        </section>

        )}
      </section>
      {showSeoContent && <ToolSEOContent slug={currentSlug} locale={locale} />}
      <AdsterraSkyscraper />
    </div>
  );
}

function InfoCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-sm sm:p-5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-lg">
        {icon}
      </div>

      <h3 className="mt-3 text-sm font-black">
        {title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}