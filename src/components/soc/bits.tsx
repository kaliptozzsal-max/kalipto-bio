import type { ReactNode } from "react";
import {
  Activity,
  Bug,
  Clock3,
  KeyRound,
  Network,
  ScrollText,
  ShieldCheck,
  Siren,
  Gauge,
  Settings,
} from "lucide-react";
import {
  cn,
  SEVERITY_META,
  STATUS_META,
  type IncidentStatus,
  type Severity,
} from "./data/mock";

/* ── Card shell ──────────────────────────────────────────────────────── */
export function Panel({
  title,
  subtitle,
  action,
  children,
  className,
  bodyClassName,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("soc-card rounded-xl", className)}>
      <header className="flex items-start justify-between gap-3 border-b border-[#1f2430] px-4 py-3">
        <div className="min-w-0">
          <h2 className="truncate text-[13px] font-semibold text-zinc-200">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 truncate text-[11px] text-zinc-500">{subtitle}</p>
          )}
        </div>
        {action}
      </header>
      <div className={cn("p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

/* ── Badges ──────────────────────────────────────────────────────────── */
export function SeverityBadge({ severity, compact }: { severity: Severity; compact?: boolean }) {
  const m = SEVERITY_META[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
        m.borderTw,
        m.bgTw,
        m.tw,
      )}
    >
      <span className="size-1.5 rounded-full" style={{ background: m.color }} />
      {compact ? m.label.slice(0, 4) : m.label}
    </span>
  );
}

export function StatusPill({ status }: { status: IncidentStatus }) {
  const m = STATUS_META[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[11px] font-medium", m.tw)}>
      <span className={cn("size-1.5 rounded-full", m.dotTw)} />
      {m.label}
    </span>
  );
}

export function TrendBadge({ pct, good }: { pct: number; good: boolean }) {
  const up = pct >= 0;
  return (
    <span
      className={cn(
        "soc-mono inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium",
        good ? "bg-[#10b981]/10 text-[#10b981]" : "bg-[#ef4444]/10 text-[#ef4444]",
      )}
    >
      {up ? "▲" : "▼"} {Math.abs(pct).toFixed(1)}%
    </span>
  );
}

/* ── KPI card ────────────────────────────────────────────────────────── */
const KPI_ICONS = {
  threat: Siren,
  clock: Clock3,
  endpoint: Network,
  shield: ShieldCheck,
  blocked: Activity,
} as const;

export function KpiCard({
  label,
  value,
  unit,
  trendPct,
  trendGood,
  hint,
  icon,
}: {
  label: string;
  value: string;
  unit?: string;
  trendPct: number;
  trendGood: boolean;
  hint: string;
  icon: keyof typeof KPI_ICONS;
}) {
  const Icon = KPI_ICONS[icon];
  return (
    <div className="soc-card group relative overflow-hidden rounded-xl p-4 transition-colors hover:border-[#2a3142]">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-[#06b6d4]/70 via-[#3b82f6]/40 to-transparent"
      />
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          {label}
        </p>
        <TrendBadge pct={trendPct} good={trendGood} />
      </div>
      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="soc-mono whitespace-nowrap text-[22px] font-bold leading-none text-zinc-50 sm:text-[26px]">
          {value}
        </span>
        {unit && (
          <span className="soc-mono whitespace-nowrap text-xs text-zinc-500">{unit}</span>
        )}
      </div>
      <p className="mt-2 truncate text-[11px] text-zinc-500">{hint}</p>
    </div>
  );
}

/* ── Sidebar/nav item ────────────────────────────────────────────────── */
export const NAV_ITEMS = [
  { key: "overview", label: "Overview", icon: Gauge },
  { key: "alerts", label: "Threats & Alerts", icon: Siren },
  { key: "vulns", label: "Vulnerabilities", icon: Bug },
  { key: "network", label: "Network & Traffic", icon: Network },
  { key: "iam", label: "Identity & Access", icon: KeyRound },
  { key: "logs", label: "Logs & Audit", icon: ScrollText },
  { key: "settings", label: "Settings & API Keys", icon: Settings },
] as const;

export type SocView = (typeof NAV_ITEMS)[number]["key"];
