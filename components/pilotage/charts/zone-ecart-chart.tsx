"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Row { zone: string; potentiel: number; encaisse: number }

const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);

export function ZoneEcartChart({ data }: { data: Row[] }) {
  if (!data.length) return <p className="py-8 text-center text-xs text-muted-foreground">Pas de données zone.</p>;
  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 46)}>
      <BarChart data={data} layout="vertical" margin={{ left: 12, right: 16, top: 4, bottom: 4 }} barGap={2}>
        <CartesianGrid horizontal={false} stroke="var(--border)" strokeDasharray="3 3" />
        <XAxis type="number" tickFormatter={fmt} tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
        <YAxis type="category" dataKey="zone" width={110} tick={{ fontSize: 11, fill: "var(--foreground)" }} />
        <Tooltip
          formatter={(value, name) => [`${fmt(Number(value))} FCFA`, name === "potentiel" ? "Potentiel" : "Encaissé"]}
          contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }}
        />
        <Bar dataKey="potentiel" fill="var(--muted-foreground)" opacity={0.35} radius={[0, 4, 4, 0]} />
        <Bar dataKey="encaisse" radius={[0, 4, 4, 0]}>
          {data.map((row, i) => (
            <Cell key={i} fill={row.encaisse / Math.max(row.potentiel, 1) < 0.5 ? "var(--warning)" : "var(--primary)"} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
