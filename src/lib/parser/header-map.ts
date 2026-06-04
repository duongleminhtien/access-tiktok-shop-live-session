/**
 * ★ THE single place where Seller Center export column names live. ★
 * If an upload reports "unmatched columns", add the header here — 1-line fix.
 *
 * Matching is case-insensitive and Vietnamese-diacritics-insensitive
 * ("Lượt xem" matches "luot xem").
 */

export type CanonicalField =
  | "tts_live_id"
  | "title"
  | "started_at"
  | "ended_at"
  | "duration"
  | "views"
  | "viewers"
  | "orders"
  | "gmv_vnd";

export const HEADER_MAP: Record<CanonicalField, string[]> = {
  tts_live_id: [
    "live id", "liveid", "room id", "id phien live", "ma live", "ma phien live", "id",
  ],
  title: [
    "live title", "title", "live name", "ten phien live", "tieu de", "chu de", "ten live",
  ],
  started_at: [
    "start time", "live start time", "started at", "launch time", "live time", "date",
    "thoi gian bat dau", "bat dau", "thoi gian phat song", "ngay phat song", "thoi gian",
  ],
  ended_at: [
    "end time", "ended at", "thoi gian ket thuc", "ket thuc",
  ],
  duration: [
    "duration", "live duration", "duration of live", "thoi luong", "thoi luong live",
    "thoi gian phat", "do dai",
  ],
  views: [
    "views", "total views", "video views", "live views", "view",
    "luot xem", "so luot xem", "tong luot xem",
  ],
  viewers: [
    "viewers", "unique viewers", "total viewers", "audience",
    "nguoi xem", "so nguoi xem", "tong nguoi xem", "khan gia",
  ],
  orders: [
    "orders", "sku orders", "paid orders", "orders paid", "total orders", "order",
    "don hang", "so don hang", "don", "so luong don hang", "don hang da thanh toan",
    "don hang sku",
  ],
  gmv_vnd: [
    "gmv", "revenue", "total revenue", "sales", "gross revenue", "gmv (vnd)", "live gmv",
    "doanh thu", "doanh so", "tong doanh thu", "doanh thu (d)", "gmv (d)",
  ],
};

/** lowercase + strip VN diacritics + collapse whitespace + drop bracketed units */
export function normalizeHeader(raw: string): string {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/\(.*?\)/g, " ") // "GMV (VND)" -> "gmv"
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

// Precompute normalized lookup: normalized header -> canonical field
const LOOKUP = new Map<string, CanonicalField>();
for (const [field, aliases] of Object.entries(HEADER_MAP) as [CanonicalField, string[]][]) {
  for (const alias of aliases) {
    LOOKUP.set(normalizeHeader(alias), field);
  }
}

/** Map a raw spreadsheet header to a canonical field, or null if unknown. */
export function matchHeader(raw: string): CanonicalField | null {
  return LOOKUP.get(normalizeHeader(raw)) ?? null;
}
