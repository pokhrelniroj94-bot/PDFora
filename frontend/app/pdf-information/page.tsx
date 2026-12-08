import PdfToolContent from "../../components/PdfToolContent";
import { getPdfToolMetadata } from "../../lib/i18n/pdf-tool-seo";
import PDForaTool from "../../components/Niroj77Tool";

export const metadata = getPdfToolMetadata("pdf-information");

export default function Page() {
  const description = "View PDF details including page count, file size, page dimensions, document metadata and encryption status.";
  return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-4xl"><h1 className="text-center text-3xl font-black sm:text-5xl">PDF Information</h1><p className="mx-auto mt-4 max-w-2xl text-center text-slate-600">{description}</p><div className="mt-8"><PDForaTool showSeoContent={false} endpoint="/api/pdf-info" title="PDF Information" description={description} downloadName="Pdora-Information.txt" /></div><PdfToolContent slug="pdf-information" /></div></main>;
}
