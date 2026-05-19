"use client";

import { AVAILABLE_THEMES, useTheme } from "./ThemeProvider";

export default function ThemeSelector({ compact = false }) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="dropdown dropdown-end">
      <div
        tabIndex={0}
        role="button"
        className={`btn ${compact ? "btn-sm" : ""} btn-ghost gap-2 normal-case`}
        aria-label="Change theme"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="13.5" cy="6.5" r=".5" />
          <circle cx="17.5" cy="10.5" r=".5" />
          <circle cx="8.5" cy="7.5" r=".5" />
          <circle cx="6.5" cy="12.5" r=".5" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
        <span className="hidden sm:inline">Theme</span>
        <span className="hidden md:inline opacity-70">· {theme}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      <ul
        tabIndex={0}
        className="dropdown-content z-[60] menu p-2 shadow-2xl bg-base-200 rounded-box w-56 max-h-96 overflow-y-auto border border-base-300"
      >
        <li className="menu-title">
          <span>Pick a vibe</span>
        </li>
        {AVAILABLE_THEMES.map((t) => (
          <li key={t}>
            <button
              type="button"
              className={`flex items-center justify-between capitalize ${
                t === theme ? "active" : ""
              }`}
              onClick={() => setTheme(t)}
            >
              <span>{t}</span>
              <span
                className="flex h-4 w-12 rounded overflow-hidden border border-base-300"
                data-theme={t}
                aria-hidden="true"
              >
                <span className="flex-1 bg-primary" />
                <span className="flex-1 bg-secondary" />
                <span className="flex-1 bg-accent" />
                <span className="flex-1 bg-neutral" />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
