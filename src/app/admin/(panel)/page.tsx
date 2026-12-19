import type { Metadata } from "next";
import Link from "next/link";
import { adminConfigured } from "@/lib/admin-auth";
import { loadSettings } from "@/lib/admin-settings";
import { hasRedis } from "@/lib/redis";
import { logStats, readLogs } from "@/lib/site-log";

export const metadata: Metadata = { title: "Overview" };

function Card({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
      <p className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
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
      <div>
        <h1 className="text-xl font-semibold text-white">Overview</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Live site health, visitor activity, and dashboard state.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card
          label="Visitors (retained)"
          value={stats.total.toLocaleString()}
          hint={stats.available ? "newest-first log entries" : "log store offline"}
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
        />
        <Card
          label="Storage"
          value={redisReady ? "Redis ready" : "Redis missing"}
          hint={redisReady ? "Upstash REST configured" : "set UPSTASH_* env vars"}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card
          label="Admin auth"
          value={authReady ? "Configured" : "Not configured"}
          hint={authReady ? "password + session secret set" : "ADMIN_PASSWORD missing"}
        />
        <Card label="Region" value={region} hint={`Node ${process.version}`} />
        <Card
          label="Announcement"
          value={settings.announcement ? "On" : "Off"}
          hint={settings.announcement || "no banner"}
        />
      </div>

      <section className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Latest visits</h2>
          <Link
            href="/admin/logs"
            className="text-xs text-emerald-400 hover:text-emerald-300"
          >
            View all logs →
          </Link>
        </div>
        {recent.entries.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500">
            No visits recorded yet{redisReady ? "" : " (Redis not configured)"}.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/5">
            {recent.entries.map((e, i) => (
              <li
                key={`${e.t}-${i}`}
                className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 font-mono text-xs text-zinc-400"
              >
                <span className="text-zinc-600">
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
                <span className="truncate text-zinc-500">{e.path}</span>
                <span className="ml-auto text-zinc-600">
                  {[e.device, e.browser, e.country].filter(Boolean).join(" · ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
