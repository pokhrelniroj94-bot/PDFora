import type { Metadata } from "next";
import { SmartToolCenter } from "../../components/SmartToolCenter";
import { hreflangMap } from "../../lib/i18n/routing";

export const metadata: Metadata = {
  title: "All Free Online Tools | PDora",
  description: "Find free PDF, image, finance, Nepal, text and developer tools in one searchable directory.",
  alternates: { canonical: "https://pdora.tech/tools", languages: hreflangMap("/tools") },
  keywords: [
    "free online tools", "PDF tools", "PDF converter", "image converter",
    "Nepal online tools", "Nepali date converter", "salary tax calculator Nepal",
    "NEPSE calculator", "EMI calculator", "text tools", "developer tools", "PDora",
  ],
  openGraph: {
    type: "website",
    title: "Smart Tool Center – Find the Right Tool | PDora",
    description: "Search and discover PDF, image, finance, Nepal, text and developer tools by the task you want to complete.",
    url: "https://pdora.tech/tools",
    siteName: "PDora",
  },
  twitter: {
    card: "summary",
    title: "Smart Tool Center | PDora",
    description: "Find the right tool by task across PDF, image, finance, Nepal and productivity utilities.",
  },
};

export default function ToolsPage() {
  return <SmartToolCenter />;
}
