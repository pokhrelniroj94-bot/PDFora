// Main-thread helper that runs one job in the PDF Web Worker.
// - one worker per job, always terminated afterwards (frees memory)
// - progress events, cancellation via AbortSignal
// - worker crashes / out-of-memory surface as a typed error instead of hanging
// It never falls back to the server; callers decide what to offer the user.

import type { PdfCommand, PdfProgress } from "../app/tools/pdfWorkerImpl";
import type { PdfErrorCode } from "./pdf-browser-limits";

export type WorkerJobResult = { blob: Blob; blobs?: { blob: Blob; filename: string }[]; warnings?: string[] };

export type WorkerJobErrorCode = PdfErrorCode | "WORKER_CRASH" | "CANCELLED";

export class WorkerJobError extends Error {
  code: WorkerJobErrorCode;
  constructor(code: WorkerJobErrorCode, message: string) {
    super(message);
    this.name = "WorkerJobError";
    this.code = code;
  }
}

type WorkerMessage =
  | { done: true; blob: Blob; blobs?: { blob: Blob; filename: string }[]; warnings?: string[] }
  | { progress: PdfProgress }
  | { error: string; code: PdfErrorCode };

export function runPdfWorker(
  cmd: PdfCommand,
  files: File[],
  options: { onProgress?: (progress: PdfProgress) => void; signal?: AbortSignal; createWorker?: () => Worker } = {},
): Promise<WorkerJobResult> {
  return new Promise<WorkerJobResult>((resolve, reject) => {
    if (options.signal?.aborted) {
      reject(new WorkerJobError("CANCELLED", "Processing was cancelled."));
      return;
    }
    let worker: Worker;
    try {
      worker = options.createWorker
        ? options.createWorker()
        : new Worker(new URL("../app/tools/pdfWorker.ts", import.meta.url), { type: "module" });
    } catch {
      reject(new WorkerJobError("WORKER_CRASH", "Browser processing could not start."));
      return;
    }
    let settled = false;
    const finish = (fn: () => void) => {
      if (settled) return;
      settled = true;
      worker.terminate();
      options.signal?.removeEventListener("abort", onAbort);
      fn();
    };
    const onAbort = () => finish(() => reject(new WorkerJobError("CANCELLED", "Processing was cancelled.")));
    options.signal?.addEventListener("abort", onAbort, { once: true });

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const data = event.data;
      if ("progress" in data) {
        options.onProgress?.(data.progress);
        return;
      }
      if ("error" in data) {
        finish(() => reject(new WorkerJobError(data.code ?? "UNKNOWN", data.error)));
        return;
      }
      if (!data.blob && !data.blobs?.length) {
        finish(() => reject(new WorkerJobError("UNKNOWN", "Processing produced no output.")));
        return;
      }
      finish(() => resolve({ blob: data.blob, blobs: data.blobs, warnings: data.warnings }));
    };
    worker.onerror = (event) => {
      event.preventDefault?.();
      finish(() => reject(new WorkerJobError("WORKER_CRASH", "Browser processing stopped unexpectedly. The file may be too large for this device's memory.")));
    };
    worker.onmessageerror = () => finish(() => reject(new WorkerJobError("WORKER_CRASH", "The browser could not pass the file to the processing worker.")));
    worker.postMessage({ cmd, files });
  });
}

/** Decode a WebP (or any browser-decodable image) to a PNG File on the user's device. */
export async function convertImageToPng(file: File): Promise<File> {
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") {
    throw new WorkerJobError("INVALID_IMAGE", "This browser cannot convert WebP images locally.");
  }
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new WorkerJobError("INVALID_IMAGE", `This browser could not read ${file.name}.`);
  }
  try {
    if (bitmap.width * bitmap.height > 25_000_000) throw new WorkerJobError("TOO_LARGE", `${file.name} is larger than 25 megapixels.`);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) throw new WorkerJobError("INVALID_IMAGE", "Canvas is not available in this browser.");
    context.drawImage(bitmap, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    canvas.width = 0;
    canvas.height = 0;
    if (!blob) throw new WorkerJobError("INVALID_IMAGE", `This browser could not convert ${file.name}.`);
    return new File([blob], file.name.replace(/\.webp$/i, "") + ".png", { type: "image/png" });
  } finally {
    bitmap.close();
  }
}
