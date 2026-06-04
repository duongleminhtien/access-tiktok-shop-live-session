/**
 * VND money parsing + formatting.
 * Handles: "1.234.567 ₫" (VN grouping), "1,234,567" (EN grouping),
 * "1.234.567,89" (VN decimal comma), "1,234,567.89" (EN decimal dot),
 * "₫1234567", plain numbers, and empty values.
 */

/** Parse any spreadsheet cell into whole VND (rounded). Returns null when not a number. */
export function parseVnd(value: unknown): number | null {
  const n = parseFlexibleNumber(value);
  if (n === null) return null;
  return Math.round(n);
}

/** Parse a generic numeric cell (views, orders, ...). Returns null when not a number. */
export function parseFlexibleNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;

  let s = String(value).trim();
  if (!s) return null;

  // strip currency symbols, spaces (incl. non-breaking), and percent
  s = s.replace(/[₫đĐ%\s  ]/g, "").replace(/VND/gi, "");
  if (!s || s === "-" || s === "--") return null;

  const negative = s.startsWith("-") || (s.startsWith("(") && s.endsWith(")"));
  s = s.replace(/[()-]/g, "");

  const hasDot = s.includes(".");
  const hasComma = s.includes(",");

  if (hasDot && hasComma) {
    // The LAST separator is the decimal separator
    const lastDot = s.lastIndexOf(".");
    const lastComma = s.lastIndexOf(",");
    const decimalSep = lastDot > lastComma ? "." : ",";
    const groupSep = decimalSep === "." ? "," : ".";
    s = s.split(groupSep).join("");
    if (decimalSep === ",") s = s.replace(",", ".");
  } else if (hasDot || hasComma) {
    const sep = hasDot ? "." : ",";
    const parts = s.split(sep);
    if (parts.length > 2) {
      // multiple separators -> grouping: 1.234.567
      s = parts.join("");
    } else {
      // single separator: "1.234" with exactly 3 trailing digits -> grouping; else decimal
      const tail = parts[1] ?? "";
      if (tail.length === 3 && parts[0].length > 0) {
        s = parts.join("");
      } else if (sep === ",") {
        s = parts.join(".");
      }
      // sep === "." with non-3 tail -> already decimal dot
    }
  }

  if (!/^\d*\.?\d+$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

const vndFull = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const vndCompact = new Intl.NumberFormat("vi-VN", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const intFmt = new Intl.NumberFormat("vi-VN");

/** "1.234.567 ₫" */
export function formatVnd(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return vndFull.format(n);
}

/** "1,2 Tr ₫" — for chart axes and KPI cards */
export function formatVndCompact(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return `${vndCompact.format(n)} ₫`;
}

/** "12.345" */
export function formatInt(n: number | null | undefined): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  return intFmt.format(n);
}

/** 0.01234 -> "1,23%" */
export function formatPercent(ratio: number | null | undefined): string {
  if (ratio === null || ratio === undefined || !Number.isFinite(ratio)) return "—";
  return `${(ratio * 100).toLocaleString("vi-VN", { maximumFractionDigits: 2 })}%`;
}
