"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import ConcertCard from "@/components/ConcertCard";
import EmptyState from "@/components/EmptyState";

export default function MyConcertsPage() {
  const { supabase, user } = useAuth();
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!supabase || !user) return;
    let active = true;
    setLoading(true);
    setError("");

    supabase
      .from("concerts")
      .select("*")
      .eq("user_id", user.id)
      .order("concert_date", { ascending: false })
      .then(({ data, error: fetchError }) => {
        if (!active) return;
        if (fetchError) setError(fetchError.message);
        else setConcerts(data || []);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [supabase, user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return concerts;
    return concerts.filter(
      (c) =>
        (c.artist || "").toLowerCase().includes(q) ||
        (c.concert_name || "").toLowerCase().includes(q)
    );
  }, [concerts, query]);

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">My concerts</h2>
          <p className="opacity-70">Every show you&apos;ve logged, newest first.</p>
        </div>
        {concerts.length > 0 ? (
          <div className="badge badge-lg badge-outline">
            {query.trim()
              ? `${filtered.length} of ${concerts.length}`
              : concerts.length}{" "}
            concert{concerts.length === 1 ? "" : "s"}
          </div>
        ) : null}
      </div>

      {concerts.length > 0 ? (
        <label className="input input-bordered flex items-center gap-2 w-full max-w-md">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 opacity-50 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            className="grow"
            placeholder="Search by artist or concert name…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search concerts"
          />
          {query ? (
            <button
              type="button"
              className="btn btn-ghost btn-xs"
              onClick={() => setQuery("")}
            >
              Clear
            </button>
          ) : null}
        </label>
      ) : null}

      {error ? (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="card bg-base-100 border border-base-300 shadow-sm">
              <div className="card-body">
                <div className="skeleton h-6 w-2/3" />
                <div className="skeleton h-4 w-1/3 mt-1" />
                <div className="skeleton h-3 w-1/2 mt-1" />
                <div className="grid grid-cols-4 gap-2 mt-4">
                  <div className="skeleton h-12" />
                  <div className="skeleton h-12" />
                  <div className="skeleton h-12" />
                  <div className="skeleton h-12" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : concerts.length === 0 ? (
        <EmptyState />
      ) : filtered.length === 0 ? (
        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body items-center text-center py-10">
            <div className="text-4xl mb-2" aria-hidden="true">
              🔍
            </div>
            <h3 className="card-title">No matches for &ldquo;{query}&rdquo;</h3>
            <p className="opacity-70 max-w-sm">
              Try a different spelling, or clear the search to see all your concerts.
            </p>
            <button
              type="button"
              className="btn btn-ghost btn-sm mt-2"
              onClick={() => setQuery("")}
            >
              Clear search
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <ConcertCard key={c.id} concert={c} />
          ))}
        </div>
      )}
    </div>
  );
}
