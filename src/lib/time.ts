/**
 * Time helpers for Asia/Ho_Chi_Minh (fixed UTC+7, no DST).
 * Rule: store UTC everywhere; convert only at parse (export files are VN wall time)
 * and at display.
 */

export const VN_TZ = "Asia/Ho_Chi_Minh";
const VN_OFFSET_MS = 7 * 3600 * 1000;

/** Build a UTC Date from Vietnam wall-clock components. */
export function vnWallTimeToUtc(
  year: number,
  month1: number, // 1-12
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): Date {
  return new Date(Date.UTC(year, month1 - 1, day, hour, minute, second) - VN_OFFSET_MS);
}

/**
 * Parse a date-time string from a Seller Center export into a UTC Date.
 * Strings WITHOUT an explicit offset are interpreted as Vietnam local time.
 * Supported: "2025-06-01 19:30[:00]", "2025-06-01T19:30:00(+07:00|Z)",
 * "01/06/2025 19:30[:00]" (DD/MM/YYYY — VN convention), "01-06-2025 19:30",
 * "19:30 01/06/2025".
 */
export function parseVnDateTime(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  if (typeof value !== "string" && typeof value !== "number") return null;
  const s = String(value).trim();
  if (!s) return null;

  // Explicit offset / Zulu -> trust it
  if (/[zZ]$|[+-]\d{2}:?\d{2}$/.test(s) && /\d{4}-\d{2}-\d{2}/.test(s)) {
    const d = new Date(s);
    return Number.isNaN(d.getTime()) ? null : d;
  }

  // ISO-ish without offset: 2025-06-01 19:30:00 / 2025-06-01T19:30 / 2025-06-01
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (m) {
    return vnWallTimeToUtc(+m[1], +m[2], +m[3], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
  }

  // DD/MM/YYYY [HH:mm[:ss]]  or  DD-MM-YYYY ...
  m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?:[ ,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/);
  if (m) {
    return vnWallTimeToUtc(+m[3], +m[2], +m[1], +(m[4] ?? 0), +(m[5] ?? 0), +(m[6] ?? 0));
  }

  // HH:mm DD/MM/YYYY
  m = s.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?[ ,]+(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (m) {
    return vnWallTimeToUtc(+m[6], +m[5], +m[4], +m[1], +m[2], +(m[3] ?? 0));
  }

  return null;
}

/**
 * Parse a live duration into seconds.
 * Supported: "1h 23m 45s", "1 giờ 23 phút 45 giây", "83m", "1:23:45", "23:45" (MM:SS),
 * plain number (treated as seconds).
 */
export function parseDuration(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return Number.isFinite(value) ? Math.round(value) : null;

  let s = String(value).trim().toLowerCase();
  if (!s) return null;

  // strip diacritics so "giờ"->"gio", "phút"->"phut", "giây"->"giay"
  s = s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d");

  // colon format
  let m = s.match(/^(\d+):(\d{1,2}):(\d{1,2})$/);
  if (m) return +m[1] * 3600 + +m[2] * 60 + +m[3];
  m = s.match(/^(\d+):(\d{1,2})$/);
  if (m) return +m[1] * 60 + +m[2]; // MM:SS

  // unit tokens (en + vi)
  const hours = s.match(/(\d+(?:[.,]\d+)?)\s*(?:h\b|hr|hours?|gio\b)/);
  const minutes = s.match(/(\d+(?:[.,]\d+)?)\s*(?:m\b|min|minutes?|phut\b|p\b)/);
  const seconds = s.match(/(\d+(?:[.,]\d+)?)\s*(?:s\b|sec|seconds?|giay\b)/);
  if (hours || minutes || seconds) {
    const toNum = (x: RegExpMatchArray | null) => (x ? parseFloat(x[1].replace(",", ".")) : 0);
    return Math.round(toNum(hours) * 3600 + toNum(minutes) * 60 + toNum(seconds));
  }

  // plain number -> seconds
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) ? Math.round(n) : null;
}

/** Shift a UTC date by +7h, then read UTC components = VN wall clock. */
function vnShifted(date: Date): Date {
  return new Date(date.getTime() + VN_OFFSET_MS);
}

export function vnHour(date: Date): number {
  return vnShifted(date).getUTCHours();
}

/** 0 = Monday ... 6 = Sunday (VN convention: week starts Monday) */
export function vnWeekdayMon0(date: Date): number {
  const d = vnShifted(date).getUTCDay(); // 0=Sun..6=Sat
  return (d + 6) % 7;
}

const dateTimeFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: VN_TZ,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: VN_TZ,
  day: "2-digit",
  month: "short",
});

export function formatVnDateTime(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return dateTimeFmt.format(d);
}

export function formatVnDateShort(date: Date | string | null | undefined): string {
  if (!date) return "—";
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds) || seconds <= 0) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m.toString().padStart(2, "0")}m`;
  const sRem = Math.round(seconds % 60);
  return `${m}m ${sRem.toString().padStart(2, "0")}s`;
}

export const VN_WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
