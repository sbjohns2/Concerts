"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    if (user) router.replace("/app");
    else router.replace("/login");
  }, [loading, user, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <span className="loading loading-bars loading-lg text-primary" />
    </div>
  );
}
