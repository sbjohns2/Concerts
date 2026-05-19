"use client";

import Link from "next/link";

export default function EmptyState({
  title = "No concerts logged yet.",
  subtitle = "Add your first concert to start seeing your dashboard.",
  ctaHref = "/app/add",
  ctaLabel = "Add your first concert",
}) {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body items-center text-center py-12">
        <div className="text-5xl mb-2" aria-hidden="true">🎤</div>
        <h3 className="card-title">{title}</h3>
        <p className="opacity-70 max-w-sm">{subtitle}</p>
        {ctaHref ? (
          <Link href={ctaHref} className="btn btn-primary mt-3">
            {ctaLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
