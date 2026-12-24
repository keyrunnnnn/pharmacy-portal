import { NextRequest, NextResponse } from "next/server";
import Papa from "papaparse";
import ExcelJS from "exceljs";
import { requireAdminSession } from "@/lib/auth";
import { applyBulkStockImport, type BulkImportRowInput } from "@/lib/db/store";
import type { AvailabilityStatus } from "@/lib/types";

const MAX_IMPORT_BYTES = 5 * 1024 * 1024; // 5 MB

function normalizeKey(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

function mapAvailability(raw: string): AvailabilityStatus | null {
  const v = raw.trim().toLowerCase().replace(/[_-]+/g, " ");
  if (!v) return "unconfirmed";
  if (v.includes("in stock") || v === "instock" || v === "available") return "in_stock";
  if (v.includes("limited") || v.includes("low")) return "limited_stock";
  if (v.includes("out of stock") || v === "out" || v === "unavailable") return "out_of_stock";
  if (v.includes("unconfirmed") || v.includes("confirm")) return "unconfirmed";
  return null;
}

interface ParsedValidationRow {
  rowNumber: number;
  medicine_code: string;
  name: string;
  brand_name: string;
  strength: string;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  availability: AvailabilityStatus;
  errors: string[];
  isDuplicate: boolean;
}

function validateRecords(rawRows: Array<Record<string, unknown>>): {
  previewRows: ParsedValidationRow[];
  validRows: BulkImportRowInput[];
  duplicates: string[];
  errorList: Array<{ row: number; reason: string }>;
} {
  const seenCodes = new Map<string, number>();
  const duplicates: string[] = [];
  const errorList: Array<{ row: number; reason: string }> = [];
  const previewRows: ParsedValidationRow[] = [];
  const validRows: BulkImportRowInput[] = [];

  rawRows.forEach((raw, idx) => {
    const rowNumber = idx + 2; // +1 for header row, +1 for 1-based indexing
    const normalized: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) {
      normalized[normalizeKey(k)] = v === null || v === undefined ? "" : String(v).trim();
    }

    const code = (
      normalized["medicineid"] ||
      normalized["medicinecode"] ||
      normalized["id"] ||
      normalized["code"] ||
      ""
    ).toUpperCase();
    const name = normalized["medicinename"] || normalized["name"] || "";
    const brand_name = normalized["brand"] || normalized["brandname"] || "";
    const strength = normalized["strength"] || "";
    const mrpRaw = normalized["mrp"] || "";
    const sellingRaw = normalized["sellingprice"] || normalized["price"] || mrpRaw;
    const qtyRaw = normalized["stockquantity"] || normalized["quantity"] || normalized["qty"] || "0";
    const availRaw = normalized["availability"] || normalized["status"] || "";

    const rowErrors: string[] = [];
    if (!code) rowErrors.push("Missing Medicine ID");
    if (!name) rowErrors.push("Missing Medicine Name");

    const mrp = Number(mrpRaw);
    if (!mrpRaw || Number.isNaN(mrp) || mrp < 0) rowErrors.push("Invalid MRP");

    const selling_price = Number(sellingRaw);
    if (sellingRaw === "" || Number.isNaN(selling_price) || selling_price < 0) {
      rowErrors.push("Invalid Selling Price");
    } else if (!Number.isNaN(mrp) && selling_price > mrp) {
      rowErrors.push("Selling Price exceeds MRP");
    }

    const stock_quantity = Number(qtyRaw);
    if (Number.isNaN(stock_quantity) || stock_quantity < 0 || !Number.isInteger(stock_quantity)) {
      rowErrors.push("Invalid Stock Quantity (must be whole number ≥ 0)");
    }

    const availability = mapAvailability(availRaw);
    if (!availability) {
      rowErrors.push(`Unknown Availability status "${availRaw}"`);
    }

    let isDuplicate = false;
    if (code) {
      const prevRow = seenCodes.get(code);
      if (prevRow !== undefined) {
        isDuplicate = true;
        duplicates.push(`${code} (rows ${prevRow} & ${rowNumber})`);
        rowErrors.push(`Duplicate Medicine ID (already on row ${prevRow})`);
      } else {
        seenCodes.set(code, rowNumber);
      }
    }

    const safeAvail: AvailabilityStatus = availability ?? "unconfirmed";
    previewRows.push({
      rowNumber,
      medicine_code: code,
      name,
      brand_name,
      strength,
      mrp: Number.isNaN(mrp) ? 0 : mrp,
      selling_price: Number.isNaN(selling_price) ? 0 : selling_price,
      stock_quantity: Number.isNaN(stock_quantity) ? 0 : stock_quantity,
      availability: safeAvail,
      errors: rowErrors,
      isDuplicate,
    });

    if (rowErrors.length === 0) {
      validRows.push({
        medicine_code: code,
        name,
        brand_name,
        strength,
        mrp,
        selling_price,
        stock_quantity,
        availability: safeAvail,
      });
    } else {
      errorList.push({ row: rowNumber, reason: rowErrors.join("; ") });
    }
  });

  return { previewRows, validRows, duplicates, errorList };
}

