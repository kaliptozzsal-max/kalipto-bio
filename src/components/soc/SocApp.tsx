"use client";

import { useCallback, useState } from "react";
import { TopBar } from "./TopBar";
import { Sidebar } from "./Sidebar";
import { OverviewView } from "./OverviewView";
import { AlertsView } from "./AlertsView";
import { AuditLogsView } from "./AuditLogsView";
import { IamView, NetworkView, SettingsView, VulnsView } from "./OtherViews";
import { IncidentDrawer } from "./IncidentDrawer";
import type { SocView } from "./bits";
import {
  INCIDENTS,
  type Incident,
  type IncidentStatus,
  type SearchHit,
  type TimeRange,
} from "./data/mock";

const VIEW_TITLES: Record<SocView, { title: string; sub: string }> = {
  overview: { title: "SOC Overview", sub: "Real-time security posture across the estate" },
  alerts: { title: "Threat Intelligence & Alerts", sub: "Detection feed, triage and response" },
  vulns: { title: "Vulnerabilities (CVEs)", sub: "Prioritized findings and patch status" },
  network: { title: "Network & Traffic", sub: "Perimeter flows and top talkers" },
  iam: { title: "Identity & Access", sub: "Accounts, MFA posture and risk" },
  logs: { title: "Logs & Audit Trail", sub: "Immutable record of every privileged action" },
  settings: { title: "Settings & API Keys", sub: "Detection policies and integrations" },
};

/**
 * Client shell for /soc: header + collapsible sidebar + view router +
 * incident drawer. Status overrides live here so every view agrees.
 */
export function SocApp() {
  const [view, setView] = useState<SocView>("overview");
  const [timeRange, setTimeRange] = useState<TimeRange>("24h");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, IncidentStatus>>({});
  const [drawer, setDrawer] = useState<Incident | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const applyAction = useCallback(
    (inc: Incident, action: "resolve" | "escalate" | "ban") => {
      setStatuses((prev) => ({
        ...prev,
        [inc.id]:
          action === "resolve" ? "resolved" : action === "escalate" ? "investigating" : "blocked",
      }));
      setNote(
        action === "resolve"
          ? `${inc.id} marked resolved — closure note recorded in the audit trail.`
          : action === "escalate"
            ? `${inc.id} escalated to tier-2 response queue (P1 SLA: 15 min).`
            : `Source ${inc.sourceIp} added to the edge deny-list for 72h.`,
      );
    },
    [],
  );

  const openIncident = useCallback((inc: Incident) => {
    setNote(null);
    setDrawer(inc);
  }, []);

  const handleHit = useCallback((hit: SearchHit) => {
    if (hit.kind === "incident") {
      const found = INCIDENTS.find((i) => i.id === hit.id);
      setView("alerts");
      if (found) {
        setNote(null);
        setDrawer(found);
      }
    } else if (hit.kind === "cve") {
      setView("vulns");
    } else if (hit.kind === "log") {
      setView("logs");
    } else {
      setView("overview");
    }
  }, []);

  const head = VIEW_TITLES[view];

  return (
    <div className="soc-root min-h-screen">
      <TopBar
        timeRange={timeRange}
        onTimeRange={setTimeRange}
        onToggleSidebar={() => setMobileOpen((v) => !v)}
        onHit={handleHit}
      />
      <div className="flex">
        <Sidebar
          view={view}
          onView={setView}
          collapsed={collapsed}
          mobileOpen={mobileOpen}
          onToggleCollapsed={() => setCollapsed((v) => !v)}
          onCloseMobile={() => setMobileOpen(false)}
        />
        <main className="min-w-0 flex-1 px-3 py-4 sm:px-5">
          {/* Page heading */}
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="soc-mono text-[10px] font-bold uppercase tracking-[0.3em] text-[#06b6d4]">
                SOC // {view}
              </p>
              <h1 className="mt-1 text-xl font-bold tracking-tight text-zinc-50 sm:text-2xl">
                {head.title}
              </h1>
              <p className="mt-0.5 text-xs text-zinc-500">{head.sub}</p>
            </div>
            <p className="soc-mono rounded-md border border-[#1f2430] bg-[#11141c] px-2.5 py-1.5 text-[10px] text-zinc-500">
              window: <span className="text-[#06b6d4]">{timeRange}</span> · tz UTC · mock feed
            </p>
          </div>

          {view === "overview" && (
            <OverviewView
              timeRange={timeRange}
              statuses={statuses}
              onOpen={openIncident}
              onBlock={(inc) => applyAction(inc, "ban")}
            />
          )}
          {view === "alerts" && (
            <AlertsView
              timeRange={timeRange}
              statuses={statuses}
              onOpen={openIncident}
              onBlock={(inc) => applyAction(inc, "ban")}
            />
          )}
          {view === "vulns" && <VulnsView />}
          {view === "network" && <NetworkView />}
          {view === "iam" && <IamView />}
          {view === "logs" && <AuditLogsView />}
          {view === "settings" && <SettingsView />}

          <footer className="soc-mono mt-8 border-t border-[#1f2430] pt-4 text-[10px] uppercase tracking-wider text-zinc-600">
            simulated SOC console · all data is mock · actions stay in this browser session
          </footer>
        </main>
      </div>

      {drawer && (
        <IncidentDrawer
          incident={drawer}
          status={statuses[drawer.id] ?? drawer.status}
          note={note}
          onAction={(a) => applyAction(drawer, a)}
          onClose={() => setDrawer(null)}
        />
      )}
    </div>
  );
}
