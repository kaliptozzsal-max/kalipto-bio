"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type HeritageStyle = "brass" | "oxford" | "crimson";

const STORAGE_KEY = "kalipto-heritage-style-v1";

const STYLE_OPTIONS: readonly {
  id: HeritageStyle;
  label: string;
  swatch: string;
}[] = [
  { id: "brass", label: "Brass", swatch: "#d1b278" },
  { id: "oxford", label: "Oxford", swatch: "#9cb8e0" },
  { id: "crimson", label: "Crimson", swatch: "#e08b97" },
];

/**
 * Compact inline heritage palette switcher placed inside the header bar so it
 * stays accessible on every section without overlapping page content.
 */
export function ThemeStyleSwitcher({ compact = false }: { compact?: boolean }) {
  const [style, setStyle] = useState<HeritageStyle>("brass");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "brass" || saved === "oxford" || saved === "crimson") {
        // Hydrate saved theme preference on mount to preserve SSR HTML parity.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setStyle(saved);
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.setAttribute("data-heritage-style", style);
    try {
      window.localStorage.setItem(STORAGE_KEY, style);
    } catch {
      // Ignore storage errors
    }
  }, [hydrated, style]);

  return (
    <div
      role="group"
      aria-label="Heritage color style"
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-hairline bg-void-900/75 p-1",
        !compact && "px-1.5",
      )}
    >
      {!compact ? (
        <span className="hidden px-1.5 font-mono text-[0.5625rem] tracking-[0.12em] text-ink-faint uppercase 2xl:inline">
          Style
        </span>
      ) : null}
      {STYLE_OPTIONS.map((item) => {
        const active = style === item.id;
        return (
          <button
            key={item.id}
            type="button"
            title={`${item.label} heritage style`}
            aria-label={`${item.label} heritage style`}
            onClick={() => setStyle(item.id)}
            aria-pressed={active}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 rounded-full transition-all duration-200",
              compact ? "size-7" : "px-2 py-1 text-[0.6875rem] font-medium",
              active
                ? "bg-electric-500/25 text-ink ring-1 ring-electric-300/60"
                : "text-ink-muted hover:text-ink",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "rounded-full transition-transform",
                compact ? "size-3" : "size-2",
                active && "scale-110",
              )}
              style={{ backgroundColor: item.swatch }}
            />
            {!compact ? <span>{item.label}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
