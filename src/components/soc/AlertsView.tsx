"use client";

import { useMemo, useState } from "react";
import { BellRing, Radar, Timer, Zap } from "lucide-react";
import {
  INCIDENTS,
  cn,
  type Incident,
  type IncidentStatus,
  type TimeRange,
} from "./data/mock";
import { Panel, StatusPill } from "./bits";
import { IncidentTable } from "./IncidentTable";

/** Threat Intelligence & Alerts — summary rail + full incident console. */
export function AlertsView({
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
  const [liveOnly, setLiveOnly] = useState(false);

  const stats = useMemo(() => {
    const rows = INCIDENTS.map((i) => ({ ...i, status: statuses[i.id] ?? i.status }));
    const open = rows.filter((r) => r.status === "open").length;
    const investigating = rows.filter((r) => r.status === "investigating").length;
    const critical = rows.filter((r) => r.severity === "critical").length;
    return { open, investigating, critical, blocked: rows.filter((r) => r.status === "blocked").length };
  }, [statuses]);

  const cards = [
    { label: "Open incidents", value: String(stats.open), icon: BellRing, tone: "text-[#ef4444]" },
    { label: "Investigating", value: String(stats.investigating), icon: Radar, tone: "text-[#f59e0b]" },
    { label: "Critical in window", value: String(stats.critical), icon: Zap, tone: "text-[#ef4444]" },
    { label: "Sources blocked", value: String(stats.blocked), icon: Timer, tone: "text-[#06b6d4]" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="soc-card rounded-xl p-4">
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  {c.label}
                </p>
                <Icon className={cn("size-4", c.tone)} aria-hidden="true" />
              </div>
              <p className="soc-mono mt-2 text-2xl font-bold text-zinc-50">{c.value}</p>
            </div>
          );
        })}
      </div>

      <Panel
        title="Threat Intelligence Console"
        subtitle={`Detection feed · ${timeRange} window · click a row to investigate`}
        bodyClassName="p-0"
        action={
          <label className="flex cursor-pointer items-center gap-2 text-[11px] text-zinc-500">
            <input
              type="checkbox"
              checked={liveOnly}
              onChange={(e) => setLiveOnly(e.target.checked)}
              className="size-3.5 accent-[#06b6d4]"
            />
            Live tail
          </label>
        }
      >
        <div className={cn("transition-opacity", liveOnly && "opacity-100")}>
          <IncidentTable statuses={statuses} onOpen={onOpen} onBlock={onBlock} />
        </div>
      </Panel>

      <Panel title="Recent Detections" subtitle="Correlated timeline · last 60 minutes">
        <ol className="relative space-y-4 border-l border-[#1f2430] pl-5">
          {INCIDENTS.slice(0, 6).map((inc) => (
            <li key={inc.id} className="relative">
              <span
                className="absolute -left-[26.5px] top-1.5 size-2.5 rounded-full ring-4 ring-[#0b0d13]"
                style={{
                  background:
                    inc.severity === "critical"
                      ? "#ef4444"
                      : inc.severity === "high"
                        ? "#f59e0b"
                        : inc.severity === "medium"
                          ? "#3b82f6"
                          : "#8b5cf6",
                }}
              />
              <button
                type="button"
                onClick={() => onOpen(inc)}
                className="w-full text-left"
              >
                <span className="flex flex-wrap items-center gap-2">
                  <span className="soc-mono text-[10px] text-zinc-600">{inc.timestamp.slice(11)}</span>
                  <StatusPill status={statuses[inc.id] ?? inc.status} />
                  <span className="soc-mono text-[10px] text-zinc-600">{inc.id}</span>
                </span>
                <span className="mt-0.5 block text-xs text-zinc-300 hover:text-[#06b6d4]">
                  {inc.event}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
