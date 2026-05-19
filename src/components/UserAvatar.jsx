"use client";

import { useState } from "react";
import { artistInitials, colorForName } from "@/lib/concertMath";

const SIZE_CLASSES = {
  xs: "w-8 h-8 text-xs",
  sm: "w-10 h-10 text-sm",
  md: "w-14 h-14 text-base",
  lg: "w-24 h-24 text-2xl",
  xl: "w-32 h-32 text-3xl",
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

export default function UserAvatar({
  name = "",
  email = "",
  imageUrl = "",
  size = "md",
  className = "",
  ring = true,
}) {
  const [broken, setBroken] = useState(false);

  const fallbackName = name || (email ? email.split("@")[0] : "User");
  const colorKey = colorForName(fallbackName);
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const colorClass = COLOR_CLASSES[colorKey] || COLOR_CLASSES.primary;
  const ringClass = ring ? "ring-2 ring-base-300" : "";
  const showImage = imageUrl && !broken;

  if (showImage) {
    return (
      <img
        src={imageUrl}
        alt=""
        loading="lazy"
        className={`rounded-full object-cover shrink-0 ${ringClass} ${sizeClass} ${className}`}
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <div
      className={`rounded-full shrink-0 flex items-center justify-center font-bold ${ringClass} ${colorClass} ${sizeClass} ${className}`}
      aria-hidden="true"
    >
      {artistInitials(fallbackName)}
    </div>
  );
}
