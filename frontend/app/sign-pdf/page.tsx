import PdfToolContent from "../../components/PdfToolContent";
import { getPdfToolMetadata } from "../../lib/i18n/pdf-tool-seo";
import Niroj77Tool from "../../components/Niroj77Tool";

export const metadata = getPdfToolMetadata("sign-pdf");

export default function Page() {
  return <main className="min-h-screen bg-slate-50 px-4 py-10"><div className="mx-auto max-w-4xl"><h1 className="text-center text-3xl font-black sm:text-5xl">Sign PDF</h1><p className="mx-auto mt-4 max-w-2xl text-center text-slate-600">Add a visible typed signature to the final page using basic English/ASCII characters. Nepali characters are not supported in this browser workflow. This is not a certificate-based digital signature.</p><div className="mt-8"><Niroj77Tool showSeoContent={false} endpoint="/api/sign" title="Sign PDF" description="Add a visible typed signature to the final page. This is not a certificate-based digital signature." downloadName="Pdora-sign-pdf.pdf" formField="signature_text" formPlaceholder="Name to display as signature"  /></div><PdfToolContent slug="sign-pdf" /></div></main>;
}
