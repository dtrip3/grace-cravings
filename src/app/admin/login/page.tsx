"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@graceandcravings.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed.");
        setLoading(false);
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error while signing in.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-[2rem] border border-cocoa/15 bg-cream-light p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cocoa text-cream">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-4 font-script text-2xl font-semibold text-cocoa-light">
            Grace &amp; Cravings
          </p>
          <h1 className="font-display text-2xl font-extrabold text-cocoa">
            Admin Dashboard Login
          </h1>
          <p className="mt-1 text-xs text-cocoa/70">
            Authorized bakery administrators only.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-cocoa/30 bg-rose/30 px-3.5 py-2.5 text-xs font-semibold text-cocoa"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-bold uppercase tracking-wide text-cocoa"
            >
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa focus:border-cocoa focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-bold uppercase tracking-wide text-cocoa"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-cocoa/20 bg-cream px-3.5 py-2.5 text-sm text-cocoa focus:border-cocoa focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-cocoa px-5 py-3 text-sm font-bold text-cream transition hover:bg-cocoa-dark disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-6 rounded-2xl bg-cream p-3.5 text-xs text-cocoa/75">
          <p className="font-semibold text-cocoa">Local Dev Credentials:</p>
          <p className="mt-0.5">
            Email: <code>admin@graceandcravings.com</code>
          </p>
          <p>
            Password: <code>graceadmin</code>
          </p>
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-xs font-semibold text-cocoa/75 hover:text-cocoa hover:underline"
          >
            &larr; Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
