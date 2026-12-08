import PdfToolContent from "../../components/PdfToolContent";
import { getPdfToolMetadata } from "../../lib/i18n/pdf-tool-seo";
import PDForaTool from "../../components/Niroj77Tool";

export const metadata = getPdfToolMetadata("extract-fonts");

export default function Page() {
  const description = "Extract embedded font files from a PDF when the document contains extractable embedded fonts.";
  return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-4xl"><h1 className="text-center text-3xl font-black sm:text-5xl">Extract Fonts from PDF</h1><p className="mx-auto mt-4 max-w-2xl text-center text-slate-600">{description}</p><div className="mt-8"><PDForaTool showSeoContent={false} endpoint="/api/extract-fonts" title="Extract Fonts from PDF" description={description} downloadName="Pdora-Fonts.zip" /></div><PdfToolContent slug="extract-fonts" /></div></main>;
}
