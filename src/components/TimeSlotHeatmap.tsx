import { VN_WEEKDAY_LABELS } from "@/lib/time";
import { formatVndCompact } from "@/lib/money";

export interface HeatCell {
  gmv: number;
  count: number;
}

/**
 * Weekday × hour grid (Vietnam time). Color intensity = total GMV in that slot.
 * Server component — no client JS needed.
 */
export default function TimeSlotHeatmap({ cells }: { cells: HeatCell[][] }) {
  const max = Math.max(1, ...cells.flat().map((c) => c.gmv));
  return (
    <div className="overflow-x-auto">
      <div className="min-w-[640px]">
        {/* hour header */}
        <div className="mb-1 grid grid-cols-[44px_repeat(24,1fr)] gap-[3px] text-[10px] text-[var(--color-ink-faint)]">
          <div />
          {Array.from({ length: 24 }, (_, h) => (
            <div key={h} className="text-center">
              {h % 3 === 0 ? h : ""}
            </div>
          ))}
        </div>
        {cells.map((row, d) => (
          <div key={d} className="mb-[3px] grid grid-cols-[44px_repeat(24,1fr)] gap-[3px]">
            <div className="flex items-center text-[11px] text-[var(--color-ink-dim)]">{VN_WEEKDAY_LABELS[d]}</div>
            {row.map((cell, h) => {
              const intensity = cell.gmv / max;
              const bg =
                cell.count === 0
                  ? "rgba(255,255,255,0.03)"
                  : `rgba(254, 44, 85, ${0.12 + intensity * 0.78})`;
              return (
                <div
                  key={h}
                  className="aspect-square min-h-[16px] rounded-[4px]"
                  style={{ background: bg }}
                  title={
                    cell.count === 0
                      ? `${VN_WEEKDAY_LABELS[d]} ${h}:00 — no lives`
                      : `${VN_WEEKDAY_LABELS[d]} ${h}:00 — ${formatVndCompact(cell.gmv)} from ${cell.count} live${cell.count > 1 ? "s" : ""}`
                  }
                />
              );
            })}
          </div>
        ))}
        <p className="mt-2 text-[11px] text-[var(--color-ink-faint)]">
          Darker red = more GMV started in that hour (Vietnam time). Hover a cell for details.
        </p>
      </div>
    </div>
  );
}
