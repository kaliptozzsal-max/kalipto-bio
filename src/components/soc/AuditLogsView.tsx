"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { AUDIT_LOG, cn, type AuditEntry } from "./data/mock";
import { Panel } from "./bits";

type ResultFilter = "all" | AuditEntry["result"];

const RESULT_TW: Record<AuditEntry["result"], string> = {
  success: "text-[#10b981]",
  failure: "text-[#f59e0b]",
  denied: "text-[#ef4444]",
};

/** Logs & Audit Trail — filterable, sortable audit table. */
export function AuditLogsView() {
  const [result, setResult] = useState<ResultFilter>("all");
  const [q, setQ] = useState("");
  const [desc, setDesc] = useState(true);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    let list = [...AUDIT_LOG];
    if (result !== "all") list = list.filter((r) => r.result === result);
    if (query) {
      list = list.filter((r) =>
        [r.actor, r.action, r.resource, r.ip].join(" ").toLowerCase().includes(query),
      );
    }
    list.sort((a, b) =>
      desc ? b.timestamp.localeCompare(a.timestamp) : a.timestamp.localeCompare(b.timestamp),
    );
    return list;
  }, [result, q, desc]);

  const failures = AUDIT_LOG.filter((r) => r.result !== "success").length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Events today", value: String(AUDIT_LOG.length * 184) },
          { label: "Failed actions", value: String(failures) },
          { label: "Retention", value: "365d" },
          { label: "Integrity", value: "Signed" },
        ].map((s) => (
          <div key={s.label} className="soc-card rounded-xl p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              {s.label}
            </p>
            <p className="soc-mono mt-2 text-2xl font-bold text-zinc-50">{s.value}</p>
          </div>
        ))}
      </div>

      <Panel
        title="Audit Trail"
        subtitle="Immutable actor/action log · newest first"
        bodyClassName="p-0"
        action={
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded border border-[#1f2430] px-2.5 py-1 text-[10px] font-medium text-zinc-400 hover:border-[#06b6d4]/50 hover:text-[#06b6d4]"
          >
            <Download className="size-3" />
            Export CSV
          </button>
        }
      >
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 px-4 py-3">
          <div className="flex items-center gap-1">
            {(["all", "success", "failure", "denied"] as ResultFilter[]).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setResult(f)}
                className={cn(
                  "rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider",
                  result === f
                    ? "border-[#06b6d4]/50 bg-[#06b6d4]/10 text-[#06b6d4]"
                    : "border-[#1f2430] text-zinc-500 hover:text-zinc-300",
                )}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative ml-auto">
            <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-zinc-600" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="actor, action, IP…"
              aria-label="Filter audit log"
              className="soc-mono h-8 w-44 rounded-md border border-[#1f2430] bg-[#0b0d13] pl-7 pr-2 text-[11px] text-zinc-300 placeholder:text-zinc-600 focus:border-[#06b6d4]/50 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto soc-scroll">
          <table className="w-full min-w-[820px] text-left">
            <thead className="border-y border-[#1f2430] bg-[#0b0d13] text-[10px] text-zinc-500">
              <tr>
                <th className="px-3 py-2.5 font-medium uppercase tracking-wider">
                  <button
                    type="button"
                    onClick={() => setDesc((d) => !d)}
                    className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-zinc-200"
                  >
                    Timestamp {desc ? "↓" : "↑"}
                  </button>
                </th>
                <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Actor</th>
                <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Action</th>
                <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Resource</th>
                <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Source IP</th>
                <th className="px-3 py-2.5 font-medium uppercase tracking-wider">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f2430]/60">
              {rows.map((r) => (
                <tr key={r.id} className="text-[12px] hover:bg-[#171b26]">
                  <td className="soc-mono whitespace-nowrap px-3 py-2.5 text-zinc-500">
                    {r.timestamp.slice(5)}
                  </td>
                  <td className="soc-mono px-3 py-2.5 text-zinc-300">{r.actor}</td>
                  <td className="soc-mono px-3 py-2.5 text-[#06b6d4]">{r.action}</td>
                  <td className="soc-mono max-w-[180px] truncate px-3 py-2.5 text-zinc-400">
                    {r.resource}
                  </td>
                  <td className="soc-mono px-3 py-2.5 text-zinc-500">{r.ip}</td>
                  <td className={cn("px-3 py-2.5 text-[11px] font-semibold uppercase", RESULT_TW[r.result])}>
                    {r.result}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-xs text-zinc-500">
                    No audit entries match the filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="soc-mono border-t border-[#1f2430] px-4 py-2 text-[10px] text-zinc-600">
          {rows.length} of {AUDIT_LOG.length} entries · hash chain verified
        </p>
      </Panel>
    </div>
  );
}
