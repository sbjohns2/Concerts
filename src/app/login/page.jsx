"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import ThemeSelector from "@/components/ThemeSelector";

export default function LoginPage() {
  const router = useRouter();
  const { supabase, user, loading } = useAuth();

  const [mode, setMode] = useState("signin"); // "signin" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (!loading && user) router.replace("/app");
  }, [loading, user, router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) {
      setErrorMsg(
        "Supabase isn't connected yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env.local file and restart the dev server."
      );
      return;
    }
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        router.replace("/app");
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (data.session) {
          router.replace("/app");
        } else {
          setSuccessMsg(
            "Account created! Check your email for a confirmation link, then come back and sign in."
          );
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="hero-aurora min-h-screen flex flex-col">
      <header className="w-full px-4 sm:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl" aria-hidden="true">🎵</span>
          <span className="font-semibold tracking-tight">Concert Cost Tracker</span>
        </div>
        <ThemeSelector compact />
      </header>

      <div className="flex-1 grid lg:grid-cols-2 gap-8 items-center px-4 sm:px-8 pb-10 max-w-6xl w-full mx-auto">
        {/* Hero left side */}
        <section className="space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 badge badge-primary badge-outline">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            Live concerts. Live numbers.
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
            Every show.{" "}
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Every dollar.
            </span>
            <br />
            All your fun, measured.
          </h1>
          <p className="text-base sm:text-lg opacity-80 max-w-xl mx-auto lg:mx-0">
            Log the concerts you go to, the money you spent, and the fun you had.
            Get a clean dashboard that tells you which shows were truly worth it.
          </p>
          <div className="flex flex-wrap justify-center lg:justify-start gap-3">
            <div className="badge badge-lg badge-ghost gap-2">
              <span>💸</span> Track real costs
            </div>
            <div className="badge badge-lg badge-ghost gap-2">
              <span>⭐</span> Rate the vibe
            </div>
            <div className="badge badge-lg badge-ghost gap-2">
              <span>📊</span> See the best value
            </div>
          </div>
        </section>

        {/* Auth card */}
        <section className="w-full max-w-md mx-auto lg:ml-auto">
          <div className="card bg-base-100/90 backdrop-blur shadow-2xl border border-base-300">
            <div className="card-body p-6 sm:p-8">
              <div role="tablist" className="tabs tabs-boxed bg-base-200">
                <button
                  type="button"
                  role="tab"
                  className={`tab ${mode === "signin" ? "tab-active" : ""}`}
                  onClick={() => {
                    setMode("signin");
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  role="tab"
                  className={`tab ${mode === "signup" ? "tab-active" : ""}`}
                  onClick={() => {
                    setMode("signup");
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                >
                  Create account
                </button>
              </div>

              <h2 className="card-title mt-4">
                {mode === "signin" ? "Welcome back" : "Start your concert log"}
              </h2>
              <p className="text-sm opacity-70 -mt-2">
                {mode === "signin"
                  ? "Sign in to see your dashboard."
                  : "We just need an email and a password."}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                {/* Aligned labels: use a uniform 96px column so input boxes line up vertically. */}
                <div className="form-control">
                  <label
                    htmlFor="email"
                    className="flex items-center gap-3 mb-1"
                  >
                    <span className="w-24 shrink-0 text-sm font-medium">
                      Email
                    </span>
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="w-24 shrink-0 hidden sm:block" aria-hidden="true" />
                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                      className="input input-bordered w-full"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-control">
                  <label
                    htmlFor="password"
                    className="flex items-center gap-3 mb-1"
                  >
                    <span className="w-24 shrink-0 text-sm font-medium">
                      Password
                    </span>
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="w-24 shrink-0 hidden sm:block" aria-hidden="true" />
                    <div className="join w-full">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={
                          mode === "signin" ? "current-password" : "new-password"
                        }
                        required
                        minLength={6}
                        placeholder="At least 6 characters"
                        className="input input-bordered w-full join-item"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn join-item"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="w-24 shrink-0 hidden sm:block" aria-hidden="true" />
                    <span className="text-xs opacity-60">
                      Use at least 6 characters.
                    </span>
                  </div>
                </div>

                {errorMsg ? (
                  <div role="alert" className="alert alert-error text-sm">
                    <span>{errorMsg}</span>
                  </div>
                ) : null}
                {successMsg ? (
                  <div role="alert" className="alert alert-success text-sm">
                    <span>{successMsg}</span>
                  </div>
                ) : null}

                <button
                  type="submit"
                  className="btn btn-primary w-full"
                  disabled={submitting}
                >
                  {submitting ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : mode === "signin" ? (
                    "Sign in"
                  ) : (
                    "Create account"
                  )}
                </button>

                <p className="text-center text-xs opacity-60">
                  By continuing you agree to keep your concert data tidy.
                </p>
              </form>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
