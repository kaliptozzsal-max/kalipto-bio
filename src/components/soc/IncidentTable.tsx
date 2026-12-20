"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Ban, Search, ShieldQuestion } from "lucide-react";
import {
  cn,
  INCIDENTS,
  SEVERITY_META,
  type Incident,
  type IncidentStatus,
  type Severity,
} from "./data/mock";
import { SeverityBadge, StatusPill } from "./bits";

type SortKey = "timestamp" | "severity";

function SortHead({
  k,
  label,
  className,
  sort,
  dir,
  onToggle,
}: {
  k: SortKey;
  label: string;
  className?: string;
  sort: SortKey;
  dir: "asc" | "desc";
  onToggle: (k: SortKey) => void;
}) {
  return (
    <th className={cn("px-3 py-2.5 text-left font-medium", className)}>
      <button
        type="button"
        onClick={() => onToggle(k)}
        className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-zinc-200"
      >
        {label}
        {sort === k ? (
          dir === "asc" ? (
            <ArrowUp className="size-3" />
          ) : (
            <ArrowDown className="size-3" />
          )
        ) : (
          <span className="size-3 opacity-0">·</span>
        )}
      </button>
    </th>
  );
}

const SEV_ORDER: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 };

/**
 * Live incident table: severity filter pills, text filter, sortable
 * timestamp / severity columns, quick actions (Investigate opens the
 * drawer, Block IP marks the source blocked), row click opens the drawer.
 */
export function IncidentTable({
  statuses,
  onOpen,
  onBlock,
  compact,
}: {
  statuses: Record<string, IncidentStatus>;
  onOpen: (inc: Incident) => void;
  onBlock: (inc: Incident) => void;
  compact?: boolean;
}) {
  const [sev, setSev] = useState<Severity | "all">("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("timestamp");
  const [dir, setDir] = useState<"asc" | "desc">("desc");

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    let list: Incident[] = INCIDENTS.map((i) => ({
      ...i,
      status: statuses[i.id] ?? i.status,
    }));
    if (sev !== "all") list = list.filter((i) => i.severity === sev);
    if (query) {
      list = list.filter((i) =>
        [i.id, i.event, i.sourceIp, i.targetAsset, i.vector, i.geo]
          .join(" ")
          .toLowerCase()
          .includes(query),
      );
    }
    list.sort((a, b) => {
      const cmp =
        sort === "timestamp"
          ? a.timestamp.localeCompare(b.timestamp)
          : SEV_ORDER[a.severity] - SEV_ORDER[b.severity];
      return dir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [sev, q, sort, dir, statuses]);

  function toggleSort(key: SortKey) {
    if (sort === key) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSort(key);
      setDir("desc");
    }
  }

  const filters: (Severity | "all")[] = ["all", "critical", "high", "medium", "low"];

  return (
    <div>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <div className="flex items-center gap-1">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setSev(f)}
              className={cn(
                "rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider transition-colors",
                sev === f
                  ? f === "all"
                    ? "border-[#06b6d4]/50 bg-[#06b6d4]/10 text-[#06b6d4]"
                    : cn(SEVERITY_META[f as Severity].borderTw, SEVERITY_META[f as Severity].bgTw, SEVERITY_META[f as Severity].tw)
                  : "border-[#1f2430] text-zinc-500 hover:border-[#2a3142] hover:text-zinc-300",
              )}
            >
              {f === "all" ? "All" : SEVERITY_META[f as Severity].label}
            </button>
          ))}
        </div>
        <div className="relative ml-auto min-w-0">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Filter events, IPs…"
            aria-label="Filter incidents"
            className="soc-mono h-8 w-40 rounded-md border border-[#1f2430] bg-[#0b0d13] pl-7 pr-2 text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:border-[#06b6d4]/50 focus:outline-none sm:w-52"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto soc-scroll">
        <table className="w-full min-w-[900px] text-left">
          <thead className="border-y border-[#1f2430] bg-[#0b0d13] text-[10px] text-zinc-500">
            <tr>
              <SortHead k="timestamp" label="Timestamp" className="w-40" sort={sort} dir={dir} onToggle={toggleSort} />
              <SortHead k="severity" label="Severity" className="w-24" sort={sort} dir={dir} onToggle={toggleSort} />
              <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Event / Threat</th>
              <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Source IP</th>
              <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Target Asset</th>
              <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Status</th>
              <th className="px-3 py-2.5 text-right font-medium uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f2430]/60">
            {rows.map((inc) => (
              <tr
                key={inc.id}
                onClick={() => onOpen(inc)}
                className={cn(
                  "cursor-pointer text-[12px] transition-colors hover:bg-[#171b26]",
                  compact && "text-[11px]",
                )}
              >
                <td className="soc-mono whitespace-nowrap px-3 py-2.5 text-zinc-500">
                  {inc.timestamp.slice(5)}
                </td>
                <td className="px-3 py-2.5">
                  <SeverityBadge severity={inc.severity} />
                </td>
                <td className="max-w-[280px] px-3 py-2.5">
                  <span className="block truncate font-medium text-zinc-200">{inc.event}</span>
                  <span className="soc-mono text-[10px] text-zinc-600">
                    {inc.id} · {inc.vector}
                    {inc.cve ? ` · ${inc.cve}` : ""}
                  </span>
                </td>
                <td className="soc-mono whitespace-nowrap px-3 py-2.5 text-[#06b6d4]">
                  {inc.sourceIp}
                </td>
                <td className="soc-mono max-w-[160px] truncate px-3 py-2.5 text-zinc-400">
                  {inc.targetAsset}
                </td>
                <td className="px-3 py-2.5">
                  <StatusPill status={inc.status} />
                </td>
                <td className="px-3 py-2.5">
                  <div
                    className="flex items-center justify-end gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onOpen(inc)}
                      className="inline-flex items-center gap-1 rounded border border-[#1f2430] px-2 py-1 text-[10px] font-medium text-zinc-300 hover:border-[#06b6d4]/50 hover:text-[#06b6d4]"
                    >
                      <ShieldQuestion className="size-3" />
                      Investigate
                    </button>
                    <button
                      type="button"
                      onClick={() => onBlock(inc)}
                      disabled={inc.status === "blocked"}
                      className="inline-flex items-center gap-1 rounded border border-[#ef4444]/40 px-2 py-1 text-[10px] font-medium text-[#ef4444] hover:bg-[#ef4444]/10 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Ban className="size-3" />
                      Block IP
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-zinc-500">
                  No incidents match the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="soc-mono border-t border-[#1f2430] px-4 py-2 text-[10px] text-zinc-600">
        {rows.length} of {INCIDENTS.length} incidents · click a row for the investigation drawer
      </p>
    </div>
  );
}
