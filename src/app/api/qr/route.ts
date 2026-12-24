import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import { getSiteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const format = req.nextUrl.searchParams.get("format") || "svg";
  const targetParam = req.nextUrl.searchParams.get("target");
  const siteUrl = getSiteUrl();
  const safeTarget =
    targetParam && targetParam.startsWith("http")
      ? targetParam
      : `${siteUrl}/medicines`;

  if (format === "png") {
    const buffer = await QRCode.toBuffer(safeTarget, {
      type: "png",
      width: 600,
      margin: 2,
      color: { dark: "#075B43", light: "#FFFFFF" },
      errorCorrectionLevel: "H",
    });
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": 'attachment; filename="pharmacy-medicine-stock-qr.png"',
        "Cache-Control": "public, max-age=3600",
      },
    });
  }

  const svg = await QRCode.toString(safeTarget, {
    type: "svg",
    margin: 2,
    color: { dark: "#075B43", light: "#FFFFFF" },
    errorCorrectionLevel: "H",
  });
  return new NextResponse(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
