"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { heroCopy } from "@/data/translations";
import { cn } from "@/lib/utils";

const INTERVAL_MS = 3400;

/**
 * Interactive discipline selector with calm auto-cycling and live EN/KM copy.
 * `roles` (optional) replaces the i18n list when the dashboard provides
 * content overrides — one shared list across both locales in that case.
 */
export function HeroRoleTicker({ roles: roleOverride }: { roles?: string[] }) {
  const { locale } = useLocale();
  const copy = heroCopy[locale];
  const roles =
    roleOverride && roleOverride.length > 0 ? roleOverride : copy.roles;
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % roles.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, roles.length]);

  const currentRole = roles[activeIndex];

  return (
    <div
      className="mt-4 w-full max-w-2xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex items-center gap-3">
        <span className="font-mono text-[0.625rem] tracking-[0.16em] text-electric-300 uppercase">
          {copy.practicePrefix} {String(activeIndex + 1).padStart(2, "0")}
        </span>
        <span aria-hidden="true" className="h-px w-5 bg-electric-300/40" />
        <span className="font-[family-name:var(--font-serif)] text-base font-medium text-electric-200 transition-opacity duration-200 sm:text-lg">
          {currentRole}
        </span>
      </div>

      <ul
        className="mt-2.5 flex flex-wrap gap-1.5"
        aria-label="Interactive discipline selector"
      >
        {roles.map((role, index) => {
          const isActive = index === activeIndex;
          return (
            <li key={role}>
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(index);
                  setPaused(true);
                }}
                aria-pressed={isActive}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-all duration-200",
                  isActive
                    ? "border-electric-300/65 bg-electric-500/20 text-ink shadow-[0_6px_18px_-8px_var(--color-electric-400)]"
                    : "border-hairline bg-void-900/70 text-ink-muted hover:border-electric-400/35 hover:text-ink",
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[0.5625rem]",
                    isActive ? "text-electric-200" : "text-electric-400/80",
                  )}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                {role}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
