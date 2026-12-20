import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { adminConfigured } from "@/lib/admin-auth";
import { loadSettings } from "@/lib/admin-settings";
import { hasRedis } from "@/lib/redis";
import { logStats, readLogs } from "@/lib/site-log";

export const metadata: Metadata = { title: "Overview" };

function Card({
  label,
  value,
  hint,
  tone,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "ok" | "warn";
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-white/[0.02] p-4 transition-colors duration-300 hover:border-orange-400/30 sm:p-5">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-orange-500/80 via-cyan-400/50 to-transparent"
      />
      <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-500 sm:text-[11px]">
        {tone && (
          <span
            aria-hidden="true"
            className={
              tone === "ok"
                ? "size-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                : "size-1.5 shrink-0 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
            }
          />
        )}
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs leading-snug text-zinc-500">{hint}</p>}
    </div>
  );
}

export default async function AdminOverviewPage() {
  const [stats, recent, settings] = await Promise.all([
    logStats(),
    readLogs(0, 5),
    loadSettings(),
  ]);
  const redisReady = hasRedis();
  const authReady = adminConfigured();
  const region = process.env.VERCEL_REGION ?? "local";

  return (
    <div className="space-y-8">
      <AdminPageHeader
        kicker="Dashboard"
        title="Overview"
        description="Live site health, visitor activity, and dashboard state."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card
          label="Visitors (retained)"
          value={stats.total.toLocaleString()}
          hint={
            stats.available ? "newest-first log entries" : "log store offline"
          }
          tone={stats.available ? "ok" : "warn"}
        />
        <Card
          label="Last hour"
          value={stats.lastHour.toLocaleString()}
          hint={`${stats.uniqueIps} unique IP(s) in sample`}
        />
        <Card
          label="URL shuffler"
          value={settings.shuffler.enabled ? "ON" : "OFF"}
          hint={`${settings.shuffler.intervalMs} ms interval · live from settings`}
          tone={settings.shuffler.enabled ? "ok" : "warn"}
        />
        <Card
          label="Storage"
          value={redisReady ? "Redis ready" : "Redis missing"}
          hint={
            redisReady ? "Upstash REST configured" : "set UPSTASH_* env vars"
          }
          tone={redisReady ? "ok" : "warn"}
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card
          label="Admin auth"
          value={authReady ? "Configured" : "Not configured"}
          hint={
            authReady
              ? "password + session secret set"
              : "ADMIN_PASSWORD missing"
          }
          tone={authReady ? "ok" : "warn"}
        />
        <Card label="Region" value={region} hint={`Node ${process.version}`} />
        <Card
          label="Announcement"
          value={settings.announcement ? "On" : "Off"}
          hint={settings.announcement || "no banner"}
          tone={settings.announcement ? "ok" : undefined}
        />
      </div>

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
            Latest visits
          </h2>
          <Link
            href="/admin/logs"
            className="min-h-11 rounded-full px-2 text-xs font-medium text-orange-400 transition-colors hover:text-orange-300"
          >
            <span className="flex h-full items-center">View all logs →</span>
          </Link>
        </div>
        {recent.entries.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            No visits recorded yet{redisReady ? "" : " (Redis not configured)"}.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-white/5">
            {recent.entries.map((e, i) => (
              <li
                key={`${e.t}-${i}`}
                className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-2.5 font-mono text-xs text-zinc-400"
              >
                <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-zinc-500">
                  {e.t.slice(11, 19)}Z
                </span>
                <span className="text-zinc-300">{e.ip}</span>
                <span
                  className={
                    e.status >= 400 ? "text-red-400" : "text-emerald-400/80"
                  }
                >
                  {e.method} {e.status}
                </span>
                <span className="max-w-[45vw] truncate text-zinc-500 sm:max-w-[260px]">
                  {e.path}
                </span>
                <span className="ml-auto hidden text-zinc-600 sm:inline">
                  {[e.device, e.browser, e.country]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
