"use client";

import { createBrowserClient } from "@supabase/ssr";

// Single browser-side Supabase client.
// We re-use the same instance across the app so the auth session stays in sync.
let browserClient = null;

export function getSupabaseClient() {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing Supabase environment variables. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
    );
  }

  browserClient = createBrowserClient(url, anonKey);
  return browserClient;
}
