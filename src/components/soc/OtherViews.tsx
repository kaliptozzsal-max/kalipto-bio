"use client";

import { useState } from "react";
import { Copy, KeyRound, Plus, RefreshCw, ShieldAlert } from "lucide-react";
import {
  API_KEYS,
  CVES,
  IAM_USERS,
  SEVERITY_META,
  TRAFFIC_SERIES,
  cn,
} from "./data/mock";
import { Panel, SeverityBadge } from "./bits";

/* ── Vulnerabilities (CVEs) ──────────────────────────────────────────── */
export function VulnsView() {
  const open = CVES.filter((c) => c.status === "open").length;
  const pending = CVES.filter((c) => c.status === "patch-pending").length;
  const avg = (CVES.reduce((a, c) => a + c.cvss, 0) / CVES.length).toFixed(1);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Open findings", value: String(open), tone: "text-[#ef4444]" },
          { label: "Patch pending", value: String(pending), tone: "text-[#f59e0b]" },
          { label: "Avg CVSS", value: avg, tone: "text-[#f59e0b]" },
          { label: "Patch SLA met", value: "94%", tone: "text-[#10b981]" },
        ].map((s) => (
          <div key={s.label} className="soc-card rounded-xl p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              {s.label}
            </p>
            <p className={cn("soc-mono mt-2 text-2xl font-bold", s.tone)}>{s.value}</p>
          </div>
        ))}
      </div>

      <Panel title="Vulnerability Feed" subtitle="Prioritized by CVSS × asset exposure" bodyClassName="p-0">
        <div className="overflow-x-auto soc-scroll">
          <table className="w-full min-w-[860px] text-left">
            <thead className="border-b border-[#1f2430] bg-[#0b0d13] text-[10px] text-zinc-500">
              <tr>
                {["CVE", "Severity", "CVSS", "Title", "Asset", "Published", "Status"].map((h) => (
                  <th key={h} className="px-3 py-2.5 font-medium uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f2430]/60">
              {CVES.map((c) => (
                <tr key={c.id} className="text-[12px] hover:bg-[#171b26]">
                  <td className="soc-mono whitespace-nowrap px-3 py-2.5 font-medium text-[#06b6d4]">
                    {c.id}
                  </td>
                  <td className="px-3 py-2.5">
                    <SeverityBadge severity={c.severity} />
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="soc-mono w-8 font-bold text-zinc-200">{c.cvss}</span>
                      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-[#1f2430]">
                        <span
                          className="block h-full rounded-full"
                          style={{
                            width: `${(c.cvss / 10) * 100}%`,
                            background: SEVERITY_META[c.severity].color,
                          }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className="max-w-[280px] px-3 py-2.5 text-zinc-300">
                    <span className="block truncate">{c.title}</span>
                  </td>
                  <td className="soc-mono px-3 py-2.5 text-zinc-400">{c.asset}</td>
                  <td className="soc-mono whitespace-nowrap px-3 py-2.5 text-zinc-500">{c.published}</td>
                  <td className="px-3 py-2.5">
                    <span
                      className={cn(
                        "rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                        c.status === "patched"
                          ? "border-[#10b981]/40 bg-[#10b981]/10 text-[#10b981]"
                          : c.status === "open"
                            ? "border-[#ef4444]/40 bg-[#ef4444]/10 text-[#ef4444]"
                            : "border-[#f59e0b]/40 bg-[#f59e0b]/10 text-[#f59e0b]",
                      )}
                    >
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

/* ── Network & Traffic ───────────────────────────────────────────────── */
export function NetworkView() {
  const max = Math.max(...TRAFFIC_SERIES.map((t) => Math.max(t.ingress, t.egress)));
  const talkers = [
    { ip: "172.16.7.31", host: "ci-runner-11", gb: 8.4, sev: "critical" as const },
    { ip: "172.16.4.55", host: "WKS-2291", gb: 2.4, sev: "high" as const },
    { ip: "10.12.4.8", host: "sokun-ws", gb: 1.1, sev: "low" as const },
    { ip: "10.12.9.7", host: "db-primary", gb: 0.9, sev: "low" as const },
    { ip: "172.16.9.14", host: "app-node-07", gb: 0.7, sev: "medium" as const },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Ingress (24h)", value: "5.36 TB" },
          { label: "Egress (24h)", value: "3.68 TB" },
          { label: "Blocked connections", value: "12,408" },
          { label: "Open ports (ext)", value: "3" },
        ].map((s) => (
          <div key={s.label} className="soc-card rounded-xl p-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              {s.label}
            </p>
            <p className="soc-mono mt-2 text-2xl font-bold text-zinc-50">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="Traffic — Ingress vs Egress"
          subtitle="Aggregate across perimeter · last 24h"
        >
          <div className="flex h-56 items-end gap-2 sm:gap-4">
            {TRAFFIC_SERIES.map((t) => (
              <div key={t.label} className="flex h-full flex-1 flex-col justify-end gap-1">
                <div className="flex flex-1 items-end gap-0.5">
                  <div
                    className="flex-1 rounded-t bg-[#06b6d4]/80"
                    style={{ height: `${(t.ingress / max) * 100}%` }}
                    title={`ingress ${t.ingress} Gbps`}
                  />
                  <div
                    className="flex-1 rounded-t bg-[#8b5cf6]/80"
                    style={{ height: `${(t.egress / max) * 100}%` }}
                    title={`egress ${t.egress} Gbps`}
                  />
                </div>
                <span className="soc-mono text-center text-[9px] text-zinc-600">{t.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex gap-4 text-[10px] text-zinc-500">
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#06b6d4]" /> Ingress Gbps
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#8b5cf6]" /> Egress Gbps
            </span>
          </div>
        </Panel>

        <Panel className="xl:col-span-5" title="Top Talkers" subtitle="By volume · last 24h" bodyClassName="p-0">
          <ul className="divide-y divide-[#1f2430]/60">
            {talkers.map((t) => (
              <li key={t.ip} className="flex items-center gap-3 px-4 py-3 text-xs">
                <span
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: SEVERITY_META[t.sev].color }}
                />
                <span className="soc-mono text-zinc-200">{t.ip}</span>
                <span className="truncate text-zinc-500">{t.host}</span>
                <span className="soc-mono ml-auto font-semibold text-zinc-100">{t.gb} GB</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/* ── Identity & Access ───────────────────────────────────────────────── */
export function IamView() {
  return (
    <Panel
      title="Identity & Access"
      subtitle="Directory · MFA posture · account risk"
      bodyClassName="p-0"
      action={
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded border border-[#1f2430] px-2.5 py-1 text-[10px] font-medium text-zinc-400 hover:border-[#06b6d4]/50 hover:text-[#06b6d4]"
        >
          <Plus className="size-3" />
          Invite user
        </button>
      }
    >
      <div className="overflow-x-auto soc-scroll">
        <table className="w-full min-w-[720px] text-left">
          <thead className="border-b border-[#1f2430] bg-[#0b0d13] text-[10px] text-zinc-500">
            <tr>
              {["User", "Role", "MFA", "Last seen", "Risk"].map((h) => (
                <th key={h} className="px-4 py-2.5 font-medium uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f2430]/60">
            {IAM_USERS.map((u) => (
              <tr key={u.user} className="text-[12px] hover:bg-[#171b26]">
                <td className="soc-mono px-4 py-3 text-zinc-200">{u.user}</td>
                <td className="px-4 py-3 text-zinc-400">{u.role}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "text-[11px] font-semibold",
                      u.mfa ? "text-[#10b981]" : "text-[#ef4444]",
                    )}
                  >
                    {u.mfa ? "enabled" : "MISSING"}
                  </span>
                </td>
                <td className="soc-mono px-4 py-3 text-zinc-500">{u.last}</td>
                <td className="px-4 py-3">
                  <SeverityBadge severity={u.risk} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-2 border-t border-[#1f2430] px-4 py-3 text-[11px] text-[#f59e0b]">
        <ShieldAlert className="size-3.5 shrink-0" />
        contractor3 has no MFA and a live sudoers finding — review before next access.
      </div>
    </Panel>
  );
}

/* ── Settings & API Keys ─────────────────────────────────────────────── */
export function SettingsView() {
  const [retention, setRetention] = useState(true);
  const [autoBlock, setAutoBlock] = useState(false);
  const [digest, setDigest] = useState(true);

  const toggles = [
    { key: "retention", label: "365-day log retention", desc: "Requires Redis Pro plan", on: retention, set: setRetention },
    { key: "autoblock", label: "Auto-block repeat offenders", desc: "Ban after 50 failed auths / 10 min", on: autoBlock, set: setAutoBlock },
    { key: "digest", label: "Daily posture digest", desc: "Email 07:00 local · 3 recipients", on: digest, set: setDigest },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel title="API Keys" subtitle="Scoped tokens for integrations" bodyClassName="p-0">
          <ul className="divide-y divide-[#1f2430]/60">
            {API_KEYS.map((k) => (
              <li key={k.name} className="flex items-center gap-3 px-4 py-3.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-md border border-[#1f2430] bg-[#0b0d13]">
                  <KeyRound className="size-3.5 text-[#06b6d4]" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-xs font-medium text-zinc-200">{k.name}</span>
                  <span className="soc-mono block text-[10px] text-zinc-500">
                    {k.prefix} · {k.scopes} · created {k.created}
                  </span>
                </span>
                <span
                  className={cn(
                    "ml-auto shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase",
                    k.status === "active"
                      ? "border-[#10b981]/40 bg-[#10b981]/10 text-[#10b981]"
                      : "border-[#f59e0b]/40 bg-[#f59e0b]/10 text-[#f59e0b]",
                  )}
                >
                  {k.status}
                </span>
                <button
                  type="button"
                  aria-label={`Copy ${k.name} prefix`}
                  className="grid size-7 shrink-0 place-items-center rounded text-zinc-500 hover:bg-[#171b26] hover:text-zinc-300"
                >
                  <Copy className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
          <div className="border-t border-[#1f2430] px-4 py-3">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-md bg-[#06b6d4]/15 px-3 py-2 text-xs font-semibold text-[#06b6d4] ring-1 ring-[#06b6d4]/40 hover:bg-[#06b6d4]/25"
            >
              <Plus className="size-3.5" />
              Create key
            </button>
          </div>
        </Panel>

        <Panel title="Detection Policies" subtitle="Applies to the whole tenant">
          <ul className="space-y-3">
            {toggles.map((t) => (
              <li
                key={t.key}
                className="flex items-center justify-between gap-4 rounded-lg border border-[#1f2430] bg-[#0b0d13] px-4 py-3"
              >
                <span>
                  <span className="block text-xs font-medium text-zinc-200">{t.label}</span>
                  <span className="block text-[11px] text-zinc-500">{t.desc}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={t.on}
                  aria-label={t.label}
                  onClick={() => t.set(!t.on)}
                  className={cn(
                    "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                    t.on ? "bg-[#10b981]" : "bg-[#1f2430]",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 size-4 rounded-full bg-white transition-all",
                      t.on ? "left-[18px]" : "left-0.5",
                    )}
                  />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center gap-3 rounded-lg border border-[#f59e0b]/30 bg-[#f59e0b]/10 px-4 py-3">
            <RefreshCw className="size-4 shrink-0 text-[#f59e0b]" />
            <p className="text-[11px] leading-snug text-[#f59e0b]">
              Legacy backup key rotates in 6 days — rotate manually to avoid ingest gaps.
            </p>
          </div>
        </Panel>
      </div>
    </div>
  );
}
