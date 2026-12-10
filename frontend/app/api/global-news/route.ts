export const dynamic = "force-dynamic";

export function GET() {
  return Response.json(
    { error: "News feeds have been disabled on Pdora." },
    { status: 410, headers: { "Cache-Control": "no-store" } },
  );
}
