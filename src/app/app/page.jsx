"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { useProfile } from "@/components/ProfileProvider";
import ArtistAvatar from "@/components/ArtistAvatar";
import EmptyState from "@/components/EmptyState";

// Load charts only in the browser. Recharts + SSR/HMR can trigger obscure
// webpack errors like "__webpack_modules__[moduleId] is not a function".
const Dashboard = dynamic(() => import("@/components/Dashboard"), {
  ssr: false,
  loading: () => (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="card bg-base-100 border border-base-300 shadow-sm"
        >
          <div className="card-body p-4">
            <div className="skeleton h-3 w-1/2" />
            <div className="skeleton h-7 w-3/4 mt-2" />
            <div className="skeleton h-3 w-2/3 mt-2" />
          </div>
        </div>
      ))}
    </div>
  ),
});

export default function DashboardPage() {
  const { supabase, user } = useAuth();
  const { profile } = useProfile();
  const [concerts, setConcerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const greetingName =
    profile?.display_name || (user?.email || "").split("@")[0] || "friend";

  const hasFavorites = !!(
    profile?.favorite_artist || profile?.favorite_concert
  );

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">
            Hey {greetingName} 👋
          </h2>
          <p className="opacity-70">
            Here&apos;s the bird&apos;s-eye view of your concert spending and fun.
          </p>
        </div>
      </div>

      {hasFavorites ? (
        <Link
          href="/app/profile"
          className="card bg-base-100 border border-base-300 shadow-sm card-lift block"
        >
          <div className="card-body py-4 flex-row items-center gap-4 flex-wrap">
            {profile?.favorite_artist ? (
              <div className="flex items-center gap-3">
                <ArtistAvatar
                  name={profile.favorite_artist}
                  imageUrl={profile.favorite_artist_image_url}
                  size="md"
                />
                <div>
                  <div className="text-[10px] uppercase opacity-60">
                    Favorite artist
                  </div>
                  <div className="font-semibold">{profile.favorite_artist}</div>
                </div>
              </div>
            ) : null}
            {profile?.favorite_concert ? (
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-secondary/20 text-secondary flex items-center justify-center text-xl shrink-0">
                  🎶
                </div>
                <div>
                  <div className="text-[10px] uppercase opacity-60">
                    Favorite concert
                  </div>
                  <div className="font-semibold">{profile.favorite_concert}</div>
                </div>
              </div>
            ) : null}
            <div className="ml-auto text-xs opacity-60 hidden sm:block">
              Tap to edit
            </div>
          </div>
        </Link>
      ) : null}

      {error ? (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      ) : null}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="card bg-base-100 border border-base-300 shadow-sm"
            >
              <div className="card-body p-4">
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-7 w-3/4 mt-2" />
                <div className="skeleton h-3 w-2/3 mt-2" />
              </div>
            </div>
          ))}
        </div>
      ) : concerts.length === 0 ? (
        <EmptyState />
      ) : (
        <Dashboard concerts={concerts} />
      )}
    </div>
  );
}
