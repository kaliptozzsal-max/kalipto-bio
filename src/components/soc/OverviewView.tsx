"use client";

import { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";
import {
  ATTACK_ORIGINS,
  getAttackVectors,
  getKpis,
  getSeries,
  getSeverityBreakdown,
  RISK_AXES,
  RISK_MATRIX,
  RISK_MATRIX as MATRIX,
  riskCellColor,
  SEVERITY_META,
  type Incident,
  type IncidentStatus,
  type Severity,
  type TimeRange,
} from "./data/mock";
import { KpiCard, Panel } from "./bits";
import { IncidentTable } from "./IncidentTable";

/* ── shared dark tooltip ─────────────────────────────────────────────── */
interface TipProps {
  active?: boolean;
  label?: string;
  payload?: Array<{ name?: string; value?: number | string; color?: string }>;
}

function DarkTooltip({ active, label, payload }: TipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-[#1f2430] bg-[#0b0d13] px-3 py-2 shadow-xl shadow-black/60">
      {label && <p className="soc-mono mb-1 text-[10px] text-zinc-500">{label}</p>}
      {payload.map((p, i) => (
        <p key={i} className="soc-mono text-[11px] font-medium" style={{ color: p.color }}>
          {p.name}: <span className="text-zinc-100">{p.value?.toLocaleString?.("en-US") ?? p.value}</span>
        </p>
      ))}
    </div>
  );
}

/* ── World map widget ────────────────────────────────────────────────── */
function ThreatMap() {
  const [hover, setHover] = useState<string | null>(null);
  return (
    <div className="relative">
      <ComposableMap
        projection="geoNaturalEarth1"
        projectionConfig={{ scale: 132, center: [10, 12] }}
        width={800}
        height={420}
        className="h-auto w-full"
        aria-label="World map of active attack origins"
      >
        <Geographies geography="/soc/world.json">
          {({ geographies }) =>
            geographies.map((g) => (
              <Geography
                key={g.rsmKey}
                geography={g}
                fill="#161a26"
                stroke="#1f2430"
                strokeWidth={0.4}
                className="transition-colors outline-none hover:fill-[#1c2233]"
              />
            ))
          }
        </Geographies>
        {ATTACK_ORIGINS.map((o) => {
          const meta = SEVERITY_META[o.severity];
          const r = 4 + Math.round((o.attacks / 18420) * 7);
          const active = hover === o.id;
          return (
            <Marker key={o.id} coordinates={[o.lng, o.lat]} onMouseEnter={() => setHover(o.id)} onMouseLeave={() => setHover(null)}>
              <circle
                r={r}
                fill={meta.color}
                fillOpacity={0.28}
                stroke={meta.color}
                strokeWidth={1.4}
                style={{ filter: `drop-shadow(0 0 ${active ? 8 : 4}px ${meta.color})`, cursor: "pointer" }}
              />
              <circle
                r={2.4}
                fill={meta.color}
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                className="soc-pulse"
              />
              {active && (
                <g transform={`translate(${r + 6}, ${-r - 34})`}>
                  <rect
                    width={148}
                    height={44}
                    rx={6}
                    fill="#0b0d13"
                    stroke="#1f2430"
                  />
                  <text x={10} y={17} fill="#e4e4e7" fontSize={11} fontWeight={600} fontFamily="Inter, sans-serif">
                    {o.city}, {o.country}
                  </text>
                  <text x={10} y={33} fill={meta.color} fontSize={10} fontFamily="ui-monospace, monospace">
                    {o.attacks.toLocaleString("en-US")} events · {meta.label}
                  </text>
                </g>
              )}
            </Marker>
          );
        })}
      </ComposableMap>
      <div className="pointer-events-none absolute bottom-2 left-3 flex flex-wrap gap-3">
        {(["critical", "high", "medium", "low"] as Severity[]).map((s) => (
          <span key={s} className="flex items-center gap-1.5 text-[10px] text-zinc-500">
            <span className="size-2 rounded-full" style={{ background: SEVERITY_META[s].color }} />
            {SEVERITY_META[s].label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ── Risk matrix heatmap ─────────────────────────────────────────────── */
function RiskMatrix() {
  // display[impactRow][likelihoodCol] = MATRIX[likelihoodRow][impactCol]
  // with impact top→bottom severe→negligible, likelihood left→right
  // rare→almost-certain so the hot corner sits top-right.
  const display = Array.from({ length: 5 }, (_, ri) =>
    Array.from({ length: 5 }, (_, ci) => MATRIX[ci][4 - ri]),
  );
  const impactShort = ["Sev", "Maj", "Mod", "Min", "Neg"];
  return (
    <div>
      <div className="mb-2 flex">
        <span className="w-6" />
        <div className="grid flex-1 grid-cols-5 gap-1">
          {RISK_AXES.map((a) => (
            <span key={a} className="truncate text-center text-[9px] text-zinc-600">
              {a}
            </span>
          ))}
        </div>
      </div>
      <div className="flex gap-1">
        <div className="flex w-6 flex-col justify-between py-0.5">
          {impactShort.map((l) => (
            <span key={l} className="text-[9px] leading-none text-zinc-600">
              {l}
            </span>
          ))}
        </div>
        <div className="grid flex-1 grid-cols-5 gap-1">
          {display.map((row, ri) =>
            row.map((v, ci) => (
              <div
                key={`${ri}-${ci}`}
                title={`${impactShort[ri]} impact × ${RISK_AXES[ci]} likelihood: ${v} risks`}
                className="group relative aspect-square rounded-[4px] transition-transform hover:scale-105"
                style={{ background: riskCellColor(v), opacity: v === 0 ? 0.35 : 0.28 + (v / 17) * 0.72 }}
              >
                <span className="soc-mono absolute inset-0 grid place-items-center text-[10px] font-bold text-white/90 drop-shadow">
                  {v}
                </span>
              </div>
            )),
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between text-[9px] text-zinc-600">
        <span>↑ Impact</span>
        <span className="flex items-center gap-1">
          low
          {[2, 5, 9, 13, 17].map((v) => (
            <span
              key={v}
              className="size-2.5 rounded-[3px]"
              style={{ background: riskCellColor(v), opacity: 0.28 + (v / 17) * 0.72 }}
            />
          ))}
          high
        </span>
        <span>Likelihood →</span>
      </div>
    </div>
  );
}

/* ── Overview ────────────────────────────────────────────────────────── */
export function OverviewView({
  timeRange,
  statuses,
  onOpen,
  onBlock,
}: {
  timeRange: TimeRange;
  statuses: Record<string, IncidentStatus>;
  onOpen: (inc: Incident) => void;
  onBlock: (inc: Incident) => void;
}) {
  const series = getSeries(timeRange);
  const kpis = getKpis(timeRange);
  const breakdown = getSeverityBreakdown(timeRange);
  const vectors = getAttackVectors(timeRange);

  const donutData = [
    { name: "Critical", value: breakdown.critical, color: SEVERITY_META.critical.color },
    { name: "High", value: breakdown.high, color: SEVERITY_META.high.color },
    { name: "Medium", value: breakdown.medium, color: SEVERITY_META.medium.color },
    { name: "Low", value: breakdown.low, color: SEVERITY_META.low.color },
  ];

  return (
    <div className="space-y-4">
      {/* KPI strip */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        {kpis.map((k) => (
          <KpiCard key={k.id} {...k} />
        ))}
      </div>

      {/* Threat activity + severity donut */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="Threat Activity Over Time"
          subtitle={`Blocked vs suspicious vs critical · last ${timeRange}`}
          action={
            <div className="flex items-center gap-3">
              {[
                { c: "#06b6d4", l: "Blocked" },
                { c: "#f59e0b", l: "Suspicious" },
                { c: "#ef4444", l: "Critical" },
              ].map((s) => (
                <span key={s.l} className="hidden items-center gap-1.5 text-[10px] text-zinc-500 sm:flex">
                  <span className="size-2 rounded-full" style={{ background: s.c }} />
                  {s.l}
                </span>
              ))}
            </div>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 6, right: 6, left: -14, bottom: 0 }}>
                <defs>
                  <linearGradient id="gCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gAmber" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0.03} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1f2430" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#52525b", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "#1f2430" }}
                  minTickGap={28}
                />
                <YAxis
                  tick={{ fill: "#52525b", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }}
                  tickLine={false}
                  axisLine={false}
                  width={46}
                />
                <Tooltip content={<DarkTooltip />} cursor={{ stroke: "#2a3142" }} />
                <Area
                  type="monotone"
                  dataKey="blocked"
                  name="Blocked"
                  stackId="1"
                  stroke="#06b6d4"
                  strokeWidth={1.6}
                  fill="url(#gCyan)"
                />
                <Area
                  type="monotone"
                  dataKey="suspicious"
                  name="Suspicious"
                  stackId="1"
                  stroke="#f59e0b"
                  strokeWidth={1.6}
                  fill="url(#gAmber)"
                />
                <Area
                  type="monotone"
                  dataKey="critical"
                  name="Critical"
                  stackId="1"
                  stroke="#ef4444"
                  strokeWidth={1.6}
                  fill="url(#gRed)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          className="xl:col-span-5"
          title="Alert Severity Breakdown"
          subtitle={`Incidents by severity · last ${timeRange}`}
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={86}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {donutData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<DarkTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="soc-mono text-2xl font-bold text-zinc-50">
                    {breakdown.total.toLocaleString("en-US")}
                  </p>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">incidents</p>
                </div>
              </div>
            </div>
            <ul className="w-full space-y-2">
              {donutData.map((d) => (
                <li key={d.name} className="flex items-center gap-2 text-xs">
                  <span className="size-2.5 rounded-full" style={{ background: d.color }} />
                  <span className="text-zinc-400">{d.name}</span>
                  <span className="soc-mono ml-auto font-semibold text-zinc-100">
                    {d.value.toLocaleString("en-US")}
                  </span>
                  <span className="soc-mono w-10 text-right text-[10px] text-zinc-600">
                    {((d.value / breakdown.total) * 100).toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>

      {/* Map + risk matrix */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Panel
          className="xl:col-span-7"
          title="Global Threat Map"
          subtitle="Active attack origins · hover a marker for detail"
          bodyClassName="p-2"
        >
          <ThreatMap />
        </Panel>
        <Panel
          className="xl:col-span-5"
          title="Vulnerability / Risk Matrix"
          subtitle="Likelihood × impact · live risk register"
        >
          <RiskMatrix />
        </Panel>
      </div>

      {/* Attack vectors */}
      <Panel
        title="Top Attack Vectors"
        subtitle={`Blocked attempts by category · last ${timeRange}`}
      >
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={vectors}
              layout="vertical"
              margin={{ top: 4, right: 28, left: 8, bottom: 0 }}
              barCategoryGap={10}
            >
              <CartesianGrid stroke="#1f2430" strokeDasharray="3 3" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fill: "#52525b", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }}
                tickLine={false}
                axisLine={{ stroke: "#1f2430" }}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fill: "#a1a1aa", fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                width={110}
              />
              <Tooltip content={<DarkTooltip />} cursor={{ fill: "#171b26" }} />
              <Bar dataKey="value" name="Attempts" radius={[0, 4, 4, 0]} fill="#06b6d4" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      {/* Live incidents */}
      <Panel
        title="Live Incidents & Audit Feed"
        subtitle="Newest first · click a row to investigate"
        bodyClassName="p-0"
      >
        <IncidentTable statuses={statuses} onOpen={onOpen} onBlock={onBlock} />
      </Panel>
    </div>
  );
}