async function parseFileToRecords(file: File): Promise<{
  records: Array<Record<string, unknown>>;
  format: "csv" | "xlsx";
}> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".xlsx")) {
    const buffer = await file.arrayBuffer();
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(buffer);
    const worksheet = workbook.worksheets[0];
    if (!worksheet) return { records: [], format: "xlsx" };

    const headers: string[] = [];
    const records: Array<Record<string, unknown>> = [];
    worksheet.eachRow((row, rowIdx) => {
      const vals = row.values as Array<unknown>;
      if (rowIdx === 1) {
        for (let i = 1; i < vals.length; i++) {
          headers[i] = vals[i] ? String(vals[i]).trim() : `col_${i}`;
        }
      } else {
        const obj: Record<string, unknown> = {};
        let hasAny = false;
        for (let i = 1; i < headers.length; i++) {
          const val = vals[i];
          if (val !== undefined && val !== null && String(val).trim() !== "") hasAny = true;
          obj[headers[i]] = val && typeof val === "object" && "text" in val ? (val as { text: string }).text : val ?? "";
        }
        if (hasAny) records.push(obj);
      }
    });
    return { records, format: "xlsx" };
  }

  const text = await file.text();
  const parsed = Papa.parse<Record<string, unknown>>(text, {
    header: true,
    skipEmptyLines: true,
  });
  return { records: parsed.data || [], format: "csv" };
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminSession();
  if (errorResponse || !session) return errorResponse!;

  try {
    const form = await req.formData();
    const mode = String(form.get("mode") || "preview");
    const file = form.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { error: "Please upload a valid CSV or Excel (.xlsx) file." },
        { status: 400 }
      );
    }
    if (file.size > MAX_IMPORT_BYTES) {
      return NextResponse.json(
        { error: "File exceeds the 5 MB import limit." },
        { status: 400 }
      );
    }

    const { records, format } = await parseFileToRecords(file);
    if (records.length === 0) {
      return NextResponse.json(
        { error: "The uploaded file contains no data rows." },
        { status: 400 }
      );
    }

    const { previewRows, validRows, duplicates, errorList } = validateRecords(records);

    if (mode === "preview") {
      return NextResponse.json({
        file_name: file.name,
        file_format: format,
        total_rows: records.length,
        valid_count: validRows.length,
        error_count: errorList.length,
        duplicates,
        rows: previewRows,
      });
    }

    if (validRows.length === 0) {
      return NextResponse.json(
        { error: "No valid rows found to import. Fix validation errors first." },
        { status: 400 }
      );
    }

    const history = applyBulkStockImport(
      validRows,
      {
        file_name: file.name,
        file_format: format,
        total_rows: records.length,
        skipped_count: errorList.length,
        error_count: errorList.length,
        errors: errorList,
        duplicates,
      },
      session
    );

    return NextResponse.json({ success: true, history });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Bulk import failed." },
      { status: 400 }
    );
  }
}
