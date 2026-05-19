"use client";

import { useMemo } from "react";
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { formatCurrency, spendingByMonth } from "@/lib/concertMath";

// daisyUI theme colors so slices restyle when the theme changes.
const PALETTE = [
  "hsl(var(--p))",
  "hsl(var(--s))",
  "hsl(var(--a))",
  "hsl(var(--in))",
  "hsl(var(--su))",
  "hsl(var(--wa))",
  "hsl(var(--er))",
  "hsl(var(--n))",
];

export default function MonthlySpendingChart({ concerts = [] }) {
  const months = useMemo(() => spendingByMonth(concerts), [concerts]);

  const totals = useMemo(() => {
    const grand = months.reduce((s, m) => s + m.total, 0);
    return {
      grand,
      avg: months.length ? grand / months.length : 0,
      bestMonth: months.length
        ? months.reduce((best, m) => (m.total > best.total ? m : best))
        : null,
    };
  }, [months]);

  if (months.length === 0) {
    return (
      <div className="h-64 flex flex-col items-center justify-center text-center px-4">
        <div className="text-4xl mb-2" aria-hidden="true">📅</div>
        <p className="font-medium">No monthly data yet.</p>
        <p className="text-sm opacity-70 max-w-xs">
          Add a few concerts and we&apos;ll start tracking how your spending
          spreads across months.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-4 items-center">
      <div className="relative h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={months}
              dataKey="total"
              nameKey="label"
              innerRadius={55}
              outerRadius={95}
              paddingAngle={2}
            >
              {months.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, _name, entry) => [
                `${formatCurrency(value)} · ${
                  entry?.payload?.count || 0
                } concert${entry?.payload?.count === 1 ? "" : "s"}`,
                entry?.payload?.label || "",
              ]}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              wrapperStyle={{ fontSize: 12, color: "hsl(var(--bc))" }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center -translate-y-3">
          <div className="text-[10px] uppercase tracking-wide opacity-60">
            Avg per month
          </div>
          <div className="text-xl font-bold text-primary">
            {formatCurrency(totals.avg)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-1 gap-2 min-w-[160px]">
        <div className="bg-base-200 rounded-box p-3 text-center md:text-left">
          <div className="text-[10px] uppercase opacity-60">Total spent</div>
          <div className="font-semibold">{formatCurrency(totals.grand)}</div>
        </div>
        <div className="bg-base-200 rounded-box p-3 text-center md:text-left">
          <div className="text-[10px] uppercase opacity-60">Months tracked</div>
          <div className="font-semibold">{months.length}</div>
        </div>
        {totals.bestMonth ? (
          <div className="bg-base-200 rounded-box p-3 text-center md:text-left col-span-2 md:col-span-1">
            <div className="text-[10px] uppercase opacity-60">Biggest month</div>
            <div className="font-semibold truncate" title={totals.bestMonth.label}>
              {totals.bestMonth.label}
            </div>
            <div className="text-xs opacity-70">
              {formatCurrency(totals.bestMonth.total)}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
