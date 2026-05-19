"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { useProfile } from "./ProfileProvider";
import ThemeSelector from "./ThemeSelector";
import UserAvatar from "./UserAvatar";

const TABS = [
  {
    href: "/app",
    label: "Dashboard",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="7" height="9" />
        <rect x="14" y="3" width="7" height="5" />
        <rect x="14" y="12" width="7" height="9" />
        <rect x="3" y="16" width="7" height="5" />
      </svg>
    ),
  },
  {
    href: "/app/add",
    label: "Add Concert",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    ),
  },
  {
    href: "/app/concerts",
    label: "My Concerts",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 18V5l12-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="18" cy="16" r="3" />
      </svg>
    ),
  },
  {
    href: "/app/profile",
    label: "Profile",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

function isActive(pathname, href) {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(href + "/");
}

export default function AppShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { profile } = useProfile();

  const displayName =
    profile?.display_name || user?.email?.split("@")[0] || "You";

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-base-200">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-base-100/80 backdrop-blur border-b border-base-300">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-2xl" aria-hidden="true">🎵</span>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold leading-tight truncate">
                Concert Cost Tracker
              </h1>
              <p className="text-xs opacity-70 truncate hidden sm:block">
                Track what you spent and how much fun you had.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/app/profile"
              className="hidden md:flex items-center gap-2 mr-1 hover:opacity-80 transition"
              title="Edit profile"
            >
              <UserAvatar
                name={displayName}
                email={user?.email}
                imageUrl={profile?.avatar_url}
                size="xs"
                ring={false}
              />
              <div className="leading-tight">
                <div className="text-xs opacity-60">Signed in as</div>
                <div className="text-sm font-medium truncate max-w-[180px]">
                  {displayName}
                </div>
              </div>
            </Link>
            <Link
              href="/app/profile"
              className="md:hidden"
              title="Edit profile"
              aria-label="Edit profile"
            >
              <UserAvatar
                name={displayName}
                email={user?.email}
                imageUrl={profile?.avatar_url}
                size="xs"
                ring={false}
              />
            </Link>
            <ThemeSelector compact />
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={handleSignOut}
              title="Log out"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <nav className="max-w-6xl mx-auto px-3 sm:px-6 pb-3">
          <div role="tablist" className="tabs tabs-boxed bg-base-200 w-full sm:w-auto inline-flex">
            {TABS.map((tab) => (
              <Link
                key={tab.href}
                role="tab"
                href={tab.href}
                className={`tab gap-2 ${isActive(pathname, tab.href) ? "tab-active" : ""}`}
              >
                <span className="hidden sm:inline-flex">{tab.icon}</span>
                <span>{tab.label}</span>
              </Link>
            ))}
          </div>
          <p className="md:hidden text-xs opacity-70 mt-2">
            Signed in as <span className="font-medium">{displayName}</span>
          </p>
        </nav>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-6">
        {children}
      </main>

      <footer className="text-center text-xs opacity-60 py-6 px-4">
        Concert Cost Tracker · your data stays yours.
      </footer>
    </div>
  );
}
