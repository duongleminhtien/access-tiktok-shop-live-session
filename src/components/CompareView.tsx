"use client";

import { useMemo, useState } from "react";
import RankingChart from "@/components/RankingChart";
import { METRICS, METRIC_BY_KEY, type MetricKey } from "@/lib/metric-defs";

export interface CompareItem {
  id: string;
  label: string;
  title: string;
  values: Record<MetricKey, number | null>;
}

export default function CompareView({ items }: { items: CompareItem[] }) {
  const [metric, setMetric] = useState<MetricKey>("gmvVnd");
  const [selected, setSelected] = useState<string[]>(() => items.slice(0, 4).map((i) => i.id));

  const chosen = useMemo(() => items.filter((i) => selected.includes(i.id)), [items, selected]);
  const def = METRIC_BY_KEY[metric];

  const ranking = useMemo(
    () =>
      [...chosen]
        .sort((a, b) => (b.values[metric] ?? -1) - (a.values[metric] ?? -1))
        .map((i) => ({
          name: i.label,
          value: i.values[metric] ?? 0,
          pretty: def.format(i.values[metric]),
        })),
    [chosen, metric, def]
  );

  function toggle(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      {/* picker */}
      <aside className="card max-h-[560px] overflow-y-auto p-4">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Pick sessions</h2>
          <div className="flex gap-2 text-[11px]">
            <button className="text-[var(--color-cyan)] hover:underline" onClick={() => setSelected(items.map((i) => i.id))}>
              all
            </button>
            <button className="text-[var(--color-ink-faint)] hover:underline" onClick={() => setSelected([])}>
              none
            </button>
          </div>
        </div>
        <ul className="space-y-1">
          {items.map((i) => (
            <li key={i.id}>
              <label className="flex cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-sm hover:bg-white/[0.04]">
                <input
                  type="checkbox"
                  className="mt-1 accent-[#fe2c55]"
                  checked={selected.includes(i.id)}
                  onChange={() => toggle(i.id)}
                />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] text-white">{i.label}</span>
                  <span className="block truncate text-[11px] text-[var(--color-ink-faint)]">{i.title}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </aside>

      <div className="min-w-0 space-y-4">
        {/* metric selector */}
        <div className="card flex flex-wrap items-center gap-2 p-3">
          {METRICS.map((m) => (
            <button
              key={m.key}
              onClick={() => setMetric(m.key)}
              title={m.hint}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                metric === m.key
                  ? "bg-gradient-to-r from-[#fe2c55] to-[#ff5c7a] text-white"
                  : "text-[var(--color-ink-dim)] hover:bg-white/[0.05] hover:text-white"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {chosen.length === 0 ? (
          <div className="card p-10 text-center text-sm text-[var(--color-ink-dim)]">
            Select at least one session on the left.
          </div>
        ) : (
          <>
            <section className="card p-5">
              <h2 className="mb-3 font-semibold">
                Ranking by {def.label} <span className="text-xs font-normal text-[var(--color-ink-faint)]">({def.hint})</span>
              </h2>
              <RankingChart items={ranking} title={def.label} />
            </section>

            <section className="card overflow-x-auto p-5">
              <h2 className="mb-3 font-semibold">Side-by-side</h2>
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-line)] text-left text-xs uppercase tracking-wider text-[var(--color-ink-faint)]">
                    <th className="py-2 pr-4 font-medium">Metric</th>
                    {chosen.map((i) => (
                      <th key={i.id} className="px-3 py-2 text-right font-medium">
                        <span className="block max-w-[140px] truncate">{i.label}</span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {METRICS.map((m) => {
                    const bestVal = Math.max(...chosen.map((i) => i.values[m.key] ?? -Infinity));
                    return (
                      <tr key={m.key} className="border-b border-[var(--color-line)]/50">
                        <td className="py-2.5 pr-4 text-[var(--color-ink-dim)]" title={m.hint}>
                          {m.label}
                        </td>
                        {chosen.map((i) => {
                          const v = i.values[m.key];
                          const isBest = v !== null && v === bestVal && chosen.length > 1;
                          return (
                            <td
                              key={i.id}
                              className={`px-3 py-2.5 text-right tabular-nums ${
                                isBest ? "font-bold text-[var(--color-good)]" : ""
                              }`}
                            >
                              {m.format(v)}
                              {isBest && " ★"}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-2 text-[11px] text-[var(--color-ink-faint)]">★ = best of the selected sessions</p>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
