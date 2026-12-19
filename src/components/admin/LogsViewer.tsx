"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { VisitLog } from "@/lib/site-log";

const PAGE_SIZE = 50;

/**
 * Visitor log table. Entries arrive as props from the server component
 * (no fetch-in-effect: the react-compiler rule forbids data setState from
 * effect bodies). Pagination navigates with router.push; auto-refresh just
 * calls router.refresh() on an interval — the server re-reads Redis and
 * passes a fresh array down. The filter is client-side row visibility.
 */
export function LogsViewer({
  entries,
  total,
  offset,
}: {
  entries: VisitLog[];
  total: number;
  offset: number;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState("");
  const [auto, setAuto] = useState(false);

  // Auto-refresh: an interval that asks the server to re-render — no data
  // state lives in this component, so the effect writes nothing to React
  // state (satisfies react-hooks/set-state-in-effect).
  useEffect(() => {
    if (!auto) return;
    const id = window.setInterval(() => router.refresh(), 5000);
    return () => window.clearInterval(id);
  }, [auto, router]);

  const needle = filter.trim().toLowerCase();
  const visible = useMemo(() => {
    if (!needle) return entries;
    return entries.filter((e) =>
      [e.ip, e.path, e.country, e.city, e.device, e.browser, e.os, e.ref]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(needle)),
    );
  }, [entries, needle]);

  const page = Math.floor(offset / PAGE_SIZE) + 1;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter by IP, path, country, device…"
          className="min-h-11 w-full max-w-xs rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none transition-colors focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
        />
        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 text-sm text-zinc-400 transition-colors has-[:checked]:border-emerald-500/40 has-[:checked]:text-emerald-300">
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => setAuto(e.target.checked)}
            className="accent-emerald-500"
          />
          Auto-refresh 5s
        </label>
        <button
          type="button"
          onClick={() => router.refresh()}
          className="min-h-11 rounded-lg border border-white/10 px-4 text-sm text-zinc-300 transition hover:bg-white/5"
        >
          Refresh
        </button>
        <span className="ml-auto font-mono text-xs text-zinc-500">
          {total.toLocaleString()} retained · showing {visible.length}
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-white/10">
        <p className="px-4 pt-2 font-mono text-[10px] text-zinc-600 sm:hidden">
          swipe the table sideways →
        </p>
        <table className="w-full min-w-[720px] text-left text-xs">
          <thead className="bg-white/[0.04] font-mono uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-3 py-2.5">Time (UTC)</th>
              <th className="px-3 py-2.5">IP</th>
              <th className="px-3 py-2.5">Place</th>
              <th className="px-3 py-2.5">Req</th>
              <th className="px-3 py-2.5">Path</th>
              <th className="px-3 py-2.5">Device</th>
              <th className="px-3 py-2.5">Referrer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 font-mono text-zinc-400">
            {visible.map((e, i) => (
              <tr
                key={`${e.t}-${i}`}
                className="transition-colors even:bg-white/[0.015] hover:bg-emerald-500/[0.06]"
              >
                <td className="whitespace-nowrap px-3 py-2 text-zinc-500">
                  {e.t.slice(0, 19).replace("T", " ")}
                </td>
                <td className="whitespace-nowrap px-3 py-2 text-zinc-200">
                  {e.ip}
                </td>
                <td className="whitespace-nowrap px-3 py-2">
                  {[e.city, e.country].filter(Boolean).join(", ") || "—"}
                </td>
                <td className="whitespace-nowrap px-3 py-2">
                  <span className="text-zinc-500">{e.method}</span>{" "}
                  <span
                    className={
                      e.status >= 400
                        ? "text-red-400"
                        : e.status >= 300
                          ? "text-amber-400"
                          : "text-emerald-400/90"
                    }
                  >
                    {e.status}
                  </span>
                </td>
                <td className="max-w-[260px] truncate px-3 py-2 text-zinc-300">
                  {e.path}
                </td>
                <td className="whitespace-nowrap px-3 py-2">
                  {[e.device, e.browser, e.os].filter(Boolean).join(" · ")}
                </td>
                <td className="max-w-[180px] truncate px-3 py-2 text-zinc-600">
                  {e.ref ?? "—"}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr>
                <td colSpan={7} className="px-3 py-6 text-center text-zinc-600">
                  {entries.length === 0
                    ? "No logs yet — browse the site and come back."
                    : "Nothing matches the filter."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() =>
            router.push(`/admin/logs?offset=${Math.max(0, offset - PAGE_SIZE)}`)
          }
          disabled={offset === 0}
          className="min-h-11 rounded-lg border border-white/10 px-4 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-40"
        >
          ← Newer
        </button>
        <span className="font-mono text-xs text-zinc-500">
          page {page} / {pages}
        </span>
        <button
          type="button"
          onClick={() =>
            router.push(`/admin/logs?offset=${offset + PAGE_SIZE}`)
          }
          disabled={offset + PAGE_SIZE >= total}
          className="min-h-11 rounded-lg border border-white/10 px-4 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-40"
        >
          Older →
        </button>
      </div>
    </div>
  );
}


