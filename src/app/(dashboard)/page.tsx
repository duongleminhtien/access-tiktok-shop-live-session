import Link from "next/link";
import KpiCard from "@/components/KpiCard";
import TrendChart, { type TrendPoint } from "@/components/TrendChart";
import RankingChart from "@/components/RankingChart";
import { getAllSessions } from "@/lib/queries";
import { formatInt, formatPercent, formatVnd, formatVndCompact } from "@/lib/money";
import { formatVnDateShort, formatVnDateTime } from "@/lib/time";
import { gpm } from "@/lib/metrics";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const { sessions, dbError } = await getAllSessions();

  if (dbError) {
    return (
      <PageShell>
        <div className="card border-[var(--color-warn)]/30 p-6 text-sm">
          <p className="font-semibold text-[var(--color-warn)]">Database not ready</p>
          <p className="mt-1 text-[var(--color-ink-dim)]">{dbError}</p>
        </div>
      </PageShell>
    );
  }

  if (sessions.length === 0) {
    return (
      <PageShell>
        <div className="card flex flex-col items-center gap-4 p-12 text-center">
          <div className="text-5xl">📊</div>
          <h2 className="text-lg font-semibold">No live sessions yet</h2>
          <p className="max-w-md text-sm text-[var(--color-ink-dim)]">
            Export your LIVE data from TikTok Shop Seller Center (Analytics → LIVE), then upload the file here.
            Mỗi phiên live sẽ được tổng hợp và so sánh tự động.
          </p>
          <Link href="/upload" className="btn-primary">Upload your first export</Link>
        </div>
      </PageShell>
    );
  }

  const totalGmv = sessions.reduce((a, s) => a + s.gmvVnd, 0);
  const totalViews = sessions.reduce((a, s) => a + s.views, 0);
  const totalOrders = sessions.reduce((a, s) => a + s.orders, 0);
  const overallGpm = gpm(totalGmv, totalViews);
  const overallConv = totalViews > 0 ? totalOrders / totalViews : null;

  const best = [...sessions].sort((a, b) => b.gmvVnd - a.gmvVnd)[0];

  const trend: TrendPoint[] = sessions
    .filter((s) => s.startedAt)
    .sort((a, b) => a.startedAt!.getTime() - b.startedAt!.getTime())
    .map((s) => ({ label: formatVnDateShort(s.startedAt), gmv: s.gmvVnd, gpm: s.gpmVnd }));

  const top5 = [...sessions]
    .sort((a, b) => b.gmvVnd - a.gmvVnd)
    .slice(0, 5)
    .map((s) => ({
      name: `${formatVnDateShort(s.startedAt)} · ${(s.title ?? "Untitled").slice(0, 18)}`,
      value: s.gmvVnd,
      pretty: formatVnd(s.gmvVnd),
    }));

  return (
    <PageShell>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total GMV" value={formatVndCompact(totalGmv)} sub={formatVnd(totalGmv)} accent="rose" />
        <KpiCard label="Live sessions" value={formatInt(sessions.length)} sub={`best: ${formatVnDateShort(best?.startedAt)}`} />
        <KpiCard label="Total views" value={formatInt(totalViews)} accent="cyan" />
        <KpiCard label="Total orders" value={formatInt(totalOrders)} />
        <KpiCard label="Overall GPM" value={formatVndCompact(overallGpm)} sub="GMV per 1,000 views" accent="cyan" />
        <KpiCard label="Conversion" value={formatPercent(overallConv)} sub="orders ÷ views" accent="good" />
      </div>

      <section className="card p-5">
        <header className="mb-4 flex items-baseline justify-between">
          <h2 className="font-semibold">GMV & GPM per live session</h2>
          <span className="text-xs text-[var(--color-ink-faint)]">
            <span className="text-[#fe2c55]">●</span> GMV&nbsp;&nbsp;<span className="text-[#25f4ee]">●</span> GPM
          </span>
        </header>
        <TrendChart data={trend} />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="mb-4 font-semibold">Top 5 lives by GMV</h2>
          <RankingChart items={top5} title="GMV" />
        </section>

        <section className="card p-5">
          <h2 className="mb-4 font-semibold">Latest live</h2>
          {best && (
            <LatestCard
              title={sessions[0].title ?? "Untitled live"}
              when={formatVnDateTime(sessions[0].startedAt)}
              rows={[
                ["GMV", formatVnd(sessions[0].gmvVnd)],
                ["GPM", formatVnd(sessions[0].gpmVnd)],
                ["Views", formatInt(sessions[0].views)],
                ["Orders", formatInt(sessions[0].orders)],
                ["Conversion", formatPercent(sessions[0].conversionRate)],
              ]}
              href={`/sessions/${sessions[0].id}`}
            />
          )}
        </section>
      </div>
    </PageShell>
  );
}

function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <header className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Overview</h1>
          <p className="text-sm text-[var(--color-ink-dim)]">All numbers in VND · times in Vietnam (GMT+7)</p>
        </div>
        <Link href="/compare" className="btn-ghost">Compare sessions →</Link>
      </header>
      {children}
    </div>
  );
}

function LatestCard({
  title,
  when,
  rows,
  href,
}: {
  title: string;
  when: string;
  rows: [string, string][];
  href: string;
}) {
  return (
    <Link href={href} className="block rounded-xl border border-[var(--color-line)] p-4 transition-colors hover:border-[#34344a]">
      <p className="truncate font-medium text-white">{title}</p>
      <p className="text-xs text-[var(--color-ink-faint)]">{when}</p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm sm:grid-cols-3">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-[11px] uppercase tracking-wide text-[var(--color-ink-faint)]">{k}</dt>
            <dd className="font-semibold tabular-nums">{v}</dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}
