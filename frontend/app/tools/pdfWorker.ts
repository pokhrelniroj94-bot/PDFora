// PDF Worker entry (Web Worker) – forwards messages to the implementation.
// Files arrive as File objects (structured clone shares the underlying data;
// nothing is uploaded). Results are posted back as Blobs.

import { processPdf, PdfCommand, PdfProgress } from "./pdfWorkerImpl";
import { PdfProcessingError, type PdfErrorCode } from "../../lib/pdf-browser-limits";

interface WorkerRequest {
  cmd: PdfCommand;
  files: File[];
}

export type WorkerResponse =
  | { done: true; blob: Blob; blobs?: { blob: Blob; filename: string }[]; warnings?: string[] }
  | { progress: PdfProgress }
  | { error: string; code: PdfErrorCode };

const post = (message: WorkerResponse) => (self as unknown as { postMessage: (msg: WorkerResponse) => void }).postMessage(message);

self.onmessage = async (e: MessageEvent<WorkerRequest>) => {
  try {
    const { cmd, files } = e.data;
    let lastPost = 0;
    const result = await processPdf(cmd, files, (progress) => {
      const now = Date.now();
      // Throttle progress messages so large jobs do not flood the main thread.
      if (now - lastPost > 100 || progress.stage !== "process") {
        lastPost = now;
        post({ progress });
      }
    });
    post({ done: true, blob: result.blob, blobs: result.blobs, warnings: result.warnings });
  } catch (err) {
    const code: PdfErrorCode = err instanceof PdfProcessingError ? err.code : err instanceof RangeError ? "TOO_LARGE" : "UNKNOWN";
    post({ error: err instanceof Error ? err.message : "Processing failed", code });
  }
};

export {};
