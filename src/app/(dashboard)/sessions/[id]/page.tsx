import Link from "next/link";
import { notFound } from "next/navigation";
import KpiCard from "@/components/KpiCard";
import { getSessionById } from "@/lib/queries";
import { formatInt, formatPercent, formatVnd, formatVndCompact } from "@/lib/money";
import { formatDuration, formatVnDateTime } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function SessionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const { session: s, raw, dbError } = await getSessionById(id);
  if (dbError) {
    return <div className="card border-[var(--color-warn)]/30 p-6 text-sm text-[var(--color-ink-dim)]">{dbError}</div>;
  }
  if (!s) notFound();

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link href="/sessions" className="text-xs text-[var(--color-ink-faint)] hover:text-white">← All sessions</Link>
          <h1 className="mt-1 truncate text-xl font-bold">{s.title ?? "Untitled live"}</h1>
          <p className="text-sm text-[var(--color-ink-dim)]">
            {formatVnDateTime(s.startedAt)}
            {s.endedAt ? ` → ${formatVnDateTime(s.endedAt)}` : ""} · {formatDuration(s.durationSeconds)}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${
            s.source === "api" ? "bg-[var(--color-cyan)]/10 text-[var(--color-cyan)]" : "bg-white/[0.06] text-[var(--color-ink-dim)]"
          }`}
        >
          source: {s.source}
        </span>
      </header>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <KpiCard label="GMV" value={formatVndCompact(s.gmvVnd)} sub={formatVnd(s.gmvVnd)} accent="rose" />
        <KpiCard label="GPM" value={formatVndCompact(s.gpmVnd)} sub="GMV per 1,000 views" accent="cyan" />
        <KpiCard label="Views" value={formatInt(s.views)} accent="cyan" />
        <KpiCard label="Viewers" value={formatInt(s.viewers)} />
        <KpiCard label="Orders" value={formatInt(s.orders)} />
        <KpiCard label="Conversion" value={formatPercent(s.conversionRate)} sub="orders ÷ views" accent="good" />
        <KpiCard label="AOV" value={formatVndCompact(s.aovVnd)} sub="average order value" />
        <KpiCard label="GMV / hour" value={formatVndCompact(s.gmvPerHourVnd)} sub="revenue speed" accent="rose" />
      </div>

      <section className="card p-5 text-sm">
        <h2 className="mb-3 font-semibold">Session info</h2>
        <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
          <Row k="TikTok live ID" v={s.ttsLiveId ?? "—"} />
          <Row k="Imported from" v={s.sourceFile ?? (s.source === "api" ? "TikTok API" : "—")} />
        </dl>
        {raw && Object.keys(raw).length > 0 && (
          <details className="mt-4">
            <summary className="cursor-pointer text-xs text-[var(--color-ink-faint)] hover:text-white">
              Original row data (debug)
            </summary>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-black/40 p-3 text-xs text-[var(--color-ink-dim)]">
              {JSON.stringify(raw, null, 2)}
            </pre>
          </details>
        )}
      </section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4 border-b border-[var(--color-line)]/50 py-1.5">
      <dt className="text-[var(--color-ink-faint)]">{k}</dt>
      <dd className="truncate text-right">{v}</dd>
    </div>
  );
}
