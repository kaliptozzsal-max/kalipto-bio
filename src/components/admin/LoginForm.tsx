"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/components/ui/Container";

/**
 * Password gate for /admin. Posts to /api/admin/login; on success navigates
 * to the dashboard. Error states (wrong password, rate limit, not
 * configured) render inline without leaking anything beyond the message
 * the API returned.
 */
export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
      };
      if (res.ok && data.ok) {
        router.push("/admin");
        router.refresh();
        return;
      }
      setError(data.message ?? "Login failed.");
    } catch {
      setError("Network error — try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container size="narrow" className="pt-24 pb-24">
      <div className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[#0A0F1C]/85 p-8 shadow-2xl shadow-black/40 backdrop-blur">
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-cyan-400">
          Restricted
        </p>
        <h1 className="mt-3 admin-title text-2xl font-semibold tracking-tight text-white">
          Admin access
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Enter the admin password to manage the site.
        </p>

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
              Password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-lg border border-white/10 bg-black/60 px-4 py-3 text-white outline-none transition focus:border-orange-500/60 focus:ring-1 focus:ring-orange-500/40"
              placeholder="••••••••••••"
              required
            />
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:opacity-60"
          >
            {busy ? "Checking…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 font-mono text-[11px] text-zinc-600">
          Sessions last 24 hours · attempts are logged
        </p>
      </div>
    </Container>
  );
}
