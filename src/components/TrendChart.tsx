"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatVnd, formatVndCompact } from "@/lib/money";

export interface TrendPoint {
  label: string; // "01 Jun 19:30"
  gmv: number;
  gpm: number | null;
}

export default function TrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
          <defs>
            <linearGradient id="gmvFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fe2c55" stopOpacity={0.45} />
              <stop offset="100%" stopColor="#fe2c55" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#23232f" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: "#62647a", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "#23232f" }} minTickGap={24} />
          <YAxis
            yAxisId="gmv"
            tickFormatter={(v: number) => formatVndCompact(v)}
            tick={{ fill: "#62647a", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={70}
          />
          <YAxis
            yAxisId="gpm"
            orientation="right"
            tickFormatter={(v: number) => formatVndCompact(v)}
            tick={{ fill: "#62647a", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={70}
          />
          <Tooltip
            contentStyle={{ background: "#11111a", border: "1px solid #23232f", borderRadius: 12, fontSize: 13 }}
            labelStyle={{ color: "#9b9dad" }}
            formatter={(value, name) => [formatVnd(Number(value)), name === "gmv" ? "GMV" : "GPM"]}
          />
          <Area yAxisId="gmv" type="monotone" dataKey="gmv" stroke="#fe2c55" strokeWidth={2} fill="url(#gmvFill)" name="gmv" />
          <Line yAxisId="gpm" type="monotone" dataKey="gpm" stroke="#25f4ee" strokeWidth={2} dot={false} name="gpm" connectNulls />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
