"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { scorePercent } from "@/lib/format";
import type { ActionRecord } from "@/types/api";

/** Average threat score (%) per day over the last 7 days, from action timestamps. */
export function RiskTrendChart({ actions }: { actions: ActionRecord[] }) {
  const days: { key: string; label: string; sum: number; n: number }[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push({ key, label: `${d.getMonth() + 1}/${d.getDate()}`, sum: 0, n: 0 });
  }
  const byKey = new Map(days.map((d) => [d.key, d]));

  for (const a of actions) {
    if (!a.createdAt) continue;
    const key = new Date(a.createdAt).toISOString().slice(0, 10);
    const bucket = byKey.get(key);
    if (bucket) {
      bucket.sum += scorePercent(a.rawScore);
      bucket.n += 1;
    }
  }

  const data = days.map((d) => ({ label: d.label, score: d.n ? +(d.sum / d.n).toFixed(1) : 0 }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          tickLine={false}
          axisLine={false}
          width={40}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip
          contentStyle={{
            background: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 12,
          }}
          formatter={(v) => [`${v}%`, "Avg threat"]}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke="var(--primary)"
          strokeWidth={2}
          dot={{ r: 2, fill: "var(--primary)" }}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
