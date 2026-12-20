"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import {
  cn,
  NOTIFICATIONS,
  SEARCH_INDEX,
  TIME_RANGES,
  type SearchHit,
  type TimeRange,
} from "./data/mock";

/**
 * Global chrome: search (incidents / CVEs / logs / assets), time-range
 * selector, live status, notifications, profile menu. Sidebar toggle for
 * small viewports lives here too.
 */
export function TopBar({
  timeRange,
  onTimeRange,
  onToggleSidebar,
  onHit,
}: {
  timeRange: TimeRange;
  onTimeRange: (r: TimeRange) => void;
  onToggleSidebar: () => void;
  onHit: (hit: SearchHit) => void;
}) {
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [clock, setClock] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  // Ticking clock only after mount (avoids SSR/client text mismatch).
  useEffect(() => {
    const tick = () =>
      setClock(
        new Date().toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }),
      );
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Close popovers on outside click / Escape.
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
        setBellOpen(false);
        setProfileOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSearchOpen(false);
        setBellOpen(false);
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 2) return [];
    return SEARCH_INDEX.filter(
      (h) => h.label.toLowerCase().includes(q) || h.sub.toLowerCase().includes(q),
    ).slice(0, 8);
  }, [query]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#1f2430] bg-[#09090b]/95 backdrop-blur">
      <div ref={wrapRef} className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-4">
        {/* Mobile: open sidebar */}
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Open navigation"
          className="grid size-9 shrink-0 place-items-center rounded-md border border-[#1f2430] text-zinc-400 hover:bg-[#11141c] lg:hidden"
        >
          <Menu className="size-4" />
        </button>

        {/* Search */}
        <div className="relative min-w-0 flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-500"
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Search IPs, CVEs, alerts, users…"
            aria-label="Global search"
            className="soc-mono h-9 w-full rounded-md border border-[#1f2430] bg-[#11141c] pl-9 pr-8 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-[#06b6d4]/60 focus:outline-none focus:ring-1 focus:ring-[#06b6d4]/40"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              <X className="size-3.5" />
            </button>
          )}
          {searchOpen && query.trim().length >= 2 && (
            <div className="soc-fade-in absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-lg border border-[#1f2430] bg-[#11141c] shadow-2xl shadow-black/60">
              {hits.length === 0 ? (
                <p className="px-3 py-3 text-xs text-zinc-500">No matches for “{query}”.</p>
              ) : (
                <ul className="max-h-80 overflow-y-auto soc-scroll">
                  {hits.map((h) => (
                    <li key={`${h.kind}-${h.id}`}>
                      <button
                        type="button"
                        onClick={() => {
                          onHit(h);
                          setSearchOpen(false);
                          setQuery("");
                        }}
                        className="flex w-full items-start gap-2 px-3 py-2.5 text-left hover:bg-[#171b26]"
                      >
                        <span
                          className={cn(
                            "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                            h.kind === "incident"
                              ? "bg-[#ef4444]"
                              : h.kind === "cve"
                                ? "bg-[#f59e0b]"
                                : h.kind === "log"
                                  ? "bg-[#06b6d4]"
                                  : "bg-[#8b5cf6]",
                          )}
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-xs text-zinc-200">{h.label}</span>
                          <span className="soc-mono block truncate text-[10px] text-zinc-500">
                            {h.sub}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Time range */}
        <div
          className="hidden items-center rounded-md border border-[#1f2430] bg-[#11141c] p-0.5 md:flex"
          role="group"
          aria-label="Time range"
        >
          {TIME_RANGES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onTimeRange(r)}
              aria-pressed={timeRange === r}
              className={cn(
                "soc-mono rounded px-2.5 py-1 text-[11px] font-medium transition-colors",
                timeRange === r
                  ? "bg-[#06b6d4]/15 text-[#06b6d4] ring-1 ring-[#06b6d4]/40"
                  : "text-zinc-500 hover:text-zinc-300",
              )}
            >
              {r}
            </button>
          ))}
        </div>

        {/* Live status */}
        <div className="hidden items-center gap-2 rounded-full border border-[#10b981]/30 bg-[#10b981]/10 px-3 py-1.5 xl:flex">
          <span className="relative flex size-2">
            <span className="soc-pulse absolute inline-flex size-full rounded-full bg-[#10b981]" />
            <span className="relative inline-flex size-2 rounded-full bg-[#10b981]" />
          </span>
          <span className="text-[11px] font-medium text-[#10b981]">Systems Operational</span>
          {clock && (
            <span className="soc-mono text-[10px] text-[#10b981]/70" aria-label="Server time">
              {clock}
            </span>
          )}
        </div>

        {/* Notifications */}
        <div className="relative shrink-0">
          <button
            type="button"
            aria-label="Notifications"
            onClick={() => {
              setBellOpen((v) => !v);
              setProfileOpen(false);
            }}
            className="relative grid size-9 place-items-center rounded-md border border-[#1f2430] text-zinc-400 hover:bg-[#11141c] hover:text-zinc-200"
          >
            <Bell className="size-4" />
            <span className="absolute -right-1 -top-1 grid size-4 place-items-center rounded-full bg-[#ef4444] text-[9px] font-bold text-white">
              {NOTIFICATIONS.length}
            </span>
          </button>
          {bellOpen && (
            <div className="soc-fade-in absolute right-0 top-11 z-50 w-72 overflow-hidden rounded-lg border border-[#1f2430] bg-[#11141c] shadow-2xl shadow-black/60">
              <p className="border-b border-[#1f2430] px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                Notifications
              </p>
              <ul>
                {NOTIFICATIONS.map((n) => (
                  <li
                    key={n.id}
                    className="flex items-start gap-2 border-b border-[#1f2430]/60 px-3 py-2.5 last:border-0"
                  >
                    <span
                      className={cn(
                        "mt-1.5 size-1.5 shrink-0 rounded-full",
                        n.sev === "critical"
                          ? "bg-[#ef4444]"
                          : n.sev === "high"
                            ? "bg-[#f59e0b]"
                            : "bg-[#8b5cf6]",
                      )}
                    />
                    <span>
                      <span className="block text-xs leading-snug text-zinc-200">{n.title}</span>
                      <span className="soc-mono text-[10px] text-zinc-500">{n.time}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setBellOpen(false);
            }}
            className="flex items-center gap-2 rounded-md border border-[#1f2430] py-1 pl-1 pr-2 hover:bg-[#11141c]"
          >
            <span className="grid size-7 place-items-center rounded bg-gradient-to-br from-[#06b6d4] to-[#3b82f6] text-[11px] font-bold text-[#09090b]">
              SK
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-[11px] font-medium leading-tight text-zinc-200">
                Sokun
              </span>
              <span className="block text-[10px] leading-tight text-zinc-500">SOC Admin</span>
            </span>
            <ChevronDown className="size-3.5 text-zinc-500" />
          </button>
          {profileOpen && (
            <div className="soc-fade-in absolute right-0 top-11 z-50 w-48 overflow-hidden rounded-lg border border-[#1f2430] bg-[#11141c] py-1 shadow-2xl shadow-black/60">
              <p className="border-b border-[#1f2430] px-3 py-2">
                <span className="block text-xs font-medium text-zinc-200">sokun@corp.local</span>
                <span className="soc-mono block text-[10px] text-zinc-500">
                  last login 11:59 · 10.12.4.8
                </span>
              </p>
              {["Profile & preferences", "Session audit", "Sign out"].map((item) => (
                <button
                  key={item}
                  type="button"
                  className="w-full px-3 py-2 text-left text-xs text-zinc-300 hover:bg-[#171b26]"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
