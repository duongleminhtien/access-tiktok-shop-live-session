import Link from "next/link";
import type { Session } from "@/lib/store";
import { formatInt, formatPercent, formatVnd } from "@/lib/money";
import { formatDuration, formatVnDateTime } from "@/lib/time";

export type SortKey =
  | "started_at"
  | "views"
  | "viewers"
  | "orders"
  | "gmv"
  | "gpm"
  | "conversion"
  | "duration";

const COLUMNS: { key: SortKey; label: string; align?: "right" }[] = [
  { key: "started_at", label: "Live session" },
  { key: "duration", label: "Duration", align: "right" },
  { key: "views", label: "Views", align: "right" },
  { key: "viewers", label: "Viewers", align: "right" },
  { key: "orders", label: "Orders", align: "right" },
  { key: "gmv", label: "GMV", align: "right" },
  { key: "gpm", label: "GPM", align: "right" },
  { key: "conversion", label: "Conv.", align: "right" },
];

function sortValue(s: Session, key: SortKey): number {
  switch (key) {
    case "started_at": return s.startedAt?.getTime() ?? 0;
    case "views": return s.views;
    case "viewers": return s.viewers;
    case "orders": return s.orders;
    case "gmv": return s.gmvVnd;
    case "gpm": return s.gpmVnd ?? -1;
    case "conversion": return s.conversionRate ?? -1;
    case "duration": return s.durationSeconds ?? -1;
  }
}

export function sortSessions(sessions: Session[], key: SortKey, dir: "asc" | "desc"): Session[] {
  const mul = dir === "asc" ? 1 : -1;
  return [...sessions].sort((a, b) => (sortValue(a, key) - sortValue(b, key)) * mul);
}

export default function SessionsTable({
  sessions,
  sort,
  dir,
  basePath = "/sessions",
}: {
  sessions: Session[];
  sort: SortKey;
  dir: "asc" | "desc";
  basePath?: string;
}) {
  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[820px] text-sm">
        <thead>
          <tr className="border-b border-[var(--color-line)] text-left text-xs uppercase tracking-wider text-[var(--color-ink-faint)]">
            {COLUMNS.map((c) => {
              const active = sort === c.key;
              const nextDir = active && dir === "desc" ? "asc" : "desc";
              return (
                <th key={c.key} className={`px-4 py-3 font-medium ${c.align === "right" ? "text-right" : ""}`}>
                  <Link
                    href={`${basePath}?sort=${c.key}&dir=${nextDir}`}
                    className={`inline-flex items-center gap-1 hover:text-white ${active ? "text-white" : ""}`}
                  >
                    {c.label}
                    {active && <span className="text-[var(--color-cyan)]">{dir === "desc" ? "↓" : "↑"}</span>}
                  </Link>
                </th>
              );
            })}
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => (
            <tr key={s.id} className="border-b border-[var(--color-line)]/60 transition-colors hover:bg-white/[0.03]">
              <td className="px-4 py-3">
                <Link href={`/sessions/${s.id}`} className="block">
                  <span className="font-medium text-white">{formatVnDateTime(s.startedAt)}</span>
                  <span className="mt-0.5 block max-w-[260px] truncate text-xs text-[var(--color-ink-dim)]">
                    {s.title ?? "Untitled live"}
                  </span>
                </Link>
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{formatDuration(s.durationSeconds)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatInt(s.views)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatInt(s.viewers)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatInt(s.orders)}</td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums text-white">{formatVnd(s.gmvVnd)}</td>
              <td className="px-4 py-3 text-right tabular-nums text-[var(--color-cyan)]">{formatVnd(s.gpmVnd)}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatPercent(s.conversionRate)}</td>
              <td className="px-4 py-3 text-right">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    s.source === "api"
                      ? "bg-[var(--color-cyan)]/10 text-[var(--color-cyan)]"
                      : "bg-white/[0.06] text-[var(--color-ink-dim)]"
                  }`}
                >
                  {s.source}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
