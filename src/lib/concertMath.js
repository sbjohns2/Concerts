// Pure helper functions for concert math.
// Kept separate from React so they're easy to read and test.

export const COST_FIELDS = [
  { key: "ticket_cost", label: "Tickets" },
  { key: "ticket_fees", label: "Ticket Fees" },
  { key: "parking_cost", label: "Parking" },
  { key: "food_drink_cost", label: "Food & Drink" },
  { key: "merchandise_cost", label: "Merch" },
  { key: "lodging_cost", label: "Lodging" },
  { key: "travel_cost", label: "Travel / Gas" },
  { key: "other_cost", label: "Other" },
];

export function num(v) {
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}

export function totalCost(c) {
  return COST_FIELDS.reduce((sum, f) => sum + num(c?.[f.key]), 0);
}

export function costPerHour(c) {
  const hours = num(c?.hours_at_event);
  const total = totalCost(c);
  if (hours <= 0) return 0;
  return total / hours;
}

// "Fun Points per $100" — fun rating per dollar spent, scaled so the number is readable.
export function funPointsPer100(c) {
  const total = totalCost(c);
  const fun = num(c?.fun_rating);
  if (total <= 0) return 0;
  return (fun / total) * 100;
}

export function formatCurrency(n) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(num(n));
}

export function formatNumber(n, digits = 2) {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
  }).format(num(n));
}

export function formatDate(d) {
  if (!d) return "";
  // d is a YYYY-MM-DD string from Postgres `date`. Use UTC parts so timezone
  // doesn't accidentally roll the date backwards a day.
  const [y, m, day] = String(d).split("-").map((x) => parseInt(x, 10));
  if (!y || !m || !day) return String(d);
  const dt = new Date(Date.UTC(y, m - 1, day));
  return dt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function funLabel(rating) {
  const r = num(rating);
  if (r <= 1) return "Terrible Time";
  if (r <= 3) return "Pretty Rough";
  if (r <= 5) return "It Was OK";
  if (r <= 7) return "Good Time";
  if (r <= 9) return "Amazing Night";
  return "Best Time Ever";
}

const AVATAR_COLORS = [
  "primary",
  "secondary",
  "accent",
  "info",
  "success",
  "warning",
  "error",
];

/** First letters of up to two words, e.g. "Taylor Swift" → "TS". */
export function artistInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

/** Stable daisyUI color name from artist name (same artist → same color). */
export function colorForName(name) {
  const s = String(name || "");
  let hash = 0;
  for (let i = 0; i < s.length; i++) {
    hash = (hash << 5) - hash + s.charCodeAt(i);
    hash |= 0;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

/** Format fan count from Deezer (e.g. 1200000 → "1.2M"). */
export function formatFans(n) {
  const v = num(n);
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M fans`;
  if (v >= 1_000) return `${Math.round(v / 1_000)}K fans`;
  if (v > 0) return `${Math.round(v)} fans`;
  return "";
}

/**
 * Group concerts by year-month and return one row per month that has at least
 * one concert. Months with no concerts are left out (a pie chart shouldn't show
 * zero-value slices).
 *
 * Returns: [{ key: "2024-07", label: "Jul 2024", total: 123.45, count: 2 }, ...]
 */
export function spendingByMonth(concerts = []) {
  const map = new Map();
  for (const c of concerts) {
    if (!c?.concert_date) continue;
    const [y, m] = String(c.concert_date).split("-");
    if (!y || !m) continue;
    const key = `${y}-${m}`;
    const existing = map.get(key) || { key, year: y, month: m, total: 0, count: 0 };
    existing.total += totalCost(c);
    existing.count += 1;
    map.set(key, existing);
  }

  const MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];

  return [...map.values()]
    .map((row) => ({
      ...row,
      label: `${MONTHS[parseInt(row.month, 10) - 1] || row.month} ${row.year}`,
    }))
    .sort((a, b) => a.key.localeCompare(b.key));
}
