"use client";

import { useState } from "react";
import { artistInitials, colorForName } from "@/lib/concertMath";

const SIZE_CLASSES = {
  sm: "w-10 h-10 text-xs",
  md: "w-14 h-14 text-sm",
  lg: "w-16 h-16 text-base",
};

const COLOR_CLASSES = {
  primary: "bg-primary text-primary-content",
  secondary: "bg-secondary text-secondary-content",
  accent: "bg-accent text-accent-content",
  info: "bg-info text-info-content",
  success: "bg-success text-success-content",
  warning: "bg-warning text-warning-content",
  error: "bg-error text-error-content",
};

export default function ArtistAvatar({
  name,
  imageUrl,
  size = "md",
  className = "",
}) {
  const [broken, setBroken] = useState(false);
  const colorKey = colorForName(name);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const colorClass = COLOR_CLASSES[colorKey] || COLOR_CLASSES.primary;
  const showImage = imageUrl && !broken;

  if (showImage) {
    return (
      <img
        src={imageUrl}
        alt=""
        loading="lazy"
        className={`rounded-full object-cover shrink-0 ring-2 ring-base-300 ${sizeClass} ${className}`}
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <div
      className={`rounded-full shrink-0 flex items-center justify-center font-bold ring-2 ring-base-300 ${colorClass} ${sizeClass} ${className}`}
      aria-hidden="true"
    >
      {artistInitials(name)}
    </div>
  );
}

