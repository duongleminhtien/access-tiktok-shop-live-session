import Link from "next/link";
import CompareView, { type CompareItem } from "@/components/CompareView";
import TimeSlotHeatmap, { type HeatCell } from "@/components/TimeSlotHeatmap";
import { getAllSessions } from "@/lib/queries";
import { formatVnDateShort, formatVnDateTime, vnHour, vnWeekdayMon0 } from "@/lib/time";
import type { MetricKey } from "@/lib/metric-defs";

export const dynamic = "force-dynamic";

export default async function ComparePage() {
  const { sessions, dbError } = await getAllSessions();

  if (dbError || sessions.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Compare sessions</h1>
        <div className="card p-10 text-center text-sm text-[var(--color-ink-dim)]">
          {dbError ?? (
            <>
              Nothing to compare yet — <Link className="text-[var(--color-cyan)] underline" href="/upload">upload an export</Link> first.
            </>
          )}
        </div>
      </div>
    );
  }

  const items: CompareItem[] = sessions.map((s) => ({
    id: s.id,
    label: `${formatVnDateShort(s.startedAt)} · ${formatVnDateTime(s.startedAt).split(", ")[1] ?? ""}`.trim(),
    title: s.title ?? "Untitled live",
    values: {
      gmvVnd: s.gmvVnd,
      gpmVnd: s.gpmVnd,
      views: s.views,
      viewers: s.viewers,
      orders: s.orders,
      conversionRate: s.conversionRate,
      aovVnd: s.aovVnd,
      gmvPerHourVnd: s.gmvPerHourVnd,
      durationSeconds: s.durationSeconds,
    } satisfies Record<MetricKey, number | null>,
  }));

  // weekday × hour heatmap (VN time) of GMV by live start
  const cells: HeatCell[][] = Array.from({ length: 7 }, () =>
    Array.from({ length: 24 }, () => ({ gmv: 0, count: 0 }))
  );
  for (const s of sessions) {
    if (!s.startedAt) continue;
    const d = vnWeekdayMon0(s.startedAt);
    const h = vnHour(s.startedAt);
    cells[d][h].gmv += s.gmvVnd;
    cells[d][h].count += 1;
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-bold">Compare sessions</h1>
        <p className="text-sm text-[var(--color-ink-dim)]">
          Pick sessions, choose a metric, find your winners and your best time slot.
        </p>
      </header>

      <CompareView items={items} />

      <section className="card p-5">
        <h2 className="mb-3 font-semibold">
          Best time slots <span className="text-xs font-normal text-[var(--color-ink-faint)]">(GMV by live start hour, all sessions)</span>
        </h2>
        <TimeSlotHeatmap cells={cells} />
      </section>
    </div>
  );
}
