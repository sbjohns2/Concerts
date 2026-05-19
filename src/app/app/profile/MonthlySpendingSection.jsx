"use client";

import { useEffect, useState } from "react";

/**
 * Loads the Recharts pie only in the browser (inside useEffect).
 * Avoids next/dynamic on this route, which was producing broken server
 * chunk references like "Cannot find module './276.js'" after HMR.
 */
export default function MonthlySpendingSection({ concerts, concertsLoading }) {
  const [Chart, setChart] = useState(null);

  useEffect(() => {
    let cancelled = false;
    import("@/components/MonthlySpendingChart")
      .then((mod) => {
        if (!cancelled) setChart(() => mod.default);
      })
      .catch(() => {
        if (!cancelled) setChart(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (concertsLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <span className="loading loading-bars loading-md text-primary" />
      </div>
    );
  }

  if (!Chart) {
    return (
      <div className="h-64 flex items-center justify-center">
        <span className="loading loading-bars loading-md text-primary" />
      </div>
    );
  }

  return <Chart concerts={concerts} />;
}
