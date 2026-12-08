import Link from "next/link";

type Current = "split-pdf" | "extract-pages" | "delete-pages";

const options: { slug: Current; href: string; name: string; result: string; example: string }[] = [
  {
    slug: "split-pdf",
    href: "/split-pdf",
    name: "Split PDF",
    result: "Several separate PDF files, one for each page range you enter.",
    example: "1-5,6-10 gives two files: pages 1–5 and pages 6–10.",
  },
  {
    slug: "extract-pages",
    href: "/extract-pages",
    name: "Extract Pages",
    result: "One new PDF that contains only the pages you choose.",
    example: "1,3,8 gives one file with pages 1, 3 and 8 together.",
  },
  {
    slug: "delete-pages",
    href: "/delete-pages",
    name: "Delete Pages",
    result: "One PDF that keeps every page except the ones you choose.",
    example: "2,4 gives one file with pages 2 and 4 removed.",
  },
];

/** Explains the difference between three page tools that are easy to confuse. */
export default function PageToolsCompare({ current }: { current: Current }) {
  return (
    <section aria-labelledby="page-tools-compare" className="mx-auto max-w-4xl px-4 pb-10 sm:px-6">
      <h2 id="page-tools-compare" className="text-xl font-black">Split, extract or delete pages: which tool?</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        All three work on page numbers, but the result is different. Choose by what you want to end up with.
      </p>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {options.map((option) => (
          <div
            key={option.slug}
            className={`rounded-2xl border p-4 ${option.slug === current ? "border-blue-300 bg-blue-50" : "border-slate-200 bg-white"}`}
          >
            <h3 className="text-base font-black">
              {option.slug === current ? (
                <span>{option.name} <span className="text-xs font-semibold text-blue-700">(this tool)</span></span>
              ) : (
                <Link href={option.href} className="text-blue-700 underline">{option.name}</Link>
              )}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-700">{option.result}</p>
            <p className="mt-1 text-sm leading-6 text-slate-500">{option.example}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
