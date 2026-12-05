"use client";

import { usePathname } from "next/navigation";
import BrandMark from "./BrandMark";
import AdsterraSkyscraper from "../app/components/AdsterraSkyscraper";
import ToolSEOContent from "./ToolSEOContent";
import { getPdfToolCopy } from "../lib/i18n/pdf-tool-ui";
import { nepaliToolNames } from "../lib/i18n/pdf-tool-names-ne";
import { nepaliToolGuides } from "../lib/i18n/tool-guides-ne";
import { getNepaliPdfFieldText } from "../lib/i18n/pdf-tool-fields-ne";
import { hindiToolNames } from "../lib/i18n/pdf-tool-names-hi";
import { hindiToolGuides } from "../lib/i18n/tool-guides-hi";
import { getHindiPdfFieldText } from "../lib/i18n/pdf-tool-fields-hi";

import { getPdfBrowserCopy } from "../lib/i18n/pdf-browser-messages";
import { runPdfWorker, WorkerJobError } from "../lib/pdf-worker-client";
import { ChangeEvent, DragEvent, useRef, useState } from "react";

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
  showSeoContent?: boolean;
  showInlineGuide?: boolean;
};

export default function PDForaTool({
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
  showSeoContent = true,
  showInlineGuide = true,
}: Props) {
  const pathname = usePathname();
  const currentSlug = pathname.split("/").filter(Boolean).pop() ?? "";
  const ui = getPdfToolCopy(pathname);
  const localeSegment = pathname.split("/").filter(Boolean)[0] ?? "en";
  const locale = ["ne", "hi", "es", "fr", "de", "ar", "zh", "ja", "ko"].includes(localeSegment) ? localeSegment : "en";
  const imageUpload = accept.includes("image/");
  const chooseDropLabel = imageUpload ? (locale === "ne" ? "तस्बिर फाइल छान्नुहोस् वा यहाँ छोड्नुहोस्" : locale === "hi" ? "चित्र फ़ाइलें चुनें या यहाँ छोड़ें" : "Choose or drop image files") : (multiple ? ui.chooseDropMultiple : ui.chooseDropSingle);
  const uploadLimitLabel = endpoint === "/api/merge" ? (locale === "ne" ? "सबै PDF फाइलको जम्मा आकार अधिकतम ५० MB" : locale === "hi" ? "सभी PDF फ़ाइलों का कुल आकार अधिकतम 50 MB" : "Combined PDF upload limit: 50 MB total") : imageUpload ? (locale === "ne" ? "प्रत्येक तस्बिर अधिकतम ५० MB" : locale === "hi" ? "हर चित्र अधिकतम 50 MB" : "Image files up to 50 MB each") : ui.pdfFilesLimit;
  const homeHref = locale === "en" ? "/" : `/${locale}`;
  const displayTitle = locale === "ne" ? nepaliToolNames[currentSlug] || title : locale === "hi" ? hindiToolNames[currentSlug] || title : title;
  const displayDescription = locale === "ne" ? nepaliToolGuides[currentSlug]?.purpose || description : locale === "hi" ? hindiToolGuides[currentSlug]?.purpose || description : description;
  const localizedFormPlaceholder = locale === "ne" ? getNepaliPdfFieldText(formPlaceholder) : locale === "hi" ? getHindiPdfFieldText(formPlaceholder) : formPlaceholder;
  const [files, setFiles] = useState<File[]>([]);
  const [value, setValue] = useState(queryDefault);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const browserOnly = endpoint === "/api/merge";

  const inputRef = useRef<HTMLInputElement>(null);

  function applyFiles(selectedFiles: File[]) {
    const selected = multiple ? selectedFiles : selectedFiles.slice(0, 1);
    if (currentSlug === "merge-pdf" && selected.length > 20) {
      setFiles([]);
      setMessage(locale === "ne" ? "एकपटकमा अधिकतम २० PDF फाइल छान्नुहोस्।" : locale === "hi" ? "एक बार में अधिकतम 20 PDF फ़ाइलें चुनें।" : "Choose no more than 20 PDF files for one merge.");
      return;
    }
    if (currentSlug === "merge-pdf" && selected.reduce((total, file) => total + file.size, 0) > 50 * 1024 * 1024) {
      setFiles([]);
      setMessage(locale === "ne" ? "सबै PDF फाइलको जम्मा आकार ५० MB भन्दा बढी हुनु हुँदैन।" : locale === "hi" ? "चुनी गई सभी PDF फ़ाइलों का कुल आकार 50 MB से अधिक नहीं होना चाहिए।" : "The combined size of all selected PDFs must not exceed 50 MB.");
      return;
    }
    const invalidImage = imageUpload && selected.find((file) =>
      file.type
        ? !["image/jpeg", "image/png", "image/webp"].includes(file.type)
        : !/\.(jpe?g|png|webp)$/i.test(file.name)
    );
    if (invalidImage) {
      setFiles([]);
      setMessage(locale === "ne" ? "JPG, JPEG, PNG वा WebP तस्बिर मात्र छान्नुहोस्।" : locale === "hi" ? "केवल JPG, JPEG, PNG या WebP चित्र फ़ाइलें चुनें।" : "Choose JPG, JPEG, PNG or WebP image files only.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    const oversized = selected.find((file) => file.size > 50 * 1024 * 1024);
    if (oversized) {
      setFiles([]);
      setMessage(ui.maxSizeError.replace("{name}", oversized.name));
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

    setMessage("");
  }

  function moveFile(index: number, direction: -1 | 1) {
    setFiles((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setMessage("");
  }

  function chooseFiles() {
    inputRef.current?.click();
  }

  async function processPDF() {
    if (files.length === 0) {
      setMessage(ui.selectFile);
      return;
    }

    if ((formField || queryField) && !value.trim()) {
      setMessage(ui.requiredInfo);
      return;
    }

    setLoading(true);
    setMessage(browserOnly
      ? (locale === "ne" ? "तपाईंको ब्राउजरमै PDF फाइलहरू जोडिँदैछन्…" : locale === "hi" ? "आपके ब्राउज़र में ही PDF फ़ाइलें जोड़ी जा रही हैं…" : "Merging PDFs locally in your browser…")
      : ui.connectingServer);

    try {
      if (browserOnly) {
        let result: { blob: Blob };
        try {
          result = await runPdfWorker({ type: "merge" }, files);
        } catch (error) {
          const copy = getPdfBrowserCopy(locale);
          const code = error instanceof WorkerJobError ? error.code : "UNKNOWN";
          // Report the browser failure; merge never falls back to an upload automatically.
          throw new Error(locale === "en" && error instanceof Error && code === "INVALID_PDF" ? error.message : copy.errors[code] ?? copy.errors.UNKNOWN);
        }
        const localUrl = window.URL.createObjectURL(result.blob);
        const link = document.createElement("a");
        link.href = localUrl;
        link.download = downloadName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => window.URL.revokeObjectURL(localUrl), 1000);
        setFiles([]);
        if (inputRef.current) inputRef.current.value = "";
        setMessage(locale === "ne" ? "PDF फाइलहरू तपाईंको ब्राउजरमै जोडिए। कुनै फाइल सर्भरमा अपलोड गरिएको छैन।" : locale === "hi" ? "PDF फ़ाइलें आपके ब्राउज़र में ही जोड़ दी गईं। कोई फ़ाइल सर्वर पर अपलोड नहीं की गई।" : "PDFs merged in your browser. No files were uploaded to the server.");
        return;
      }
      const formData = new FormData();

      if (multiple) {
        for (const file of files) {
          formData.append(
            fieldName === "file" ? "files" : fieldName,
            file
          );
        }
      } else {
        formData.append(fieldName, files[0]);
      }

      if (formField) {
        formData.append(formField, value);
      }

      const url = new URL(`${API_URL}${endpoint}`);

      if (queryField) {
        url.searchParams.set(queryField, value);
      }

      const response = await fetch(url.toString(), {
        method: "POST",
        body: formData,
        // Render may need time to wake an idle service. Allow a generous timeout.
        signal: AbortSignal.timeout(180_000),
      });

      if (!response.ok) {
        const text = await response.text();

        let errorMessage = ui.processingFailed;

        try {
          const data = JSON.parse(text);

          if (data?.detail) {
            errorMessage = data.detail;
          }
        } catch {
          if (text) {
            errorMessage = text;
          }
        }

        throw new Error(errorMessage);
      }

      const blob = await response.blob();

      const downloadURL = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = downloadURL;
      link.download = downloadName;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => window.URL.revokeObjectURL(downloadURL), 1000);

      setFiles([]);
      if (inputRef.current) inputRef.current.value = "";
      setMessage(ui.completed);
    } catch (error) {
      console.error(error);

      const timedOut =
        error instanceof DOMException &&
        (error.name === "TimeoutError" || error.name === "AbortError");

      setMessage(
        timedOut
          ? ui.serverTimeout
          : browserOnly && error instanceof Error
            ? error.message
            : error instanceof TypeError
            ? ui.connectionFailed
            : locale === "ne" || locale === "hi"
              ? ui.processingFailed
              : error instanceof Error
                ? error.message
                : ui.couldNotProcess
      );
    } finally {
      setLoading(false);
    }
  }

  const success =
    message === ui.completed || (browserOnly && (message.startsWith("PDF फाइलहरू") || message.startsWith("PDFs merged")));

  return (
    <div className="pdfora-workspace min-h-screen text-slate-950">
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
            href={homeHref}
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
            aria-label={locale === "ne" ? "PDF फाइल छान्नुहोस्" : locale === "hi" ? "PDF फ़ाइलें चुनें" : "Choose PDF files"}
            className="hidden"
          />

          {/* Selected files */}
          {files.length > 0 && (
            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <div className="border-b border-slate-200 px-4 py-3">
                <p className="text-sm font-black">
                  {ui.selectedFiles}
                </p>
                {multiple && currentSlug === "merge-pdf" && (
                  <p className="mt-1 text-xs text-slate-500">
                    {locale === "ne" ? "↑ र ↓ बटनबाट फाइलको क्रम मिलाउनुहोस्।" : locale === "hi" ? "↑ और ↓ बटन से फ़ाइलों का क्रम तय करें।" : "Use ↑ and ↓ to set the order of the merged PDF."}
                  </p>
                )}
              </div>

              <div className="max-h-64 overflow-y-auto p-2">
                {files.map((file, index) => (
                  <div
                    key={`${file.name}-${index}`}
                    className="flex items-center gap-3 rounded-xl px-2 py-3"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-lg shadow-sm">
                      📄
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold">
                        {file.name}
                      </p>

                      <p className="text-xs text-slate-500">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>

                    {multiple && (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveFile(index, -1)}
                          disabled={index === 0}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-base font-bold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={locale === "ne" ? `${file.name} माथि सार्नुहोस्` : locale === "hi" ? `${file.name} को ऊपर ले जाएँ` : `Move ${file.name} up`}
                          title={locale === "ne" ? "माथि सार्नुहोस्" : locale === "hi" ? "ऊपर ले जाएँ" : "Move up"}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          onClick={() => moveFile(index, 1)}
                          disabled={index === files.length - 1}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-base font-bold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
                          aria-label={locale === "ne" ? `${file.name} तल सार्नुहोस्` : locale === "hi" ? `${file.name} को नीचे ले जाएँ` : `Move ${file.name} down`}
                          title={locale === "ne" ? "तल सार्नुहोस्" : locale === "hi" ? "नीचे ले जाएँ" : "Move down"}
                        >
                          ↓
                        </button>
                      </div>
                    )}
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

          {/* Extra input */}
          {(formField || queryField) && (
            <div className="mt-4">
              <label htmlFor="pdfora-extra-value" className="mb-2 block text-sm font-bold">
                {queryField === "degrees"
                  ? ui.rotationAngle
                  : localizedFormPlaceholder || ui.enterValue}
              </label>

              <input
                id="pdfora-extra-value"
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
            </div>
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

          {/* Message */}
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
            title={browserOnly ? (locale === "ne" ? "ब्राउजरमै सुरक्षित" : locale === "hi" ? "ब्राउज़र में ही सुरक्षित" : "Local processing") : ui.private}
            description={browserOnly
              ? (locale === "ne" ? "फाइलहरू तपाईंको डिभाइसको ब्राउजरमै प्रोसेस हुन्छन्; Pdora सर्भरमा पठाइँदैनन्।" : locale === "hi" ? "फ़ाइलें आपके डिवाइस के ब्राउज़र में ही प्रोसेस होती हैं; Pdora के सर्वर पर नहीं भेजी जातीं।" : "Files are processed in your device browser and are not sent to Pdora's server.")
              : ui.privateDescription}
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
            <span className="pdfora-trust-icon" aria-hidden="true">🔐</span>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">Pdora गोपनीयता जानकारी</p>
          </div>
          <h2 id="pdfora-trust-title" className="mt-3 text-xl font-black tracking-tight sm:text-2xl">तपाईंको फाइल कसरी ह्यान्डल हुन्छ?</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="pdfora-trust-detail"><h3>फाइल कहाँ जान्छ?</h3><p>{browserOnly ? "यो टुलले PDF फाइल तपाईंको डिभाइसको ब्राउजरमै प्रक्रिया गर्छ। फाइल Pdora को प्रोसेसिङ सर्भरमा अपलोड हुँदैन।" : "प्रक्रिया सुरु गर्दा फाइल अनुरोध पूरा गर्न Pdora को प्रोसेसिङ सर्भरमा पठाइन्छ। यो टुल पूर्ण रूपमा तपाईंको ब्राउजरभित्र मात्र चल्दैन।"}</p></div>
            <div className="pdfora-trust-detail"><h3>कहिले हटाइन्छ?</h3><p>{browserOnly ? "प्रक्रियाका बेला फाइल ब्राउजरको मेमोरीमा रहन्छ। पेज बन्द वा रिफ्रेस गर्दा उक्त मेमोरी डेटा हट्छ; डाउनलोड गरिएको नतिजा तपाईंको डिभाइसमा रहन्छ।" : "सामान्य अवस्थामा नतिजा पठाइसकेपछि अनुरोधका अस्थायी फाइलहरू सफा गरिन्छन्। अनुरोध बीचमै अवरुद्ध भए बाँकी फाइलहरू अर्को प्रोसेसिङ अनुरोधमा ६ घण्टाभन्दा पुराना भेटिएपछि सफा गरिन्छन्।"}</p></div>
            <div className="pdfora-trust-detail"><h3>स्थायी फाइल इतिहास राखिन्छ?</h3><p>Pdora मा प्रयोगकर्ताको स्थायी फाइल लाइब्रेरी वा अकाउन्टमा आधारित फाइल इतिहास छैन। डाउनलोड गरिएको नतिजा आफ्नै डिभाइसमा सुरक्षित राख्नुहोस्।</p></div>
            <div className="pdfora-trust-detail"><h3>कस्तो फाइल अपलोड नगर्ने?</h3><p>{browserOnly ? "यो टुलले PDF फाइल सर्भरमा अपलोड गर्दैन। तैपनि संवेदनशील कागजात प्रयोग गर्दा आफ्नो डिभाइस सुरक्षित राख्नुहोस् र साझा डिभाइसमा फाइल नछोड्नुहोस्।" : "इन्टरनेटमार्फत होस्ट गरिएको सर्भरमा प्रोसेस गर्न नचाहने अत्यन्त संवेदनशील कागजात अपलोड नगर्नुहोस्। इन्टरनेट प्रसारण वा सर्भर प्रणालीलाई शतप्रतिशत जोखिमरहित भन्न सकिँदैन।"}</p></div>
          </div>
          <a className="pdfora-trust-link mt-5 inline-flex items-center gap-2 text-sm font-bold" href="/ne/privacy">विस्तृत गोपनीयता नीति पढ्नुहोस् <span aria-hidden="true">↗</span></a>
        </section>

        ) : locale === "hi" ? (
        <section className="pdfora-trust-panel mt-6 rounded-3xl border p-5 sm:p-7" aria-labelledby="pdfora-trust-title">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pdfora-trust-icon" aria-hidden="true">🔐</span>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">Pdora गोपनीयता जानकारी</p>
          </div>
          <h2 id="pdfora-trust-title" className="mt-3 text-xl font-black tracking-tight sm:text-2xl">आपकी फ़ाइल कैसे संभाली जाती है?</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="pdfora-trust-detail"><h3>फ़ाइल कहाँ जाती है?</h3><p>{browserOnly ? "यह टूल आपकी PDF को अपने डिवाइस के ब्राउज़र में ही प्रोसेस करता है। फ़ाइल Pdora के प्रोसेसिंग सर्वर पर अपलोड नहीं होती।" : "प्रोसेसिंग शुरू करने पर आपका अनुरोध पूरा करने के लिए फ़ाइल Pdora के प्रोसेसिंग सर्वर पर भेजी जाती है। यह टूल पूरी तरह आपके ब्राउज़र के भीतर नहीं चलता।"}</p></div>
            <div className="pdfora-trust-detail"><h3>कब हटाई जाती है?</h3><p>{browserOnly ? "प्रोसेसिंग के दौरान फ़ाइल ब्राउज़र की मेमोरी में रहती है। पेज बंद या रीफ़्रेश करने पर वह मेमोरी डेटा हट जाता है; डाउनलोड किया गया नतीजा आपके डिवाइस पर रहता है।" : "सामान्य स्थिति में नतीजा भेजने के बाद अनुरोध की अस्थायी फ़ाइलें साफ़ कर दी जाती हैं। अनुरोध बीच में रुक जाए तो बची हुई फ़ाइलें अगले प्रोसेसिंग अनुरोध में 6 घंटे से पुरानी मिलने पर साफ़ की जाती हैं।"}</p></div>
            <div className="pdfora-trust-detail"><h3>क्या स्थायी फ़ाइल इतिहास रखा जाता है?</h3><p>Pdora में उपयोगकर्ता की स्थायी फ़ाइल लाइब्रेरी या खाते पर आधारित फ़ाइल इतिहास नहीं है। डाउनलोड किया गया नतीजा अपने ही डिवाइस पर सुरक्षित रखें।</p></div>
            <div className="pdfora-trust-detail"><h3>कौन-सी फ़ाइल अपलोड न करें?</h3><p>{browserOnly ? "यह टूल PDF फ़ाइलें सर्वर पर अपलोड नहीं करता। फिर भी संवेदनशील दस्तावेज़ों के साथ अपना डिवाइस सुरक्षित रखें और साझा डिवाइस पर फ़ाइलें न छोड़ें।" : "ऐसे बेहद संवेदनशील दस्तावेज़ अपलोड न करें जिन्हें आप इंटरनेट पर होस्ट किए गए सर्वर पर प्रोसेस करने में सहज नहीं हैं। इंटरनेट ट्रांसमिशन या सर्वर प्रणाली को पूरी तरह जोखिम-मुक्त नहीं कहा जा सकता।"}</p></div>
          </div>
          <a className="pdfora-trust-link mt-5 inline-flex items-center gap-2 text-sm font-bold" href="/privacy">पूरी गोपनीयता नीति (अंग्रेज़ी में) पढ़ें <span aria-hidden="true">↗</span></a>
        </section>

        ) : (
        <section className="pdfora-trust-panel mt-6 rounded-3xl border p-5 sm:p-7" aria-labelledby="pdfora-trust-title">
          <div className="flex flex-wrap items-center gap-2">
            <span className="pdfora-trust-icon" aria-hidden="true">🔐</span>
            <p className="text-xs font-black uppercase tracking-[0.16em] text-teal-800">Pdora privacy details</p>
          </div>
          <h2 id="pdfora-trust-title" className="mt-3 text-xl font-black tracking-tight sm:text-2xl">How your files are handled</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div className="pdfora-trust-detail"><h3>Where does my file go?</h3><p>{browserOnly ? "This tool processes your PDF locally in your device browser. Your file is not uploaded to Pdora's processing server." : "When you start processing, your file is sent to the Pdora processing server to complete your request. This tool does not run entirely inside your browser."}</p></div>
            <div className="pdfora-trust-detail"><h3>When is it deleted?</h3><p>{browserOnly ? "Files remain in browser memory while processing. Closing or refreshing the page releases that in-memory data; the downloaded result remains on your device." : "Under normal operation, temporary request files are cleaned up after the result has been sent. If a request is interrupted, leftover files are cleaned when a later processing request finds them more than six hours old."}</p></div>
            <div className="pdfora-trust-detail"><h3>Is a permanent file history kept?</h3><p>Pdora does not provide a permanent user file library or account-based file history. Save your downloaded result on your own device.</p></div>
            <div className="pdfora-trust-detail"><h3>What should I avoid uploading?</h3><p>{browserOnly ? "This tool does not upload your PDF files to a server. Still, protect your device and avoid leaving sensitive documents on shared devices." : "Do not upload highly sensitive documents that you are not comfortable processing on an internet-hosted server. No internet transmission or server system can be described as completely risk-free."}</p></div>
          </div>
          <a className="pdfora-trust-link mt-5 inline-flex items-center gap-2 text-sm font-bold" href="/privacy">Read the full Privacy Policy <span aria-hidden="true">↗</span></a>
        </section>

        )}
        {showInlineGuide && (
        <section
          aria-labelledby={showSeoContent ? "free-question-title" : "how-to-use-title"}
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7"
        >
          {!showSeoContent && (
            <>
              <h2 className="text-xl font-black tracking-tight">
                {ui.howToUse} {displayTitle}
              </h2>
              <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-slate-600">
                <li>{ui.stepSelect}</li>
                <li>{ui.stepOptions}</li>
                <li>{ui.stepProcess}</li>
                <li>{ui.stepDownload}</li>
              </ol>
            </>
          )}
          <h2 id="free-question-title" className="mt-6 text-lg font-black tracking-tight">
            {ui.freeQuestion}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {ui.freeAnswer}
          </p>
          {!showSeoContent && (
            <>
              <h2 className="mt-6 text-lg font-black tracking-tight">
                {ui.privacyQuestion}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {browserOnly ? (locale === "ne" ? "यो टुलमा PDF फाइल तपाईंको ब्राउजरमै प्रक्रिया हुन्छ र Pdora सर्भरमा पठाइँदैन। ब्राउजर मेमोरीमा रहेको डेटा पेज बन्द वा रिफ्रेस गर्दा हट्छ।" : locale === "hi" ? "इस टूल में PDF फ़ाइल आपके ब्राउज़र में ही प्रोसेस होती है और Pdora के सर्वर पर नहीं भेजी जाती। ब्राउज़र की मेमोरी में रखा डेटा पेज बंद या रीफ़्रेश करने पर हट जाता है।" : "This tool processes PDF files locally in your browser; files are not sent to Pdora's server. In-memory data is released when you close or refresh the page.") : ui.privacyAnswer}
              </p>
            </>
          )}
        </section>
        )}
        {/* Advertisement is intentionally outside the upload and processing flow. */}
        <div className="mt-8 border-t border-slate-200 pt-2">
        </div>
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