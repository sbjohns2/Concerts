"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  COST_FIELDS,
  costPerHour,
  formatCurrency,
  formatNumber,
  funPointsPer100,
  num,
  totalCost,
} from "@/lib/concertMath";
import ArtistAvatar from "./ArtistAvatar";

// Use daisyUI CSS variables so charts pick up the active theme automatically.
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

function StatCard({ title, value, subtitle, accent = "primary", icon }) {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm card-lift">
      <div className="card-body p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs uppercase opacity-60 truncate">{title}</div>
            <div className={`text-2xl sm:text-3xl font-bold text-${accent} truncate`}>
              {value}
            </div>
            {subtitle ? (
              <div className="text-xs opacity-70 mt-1 truncate">{subtitle}</div>
            ) : null}
          </div>
          {icon ? (
            <div className={`text-${accent} opacity-80 shrink-0`}>{icon}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function shortName(c) {
  const name = c.concert_name || c.artist || "Concert";
  return name.length > 18 ? name.slice(0, 17) + "…" : name;
}

export default function Dashboard({ concerts }) {
  const enriched = useMemo(
    () =>
      concerts.map((c) => {
        const total = totalCost(c);
        return {
          ...c,
          _total: total,
          _cph: costPerHour(c),
          _fpd: funPointsPer100(c),
          _short: shortName(c),
        };
      }),
    [concerts]
  );

  const stats = useMemo(() => {
    if (enriched.length === 0) return null;
    const totalSpent = enriched.reduce((s, c) => s + c._total, 0);
    const avgCost = totalSpent / enriched.length;
    const avgFun =
      enriched.reduce((s, c) => s + num(c.fun_rating), 0) / enriched.length;

    const withHours = enriched.filter((c) => num(c.hours_at_event) > 0);
    const avgCph =
      withHours.length > 0
        ? withHours.reduce((s, c) => s + c._cph, 0) / withHours.length
        : 0;

    const withCost = enriched.filter((c) => c._total > 0);
    const bestValue =
      withCost.length > 0
        ? withCost.reduce((best, c) => (c._fpd > best._fpd ? c : best))
        : null;
    const mostExpensive = enriched.reduce(
      (best, c) => (c._total > (best?._total ?? -1) ? c : best),
      null
    );
    const highestFun = enriched.reduce(
      (best, c) =>
        num(c.fun_rating) > num(best?.fun_rating ?? -1) ? c : best,
      null
    );

    return {
      count: enriched.length,
      totalSpent,
      avgCost,
      avgFun,
      avgCph,
      bestValue,
      mostExpensive,
      highestFun,
    };
  }, [enriched]);

  const categoryData = useMemo(() => {
    return COST_FIELDS.map((f) => ({
      name: f.label,
      value: enriched.reduce((s, c) => s + num(c[f.key]), 0),
    })).filter((d) => d.value > 0);
  }, [enriched]);

  // For bar charts, show oldest -> newest (left to right).
  const orderedForCharts = useMemo(
    () =>
      [...enriched].sort(
        (a, b) =>
          new Date(a.concert_date).getTime() -
          new Date(b.concert_date).getTime()
      ),
    [enriched]
  );

  const topArtists = useMemo(() => {
    const map = new Map();
    for (const c of enriched) {
      const key = (c.artist || "").trim();
      if (!key) continue;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          name: key,
          count: 1,
          imageUrl: c.artist_image_url || "",
        });
      } else {
        existing.count += 1;
        if (!existing.imageUrl && c.artist_image_url) {
          existing.imageUrl = c.artist_image_url;
        }
      }
    }
    return [...map.values()]
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [enriched]);

  if (!stats) return null;

  const axisTickStyle = { fill: "hsl(var(--bc))", fontSize: 11 };
  const gridStroke = "hsl(var(--bc) / 0.12)";

  return (
    <div className="space-y-6">
      {topArtists.length >= 2 ? (
        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body py-4">
            <h3 className="card-title text-base">Your top artists</h3>
            <p className="text-sm opacity-70 -mt-2 mb-3">
              Artists you&apos;ve seen the most, based on your logged concerts.
            </p>
            <div className="flex flex-wrap gap-4 justify-start">
              {topArtists.map((a) => (
                <div
                  key={a.name}
                  className="flex flex-col items-center gap-1 w-20 sm:w-24 text-center"
                >
                  <ArtistAvatar name={a.name} imageUrl={a.imageUrl} size="md" />
                  <span className="text-xs font-medium truncate w-full" title={a.name}>
                    {a.name}
                  </span>
                  <span className="text-[10px] opacity-60">
                    {a.count} show{a.count === 1 ? "" : "s"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          title="Total concerts"
          value={formatNumber(stats.count, 0)}
          subtitle="Logged in your account"
          accent="primary"
          icon={<span className="text-2xl">🎫</span>}
        />
        <StatCard
          title="Total spent"
          value={formatCurrency(stats.totalSpent)}
          subtitle="All cost fields combined"
          accent="secondary"
          icon={<span className="text-2xl">💸</span>}
        />
        <StatCard
          title="Avg / concert"
          value={formatCurrency(stats.avgCost)}
          accent="accent"
          icon={<span className="text-2xl">📊</span>}
        />
        <StatCard
          title="Avg fun rating"
          value={`${formatNumber(stats.avgFun, 1)} / 10`}
          accent="warning"
          icon={<span className="text-2xl">⭐</span>}
        />
        <StatCard
          title="Avg cost / hour"
          value={formatCurrency(stats.avgCph)}
          subtitle="Across shows with hours logged"
          accent="info"
          icon={<span className="text-2xl">⏱️</span>}
        />
        <StatCard
          title="Best value"
          value={stats.bestValue ? stats.bestValue.concert_name : "—"}
          subtitle={
            stats.bestValue
              ? `${formatNumber(stats.bestValue._fpd, 2)} Fun Pts / $100`
              : "Add a concert with a cost"
          }
          accent="success"
          icon={<span className="text-2xl">🏆</span>}
        />
        <StatCard
          title="Most expensive"
          value={stats.mostExpensive ? stats.mostExpensive.concert_name : "—"}
          subtitle={
            stats.mostExpensive
              ? formatCurrency(stats.mostExpensive._total)
              : ""
          }
          accent="error"
          icon={<span className="text-2xl">💎</span>}
        />
        <StatCard
          title="Highest fun rating"
          value={stats.highestFun ? stats.highestFun.concert_name : "—"}
          subtitle={
            stats.highestFun ? `${stats.highestFun.fun_rating}/10` : ""
          }
          accent="warning"
          icon={<span className="text-2xl">🔥</span>}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <h3 className="card-title">Spending by category</h3>
            <p className="text-sm opacity-70">
              Where your concert dollars went across every show.
            </p>
            <div className="h-72 mt-2">
              {categoryData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm opacity-60">
                  No spending logged yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={50}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {categoryData.map((_, i) => (
                        <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v) => formatCurrency(v)}
                    />
                    <Legend
                      wrapperStyle={{ fontSize: 12, color: "hsl(var(--bc))" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <h3 className="card-title">Total cost by concert</h3>
            <p className="text-sm opacity-70">How much each show cost in total.</p>
            <div className="h-72 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={orderedForCharts}
                  margin={{ top: 10, right: 16, left: 0, bottom: 30 }}
                >
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="_short"
                    tick={axisTickStyle}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis tick={axisTickStyle} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v) => formatCurrency(v)} />
                  <Bar dataKey="_total" radius={[6, 6, 0, 0]} fill="hsl(var(--p))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <h3 className="card-title">Fun rating by concert</h3>
            <p className="text-sm opacity-70">
              Which shows actually delivered the good times.
            </p>
            <div className="h-72 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={orderedForCharts}
                  margin={{ top: 10, right: 16, left: 0, bottom: 30 }}
                >
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="_short"
                    tick={axisTickStyle}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis tick={axisTickStyle} domain={[0, 10]} />
                  <Tooltip />
                  <Bar
                    dataKey="fun_rating"
                    radius={[6, 6, 0, 0]}
                    fill="hsl(var(--wa))"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <h3 className="card-title">Fun Points per $100</h3>
            <p className="text-sm opacity-70">
              Bigger bar = better value. Calculated as (fun rating ÷ total cost) × 100.
            </p>
            <div className="h-72 mt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={orderedForCharts}
                  margin={{ top: 10, right: 16, left: 0, bottom: 30 }}
                >
                  <CartesianGrid stroke={gridStroke} vertical={false} />
                  <XAxis
                    dataKey="_short"
                    tick={axisTickStyle}
                    interval={0}
                    angle={-25}
                    textAnchor="end"
                    height={50}
                  />
                  <YAxis tick={axisTickStyle} />
                  <Tooltip
                    formatter={(v) => `${formatNumber(v, 2)} pts / $100`}
                  />
                  <Bar
                    dataKey="_fpd"
                    radius={[6, 6, 0, 0]}
                    fill="hsl(var(--su))"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
