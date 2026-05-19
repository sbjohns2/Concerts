"use client";

import {
  COST_FIELDS,
  costPerHour,
  formatCurrency,
  formatDate,
  formatNumber,
  funLabel,
  funPointsPer100,
  num,
  totalCost,
} from "@/lib/concertMath";
import ArtistAvatar from "./ArtistAvatar";

export default function ConcertCard({ concert }) {
  const total = totalCost(concert);
  const cph = costPerHour(concert);
  const fpd = funPointsPer100(concert);

  const sortedCosts = COST_FIELDS
    .map((f) => ({ ...f, amount: num(concert[f.key]) }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const topCosts = sortedCosts.slice(0, 3);

  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm card-lift">
      <div className="card-body">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex gap-3 min-w-0 flex-1">
            <ArtistAvatar
              name={concert.artist}
              imageUrl={concert.artist_image_url}
              size="md"
            />
            <div className="min-w-0">
              <h3 className="card-title leading-tight">{concert.concert_name}</h3>
              <p className="text-sm opacity-80">{concert.artist}</p>
              <p className="text-xs opacity-60 mt-1">
                {concert.venue} · {concert.city}, {concert.state}
              </p>
              <p className="text-xs opacity-60">{formatDate(concert.concert_date)}</p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="badge badge-primary badge-lg gap-1">
              {formatCurrency(total)}
            </div>
            <div className="mt-2 flex flex-col items-end gap-1">
              <div className="flex items-center gap-1">
                <span className="text-warning text-lg leading-none" aria-hidden="true">
                  ★
                </span>
                <span className="font-semibold">{concert.fun_rating}/10</span>
              </div>
              <progress
                className="progress progress-warning w-24 h-2"
                value={num(concert.fun_rating)}
                max="10"
                aria-label={`Fun rating ${concert.fun_rating} out of 10`}
              />
              <div className="text-xs opacity-70">{funLabel(concert.fun_rating)}</div>
            </div>
          </div>
        </div>

        <div className="divider my-2" />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
          <div className="bg-base-200 rounded-box p-2">
            <div className="text-[10px] uppercase opacity-60">Total</div>
            <div className="font-semibold">{formatCurrency(total)}</div>
          </div>
          <div className="bg-base-200 rounded-box p-2">
            <div className="text-[10px] uppercase opacity-60">Cost / hour</div>
            <div className="font-semibold">{formatCurrency(cph)}</div>
          </div>
          <div className="bg-base-200 rounded-box p-2">
            <div className="text-[10px] uppercase opacity-60">Fun Pts / $100</div>
            <div className="font-semibold">{formatNumber(fpd, 2)}</div>
          </div>
          <div className="bg-base-200 rounded-box p-2">
            <div className="text-[10px] uppercase opacity-60">Hours</div>
            <div className="font-semibold">{formatNumber(concert.hours_at_event, 1)}</div>
          </div>
        </div>

        {topCosts.length > 0 ? (
          <div className="mt-3">
            <div className="text-xs opacity-60 mb-1">Main costs</div>
            <div className="flex flex-wrap gap-2">
              {topCosts.map((c) => (
                <span key={c.key} className="badge badge-ghost gap-1">
                  {c.label}: {formatCurrency(c.amount)}
                </span>
              ))}
              {sortedCosts.length > topCosts.length ? (
                <span className="badge badge-ghost">
                  +{sortedCosts.length - topCosts.length} more
                </span>
              ) : null}
            </div>
          </div>
        ) : null}

        {concert.notes ? (
          <div className="mt-3 bg-base-200 rounded-box p-3 text-sm">
            <div className="text-[10px] uppercase opacity-60 mb-1">Notes</div>
            <p className="whitespace-pre-wrap">{concert.notes}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
