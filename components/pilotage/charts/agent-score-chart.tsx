"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Row { agent: string; score: number }

export function AgentScoreChart({ data }: { data: Row[] }) {
  if (!data.length) return <p className="py-8 text-center text-xs text-muted-foreground">Aucun agent à afficher.</p>;
  const rows = data.map((r) => ({ agent: r.agent, pct: Math.round(r.score * 100) }));
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, rows.length * 44)}>
      <BarChart data={rows} layout="vertical" margin={{ left: 12, right: 24, top: 4, bottom: 4 }}>
        <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
        <YAxis type="category" dataKey="agent" width={120} tick={{ fontSize: 11, fill: "var(--foreground)" }} />
        <Tooltip
          formatter={(value) => [`${Number(value)}%`, "Score"]}
          contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
        />
        <Bar dataKey="pct" radius={[0, 4, 4, 0]}>
          {rows.map((r, i) => (
            <Cell key={i} fill={r.pct >= 75 ? "var(--success)" : r.pct >= 50 ? "var(--primary)" : "var(--warning)"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
