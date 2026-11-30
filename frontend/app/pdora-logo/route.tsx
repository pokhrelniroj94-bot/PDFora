import { ImageResponse } from "next/og";

export const runtime = "edge";

export async function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 112,
          background: "#082f2e",
        }}
      >
        <div
          style={{
            width: 420,
            height: 420,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 96,
            background: "linear-gradient(135deg, #5eead4 0%, #0891b2 100%)",
            color: "#082f2e",
            fontSize: 220,
            fontWeight: 900,
            letterSpacing: -18,
          }}
        >
          PD
        </div>
      </div>
    ),
    { width: 512, height: 512 }
  );
}
