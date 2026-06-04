const ACCENTS = {
  rose: "from-[#fe2c55] to-[#ff7a95]",
  cyan: "from-[#25f4ee] to-[#7dd3fc]",
  good: "from-[#34d399] to-[#a7f3d0]",
  plain: "from-[#62647a] to-[#9b9dad]",
} as const;

export default function KpiCard({
  label,
  value,
  sub,
  accent = "plain",
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: keyof typeof ACCENTS;
}) {
  return (
    <div className="card relative overflow-hidden p-5">
      <div className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${ACCENTS[accent]} opacity-70`} />
      <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-ink-faint)]">{label}</p>
      <p className="mt-2 truncate text-2xl font-bold tabular-nums" title={value}>
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-[var(--color-ink-dim)]">{sub}</p>}
    </div>
  );
}
