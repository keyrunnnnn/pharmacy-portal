import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { requireAdminSession } from "@/lib/auth";
import { listAdminMedicines } from "@/lib/db/store";

export const dynamic = "force-dynamic";

function csvEscape(val: unknown): string {
  const s = val === null || val === undefined ? "" : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: NextRequest) {
  const { errorResponse } = await requireAdminSession();
  if (errorResponse) return errorResponse;

  const format = req.nextUrl.searchParams.get("format") || "csv";
  const items = listAdminMedicines(false);

  const headers = [
    "Medicine ID",
    "Medicine Name",
    "Brand",
    "Strength",
    "MRP",
    "Selling Price",
    "Stock Quantity",
    "Availability",
    "Category",
    "Pack Size",
    "Expiry Date",
    "Batch Number",
    "Last Updated",
  ];

  if (format === "xlsx") {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Inventory");
    ws.addRow(headers);
    ws.getRow(1).font = { bold: true };
    for (const m of items) {
      ws.addRow([
        m.medicine_code,
        m.name,
        m.brand_name,
        m.strength,
        m.mrp,
        m.selling_price,
        m.stock_quantity,
        m.availability,
        m.category_name,
        m.pack_size,
        m.expiry_date || "",
        m.batch_number,
        m.last_stock_updated_at,
      ]);
    }
    const buffer = await wb.xlsx.writeBuffer();
    return new NextResponse(buffer as ArrayBuffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": 'attachment; filename="pharmacy-inventory.xlsx"',
      },
    });
  }

  const lines = [headers.join(",")];
  for (const m of items) {
    lines.push(
      [
        m.medicine_code,
        m.name,
        m.brand_name,
        m.strength,
        m.mrp,
        m.selling_price,
        m.stock_quantity,
        m.availability,
        m.category_name,
        m.pack_size,
        m.expiry_date || "",
        m.batch_number,
        m.last_stock_updated_at,
      ]
        .map(csvEscape)
        .join(",")
    );
  }
  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pharmacy-inventory.csv"',
    },
  });
}
