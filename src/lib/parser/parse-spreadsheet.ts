import * as XLSX from "xlsx";
import { matchHeader, normalizeHeader, type CanonicalField } from "./header-map";
import { computeDedupeKey } from "./dedupe";
import { NormalizedSession, type ParseResult } from "./types";
import { parseFlexibleNumber, parseVnd } from "@/lib/money";
import { parseDuration, parseVnDateTime, vnWallTimeToUtc } from "@/lib/time";

/**
 * Parse a Seller Center LIVE export (.xlsx or .csv) into normalized sessions.
 * - Finds the real header row even when title rows sit above it
 * - Maps EN + VI headers via header-map.ts
 * - Reports unmatched columns instead of silently dropping data
 * - Skips "Total / Tổng" summary rows
 * - Collapses duplicate sessions inside one file
 *
 * Cells are read RAW (strings stay strings, dates stay Excel serial numbers) so that
 * SheetJS's locale-dependent reformatting can never corrupt VN dates. Serial dates are
 * converted deterministically via SSF.parse_date_code and treated as VN wall time.
 */
export function parseSpreadsheet(data: Uint8Array | ArrayBuffer, sourceFile: string | null): ParseResult {
  const bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : data;
  // ZIP ("PK") = .xlsx, CFB (D0 CF) = legacy .xls — anything else is text/CSV.
  const isBinary = (bytes[0] === 0x50 && bytes[1] === 0x4b) || (bytes[0] === 0xd0 && bytes[1] === 0xcf);
  const wb = isBinary
    ? XLSX.read(bytes, {
        type: "buffer",
        raw: true,
        cellDates: false, // keep dates as serial numbers (converted below)
      })
    : // Decode CSV as UTF-8 ourselves — SheetJS defaults BOM-less CSV to cp1252,
      // which destroys Vietnamese headers ("Lượt xem" -> "LÆ°á»£t xem").
      XLSX.read(new TextDecoder("utf-8").decode(bytes).replace(/^﻿/, ""), {
        type: "string",
        raw: true,
      });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) {
    return { sessions: [], unmatchedColumns: [], skippedRows: 0, totalRows: 0 };
  }
  const ws = wb.Sheets[sheetName];

  const grid: unknown[][] = XLSX.utils.sheet_to_json(ws, {
    header: 1,
    raw: true,
    defval: "",
    blankrows: false,
  });

  // Locate the header row: first of the top 10 rows with >= 2 known headers
  let headerRowIdx = -1;
  for (let i = 0; i < Math.min(grid.length, 10); i++) {
    const hits = grid[i].filter((c) => c && matchHeader(String(c)) !== null).length;
    if (hits >= 2) {
      headerRowIdx = i;
      break;
    }
  }
  if (headerRowIdx === -1) {
    return {
      sessions: [],
      unmatchedColumns: (grid[0] ?? []).map(String).filter(Boolean),
      skippedRows: 0,
      totalRows: 0,
    };
  }

  const headers = grid[headerRowIdx].map((h) => String(h ?? "").trim());
  const fieldByCol: (CanonicalField | null)[] = headers.map((h) => (h ? matchHeader(h) : null));
  const unmatchedColumns = [...new Set(headers.filter((h, i) => h && fieldByCol[i] === null))];

  const byKey = new Map<string, NormalizedSession>();
  let skippedRows = 0;
  let totalRows = 0;

  for (let r = headerRowIdx + 1; r < grid.length; r++) {
    const row = grid[r];
    if (!row || row.every((c) => String(c ?? "").trim() === "")) continue;
    totalRows++;

    const raw: Record<string, unknown> = {};
    const cells: Partial<Record<CanonicalField, unknown>> = {};
    for (let c = 0; c < headers.length; c++) {
      const value = row[c] ?? "";
      if (headers[c]) raw[headers[c]] = value;
      const field = fieldByCol[c];
      if (field && cells[field] === undefined) cells[field] = value;
    }

    // Skip "Total"/"Tổng" summary rows
    const firstCell = normalizeHeader(String(row[0] ?? ""));
    if (firstCell === "total" || firstCell === "tong" || firstCell === "tong cong") {
      skippedRows++;
      continue;
    }

    const liveId = extractLiveId(cells.tts_live_id);
    const startedAt = toDate(cells.started_at);
    const endedAt = toDate(cells.ended_at);
    let durationSeconds = extractDuration(cells.duration);
    if (durationSeconds === null && startedAt && endedAt) {
      const diff = Math.round((endedAt.getTime() - startedAt.getTime()) / 1000);
      durationSeconds = diff > 0 ? diff : null;
    }

    const dedupeKey = computeDedupeKey(liveId, startedAt);
    if (!dedupeKey) {
      skippedRows++;
      continue;
    }

    const session = NormalizedSession.parse({
      source: "upload" as const,
      tts_live_id: liveId,
      dedupe_key: dedupeKey,
      title: cells.title ? String(cells.title) : null,
      started_at: startedAt,
      ended_at: endedAt,
      duration_seconds: durationSeconds,
      views: toCount(cells.views),
      viewers: toCount(cells.viewers),
      orders: toCount(cells.orders),
      gmv_vnd: Math.max(0, parseVnd(cells.gmv_vnd as never) ?? 0),
      raw_data: raw,
      source_file: sourceFile,
    });

    byKey.set(dedupeKey, session); // duplicates inside one file: last row wins
  }

  return { sessions: [...byKey.values()], unmatchedColumns, skippedRows, totalRows };
}

/** Excel serial date -> UTC Date, treating the serial's wall time as Vietnam time. */
function excelSerialToUtc(serial: number): Date | null {
  const ssf = (XLSX as unknown as { SSF: { parse_date_code: (v: number) => { y: number; m: number; d: number; H: number; M: number; S: number } | null } }).SSF;
  const p = ssf.parse_date_code(serial);
  if (!p) return null;
  return vnWallTimeToUtc(p.y, p.m, p.d, p.H, p.M, Math.round(p.S));
}

function toDate(value: unknown): Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === "number") {
    // Excel date serial (sanity range: years ~1950..2100)
    if (value > 18000 && value < 80000) return excelSerialToUtc(value);
    // epoch seconds/ms
    if (value > 1e9) return new Date(value > 1e12 ? value : value * 1000);
    return null;
  }
  return parseVnDateTime(String(value));
}

function extractDuration(value: unknown): number | null {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    // Excel time cell ("1:30:00") = fraction of a day
    if (value > 0 && value < 1) return Math.round(value * 86400);
    return Math.round(value); // plain seconds
  }
  return parseDuration(value);
}

function extractLiveId(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") {
    // Big TikTok ids exceed JS safe integers — precision is already lost, so the id
    // can no longer be trusted as a stable cross-source key.
    if (value > Number.MAX_SAFE_INTEGER) return null;
    return String(value);
  }
  const s = String(value).trim();
  if (!s || /e\+/i.test(s)) return null; // scientific notation = mangled id
  return s;
}

function toCount(value: unknown): number {
  return Math.max(0, Math.round(parseFlexibleNumber(value as never) ?? 0));
}
