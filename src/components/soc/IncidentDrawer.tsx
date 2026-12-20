"use client";

import { useEffect } from "react";
import { Ban, ArrowUpRight, CheckCircle2, X } from "lucide-react";
import {
  cn,
  SEVERITY_META,
  STATUS_META,
  type Incident,
  type IncidentStatus,
} from "./data/mock";
import { SeverityBadge, StatusPill } from "./bits";

/**
 * Slide-over investigation drawer: payload summary, remediation checklist
 * and the three incident actions. Parent owns status overrides so the
 * table reflects changes immediately.
 */
export function IncidentDrawer({
  incident,
  status,
  note,
  onAction,
  onClose,
}: {
  incident: Incident;
  status: IncidentStatus;
  note: string | null;
  onAction: (action: "resolve" | "escalate" | "ban") => void;
  onClose: () => void;
}) {
  // Escape closes; lock background scroll while open.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const sev = SEVERITY_META[incident.severity];

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={`Incident ${incident.id}`}>
      {/* Backdrop */}
      <div
        className="soc-fade-in absolute inset-0 bg-black/65"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Panel */}
      <div className="soc-drawer-in absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-[#1f2430] bg-[#0b0d13] shadow-2xl shadow-black/80">
        {/* Header */}
        <div className="border-b border-[#1f2430] px-5 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <SeverityBadge severity={incident.severity} />
              <StatusPill status={status} />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close drawer"
              className="grid size-8 place-items-center rounded-md text-zinc-500 hover:bg-[#11141c] hover:text-zinc-200"
            >
              <X className="size-4" />
            </button>
          </div>
          <h2 className="mt-3 text-sm font-semibold leading-snug text-zinc-100">{incident.event}</h2>
          <p className="soc-mono mt-1 text-[11px] text-zinc-500">
            {incident.id} · detected {incident.timestamp} UTC
          </p>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 soc-scroll">
          {/* Facts grid */}
          <dl className="grid grid-cols-2 gap-3">
            {[
              { k: "Source IP", v: incident.sourceIp, mono: true, tone: "text-[#06b6d4]" },
              { k: "Geo / origin", v: incident.geo },
              { k: "Target asset", v: incident.targetAsset, mono: true },
              { k: "Attack vector", v: incident.vector },
              ...(incident.cve
                ? [{ k: "CVE", v: incident.cve, mono: true, tone: "text-[#f59e0b]" }]
                : []),
            ].map((f) => (
              <div key={f.k} className="rounded-lg border border-[#1f2430] bg-[#11141c] px-3 py-2.5">
                <dt className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">
                  {f.k}
                </dt>
                <dd
                  className={cn(
                    "mt-1 truncate text-xs text-zinc-200",
                    f.mono && "soc-mono",
                    f.tone,
                  )}
                  title={f.v}
                >
                  {f.v}
                </dd>
              </div>
            ))}
          </dl>

          {/* Payload */}
          <div>
            <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Payload summary
            </h3>
            <pre className="soc-mono max-h-48 overflow-auto whitespace-pre-wrap break-all rounded-lg border border-[#1f2430] bg-[#09090b] p-3 text-[10.5px] leading-relaxed text-zinc-400 soc-scroll">
              {incident.payload}
            </pre>
          </div>

          {/* Remediation */}
          <div>
            <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
              Recommended remediation
            </h3>
            <ol className="space-y-2">
              {incident.remediation.map((step, i) => (
                <li
                  key={i}
                  className="flex gap-2.5 rounded-lg border border-[#1f2430] bg-[#11141c] px-3 py-2.5 text-xs leading-relaxed text-zinc-300"
                >
                  <span className="soc-mono mt-px shrink-0 text-[10px] font-bold text-[#06b6d4]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>

          {note && (
            <p className="soc-fade-in rounded-lg border border-[#10b981]/40 bg-[#10b981]/10 px-3 py-2 text-xs text-[#10b981]">
              {note}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="grid grid-cols-3 gap-2 border-t border-[#1f2430] px-5 py-4">
          <button
            type="button"
            onClick={() => onAction("resolve")}
            disabled={status === "resolved"}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#10b981]/15 px-2 py-2.5 text-xs font-semibold text-[#10b981] ring-1 ring-[#10b981]/40 transition-colors hover:bg-[#10b981]/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 className="size-3.5" />
            Resolve
          </button>
          <button
            type="button"
            onClick={() => onAction("escalate")}
            disabled={status === "investigating"}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#f59e0b]/15 px-2 py-2.5 text-xs font-semibold text-[#f59e0b] ring-1 ring-[#f59e0b]/40 transition-colors hover:bg-[#f59e0b]/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowUpRight className="size-3.5" />
            Escalate
          </button>
          <button
            type="button"
            onClick={() => onAction("ban")}
            disabled={status === "blocked"}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#ef4444]/15 px-2 py-2.5 text-xs font-semibold text-[#ef4444] ring-1 ring-[#ef4444]/40 transition-colors hover:bg-[#ef4444]/25 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Ban className="size-3.5" />
            Ban Source IP
          </button>
        </div>
        <p className="sr-only">Severity {sev.label}</p>
        <p className="soc-mono border-t border-[#1f2430] px-5 py-2 text-[9px] uppercase tracking-wider text-zinc-600">
          actions are simulated · mock SOC console
        </p>
      </div>
    </div>
  );
}
