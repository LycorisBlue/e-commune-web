"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);

export function SimulationChart({ reference, simulation }: { reference: number; simulation: number }) {
  const data = [
    { label: "Projection actuelle", value: reference, fill: "var(--muted-foreground)" },
    { label: "Scénario simulé", value: simulation, fill: "var(--primary)" },
  ];
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ left: 8, right: 8, top: 12, bottom: 4 }}>
        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis dataKey="label" tick={{ fontSize: 11, fill: "var(--foreground)" }} />
        <YAxis tickFormatter={fmt} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} width={70} />
        <Tooltip
          formatter={(value) => [`${fmt(Number(value))} FCFA`, "Encaissement attendu"]}
          contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
        />
        <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={120}>
          {data.map((d, i) => <Cell key={i} fill={d.fill} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
