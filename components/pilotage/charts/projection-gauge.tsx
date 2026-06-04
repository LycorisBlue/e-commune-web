"use client";

import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";

export function ProjectionGauge({ value, label }: { value: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value * 100)));
  const color = pct >= 95 ? "var(--success)" : pct >= 75 ? "var(--warning)" : "var(--destructive)";

  return (
    <div className="relative mx-auto h-[180px] w-full max-w-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="72%"
          outerRadius="100%"
          data={[{ name: "taux", value: pct, fill: color }]}
          startAngle={220}
          endAngle={-40}
        >
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar background dataKey="value" cornerRadius={10} />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tracking-tight text-foreground">{pct}%</span>
        {label ? <span className="mt-0.5 text-xs text-muted-foreground">{label}</span> : null}
      </div>
    </div>
  );
}
