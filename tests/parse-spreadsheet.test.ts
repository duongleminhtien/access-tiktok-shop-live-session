import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseSpreadsheet } from "@/lib/parser/parse-spreadsheet";

function toXlsx(rows: unknown[][]): Uint8Array {
  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "LIVE");
  return new Uint8Array(XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer);
}

function toCsv(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

describe("parseSpreadsheet — English CSV", () => {
  it("parses a simple English export", () => {
    const csv = toCsv(
      [
        "Live title,Start time,Duration,Views,Viewers,SKU Orders,GMV",
        'Sale 6.6,2025-06-01 19:30:00,1h 30m,12000,3400,150,"15,500,000"',
        'Mid week,2025-06-03 20:00:00,45m,5000,1800,40,"4,200,000"',
      ].join("\n")
    );
    const result = parseSpreadsheet(csv, "en.csv");
    expect(result.sessions).toHaveLength(2);
    expect(result.unmatchedColumns).toEqual([]);

    const s = result.sessions[0];
    expect(s.title).toBe("Sale 6.6");
    expect(s.views).toBe(12000);
    expect(s.orders).toBe(150);
    expect(s.gmv_vnd).toBe(15500000);
    expect(s.duration_seconds).toBe(5400);
    expect(s.started_at?.toISOString()).toBe("2025-06-01T12:30:00.000Z");
  });
});

describe("parseSpreadsheet — Vietnamese CSV (UTF-8, no BOM)", () => {
  it("decodes Vietnamese headers as UTF-8, not cp1252", () => {
    const csv = toCsv(
      [
        "Tên phiên live,Thời gian bắt đầu,Thời lượng,Lượt xem,Người xem,Đơn hàng,Doanh thu (₫)",
        'Sale lớn,01/06/2026 20:00,1 giờ 30 phút,"12.000","3.400",150,"15.500.000 ₫"',
      ].join("\n")
    );
    const result = parseSpreadsheet(csv, "vi.csv");
    expect(result.unmatchedColumns).toEqual([]);
    expect(result.sessions).toHaveLength(1);
    expect(result.sessions[0].gmv_vnd).toBe(15500000);
    expect(result.sessions[0].views).toBe(12000);
  });

  it("handles a UTF-8 BOM", () => {
    const bom = new Uint8Array([0xef, 0xbb, 0xbf]);
    const body = toCsv("Lượt xem,Doanh thu,Thời gian bắt đầu\n100,200000,2026-06-01 19:00");
    const withBom = new Uint8Array(bom.length + body.length);
    withBom.set(bom);
    withBom.set(body, bom.length);
    const result = parseSpreadsheet(withBom, "bom.csv");
    expect(result.unmatchedColumns).toEqual([]);
    expect(result.sessions).toHaveLength(1);
  });
});

describe("parseSpreadsheet — Vietnamese XLSX", () => {
  it("parses Vietnamese headers and ₫ amounts", () => {
    const data = toXlsx([
      ["Tên phiên live", "Thời gian bắt đầu", "Thời lượng", "Lượt xem", "Người xem", "Đơn hàng", "Doanh thu (₫)"],
      ["Sale lớn", "01/06/2025 19:30", "1 giờ 30 phút", "12.000", "3.400", "150", "15.500.000 ₫"],
    ]);
    const result = parseSpreadsheet(data, "vi.xlsx");
    expect(result.unmatchedColumns).toEqual([]);
    expect(result.sessions).toHaveLength(1);

    const s = result.sessions[0];
    expect(s.title).toBe("Sale lớn");
    expect(s.views).toBe(12000);
    expect(s.viewers).toBe(3400);
    expect(s.orders).toBe(150);
    expect(s.gmv_vnd).toBe(15500000);
    expect(s.duration_seconds).toBe(5400);
    expect(s.started_at?.toISOString()).toBe("2025-06-01T12:30:00.000Z");
  });

  it("finds the header row below a title row and skips Tổng row", () => {
    const data = toXlsx([
      ["Báo cáo LIVE — TikTok Shop"],
      [],
      ["Thời gian bắt đầu", "Lượt xem", "Đơn hàng", "Doanh thu"],
      ["Tổng", "17.000", "190", "19.700.000"],
      ["01/06/2025 19:30", "12.000", "150", "15.500.000"],
      ["03/06/2025 20:00", "5.000", "40", "4.200.000"],
    ]);
    const result = parseSpreadsheet(data, "vi-total.xlsx");
    expect(result.sessions).toHaveLength(2);
    expect(result.skippedRows).toBe(1); // the Tổng row
  });
});

describe("parseSpreadsheet — dedupe & edge cases", () => {
  it("collapses duplicate sessions (same live id)", () => {
    const csv = toCsv(
      [
        "Live ID,Start time,Views,GMV",
        "abc123,2025-06-01 19:30,1000,500000",
        "abc123,2025-06-01 19:30,1200,600000",
      ].join("\n")
    );
    const result = parseSpreadsheet(csv, "dup.csv");
    expect(result.sessions).toHaveLength(1);
    expect(result.sessions[0].views).toBe(1200); // last wins
    expect(result.sessions[0].dedupe_key).toBe("live:abc123");
  });

  it("falls back to timestamp dedupe key when no live id", () => {
    const csv = toCsv(["Start time,Views,GMV", "2025-06-01 19:30,1000,500000"].join("\n"));
    const result = parseSpreadsheet(csv, "nokey.csv");
    expect(result.sessions[0].dedupe_key).toMatch(/^ts:\d+$/);
  });

  it("reports unmatched columns instead of dropping silently", () => {
    const csv = toCsv(["Start time,Views,GMV,Magic Column", "2025-06-01 19:30,1000,500000,xyz"].join("\n"));
    const result = parseSpreadsheet(csv, "extra.csv");
    expect(result.unmatchedColumns).toEqual(["Magic Column"]);
    expect(result.sessions[0].raw_data["Magic Column"]).toBe("xyz");
  });

  it("skips rows with no identity", () => {
    const csv = toCsv(["Title,Views,GMV", "No date row,1000,500000"].join("\n"));
    const result = parseSpreadsheet(csv, "noid.csv");
    expect(result.sessions).toHaveLength(0);
    expect(result.skippedRows).toBe(1);
  });

  it("returns headers as unmatched when nothing maps", () => {
    const csv = toCsv(["Foo,Bar", "1,2"].join("\n"));
    const result = parseSpreadsheet(csv, "junk.csv");
    expect(result.sessions).toHaveLength(0);
    expect(result.unmatchedColumns.length).toBeGreaterThan(0);
  });
});
