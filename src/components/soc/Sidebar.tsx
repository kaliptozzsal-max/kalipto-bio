"use client";

import { PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { NAV_ITEMS, type SocView } from "./bits";
import { cn } from "./data/mock";

/**
 * Collapsible nav rail: expanded (labels) on wide screens, icon-only when
 * collapsed, and an overlay drawer under lg. The top bar owns the toggle.
 */
export function Sidebar({
  view,
  onView,
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onCloseMobile,
}: {
  view: SocView;
  onView: (v: SocView) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobile: () => void;
}) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="soc-fade-in fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#1f2430] bg-[#0b0d13] transition-[width,transform] duration-200 lg:sticky lg:top-14 lg:z-30 lg:h-[calc(100vh-3.5rem)]",
          collapsed ? "w-[68px]" : "w-60",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
        aria-label="Dashboard sections"
      >
        <div
          className={cn(
            "flex h-12 items-center border-b border-[#1f2430] px-3",
            collapsed && "justify-center px-0",
          )}
        >
          {!collapsed && (
            <span className="soc-mono truncate text-[11px] font-bold uppercase tracking-[0.25em] text-[#06b6d4]">
              SOC // Core
            </span>
          )}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="ml-auto grid size-8 place-items-center rounded text-zinc-500 hover:bg-[#11141c] hover:text-zinc-300 lg:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-2 soc-scroll">
          {NAV_ITEMS.map((item) => {
            const active = item.key === view;
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  onView(item.key);
                  onCloseMobile();
                }}
                title={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[13px] transition-colors",
                  collapsed && "justify-center px-0",
                  active
                    ? "bg-[#06b6d4]/10 text-[#06b6d4] ring-1 ring-[#06b6d4]/30"
                    : "text-zinc-400 hover:bg-[#11141c] hover:text-zinc-100",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && item.key === "alerts" && (
                  <span className="soc-mono ml-auto rounded-full bg-[#ef4444]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#ef4444]">
                    14
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#1f2430] p-2">
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn(
              "hidden w-full items-center gap-3 rounded-md px-3 py-2 text-[11px] text-zinc-500 hover:bg-[#11141c] hover:text-zinc-300 lg:flex",
              collapsed && "justify-center px-0",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-4" />
            ) : (
              <>
                <PanelLeftClose className="size-4" />
                <span>Collapse</span>
              </>
            )}
          </button>
          {!collapsed && (
            <p className="soc-mono px-3 pb-1 pt-2 text-[9px] uppercase tracking-wider text-zinc-600">
              build 2026.12 · v1.4.0
            </p>
          )}
        </div>
      </aside>
    </>
  );
}
