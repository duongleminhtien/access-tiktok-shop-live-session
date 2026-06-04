"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface RankingItem {
  name: string;
  value: number;
  /** preformatted value for the tooltip */
  pretty: string;
}

const PALETTE = ["#fe2c55", "#fb5876", "#f97f93", "#f7a3b1", "#8b8da0", "#6f7186", "#5c5e72", "#4d4f62"];

export default function RankingChart({ items, title }: { items: RankingItem[]; title: string }) {
  const height = Math.max(180, items.length * 44 + 40);
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ top: 4, right: 16, bottom: 4, left: 8 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="name"
            width={170}
            tick={{ fill: "#9b9dad", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: "rgba(255,255,255,0.03)" }}
            contentStyle={{ background: "#11111a", border: "1px solid #23232f", borderRadius: 12, fontSize: 13 }}
            formatter={(_v, _n, entry) => [(entry?.payload as RankingItem)?.pretty ?? "", title]}
          />
          <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={22}>
            {items.map((_, i) => (
              <Cell key={i} fill={PALETTE[Math.min(i, PALETTE.length - 1)]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
