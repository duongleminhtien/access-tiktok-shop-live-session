import type { Session } from "@/lib/store";
import { formatInt, formatPercent, formatVnd, formatVndCompact } from "@/lib/money";
import { formatDuration } from "@/lib/time";

export type MetricKey =
  | "gmvVnd"
  | "gpmVnd"
  | "views"
  | "viewers"
  | "orders"
  | "conversionRate"
  | "aovVnd"
  | "gmvPerHourVnd"
  | "durationSeconds";

export interface MetricDef {
  key: MetricKey;
  label: string;
  hint: string;
  format: (v: number | null) => string;
  /** compact form for chart axes */
  formatShort: (v: number | null) => string;
}

const vnd = (v: number | null) => formatVnd(v);
const vndShort = (v: number | null) => formatVndCompact(v);
const int = (v: number | null) => formatInt(v);
const pct = (v: number | null) => formatPercent(v);

export const METRICS: MetricDef[] = [
  { key: "gmvVnd", label: "GMV", hint: "Total revenue of the live", format: vnd, formatShort: vndShort },
  { key: "gpmVnd", label: "GPM", hint: "GMV per 1,000 views", format: vnd, formatShort: vndShort },
  { key: "views", label: "Views", hint: "Total views", format: int, formatShort: int },
  { key: "viewers", label: "Viewers", hint: "Unique viewers", format: int, formatShort: int },
  { key: "orders", label: "Orders", hint: "Paid orders", format: int, formatShort: int },
  { key: "conversionRate", label: "Conversion", hint: "Orders ÷ views", format: pct, formatShort: pct },
  { key: "aovVnd", label: "AOV", hint: "Average order value", format: vnd, formatShort: vndShort },
  { key: "gmvPerHourVnd", label: "GMV / hour", hint: "Revenue speed", format: vnd, formatShort: vndShort },
  { key: "durationSeconds", label: "Duration", hint: "Live length", format: formatDuration, formatShort: formatDuration },
];

export const METRIC_BY_KEY = Object.fromEntries(METRICS.map((m) => [m.key, m])) as Record<MetricKey, MetricDef>;

export function metricValue(s: Session, key: MetricKey): number | null {
  const v = s[key];
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}
