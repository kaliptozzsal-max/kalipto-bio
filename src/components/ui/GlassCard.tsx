"use client";

import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "article" | "li" | "section";
  /** Hover lift, pointer spotlight, and accent ring. Turn off for static panels. */
  interactive?: boolean;
  /** Optional brand wash behind the content. */
  accent?: string;
};

/** Interactive archival card surface with smooth GPU cursor-tracking sheen. */
export function GlassCard({
  children,
  className,
  as: Tag = "div",
  interactive = true,
  accent,
}: GlassCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  const cancelFrame = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (!interactive || event.pointerType !== "mouse") return;
      const el = cardRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      cancelFrame();
      frameRef.current = window.requestAnimationFrame(() => {
        el.style.setProperty("--card-x", `${x}px`);
        el.style.setProperty("--card-y", `${y}px`);
        frameRef.current = null;
      });
    },
    [cancelFrame, interactive],
  );

  useEffect(() => cancelFrame, [cancelFrame]);

  return (
    <Tag
      ref={cardRef as never}
      onPointerMove={interactive ? handlePointerMove : undefined}
      className={cn(
        "cyber-card group relative isolate overflow-hidden rounded-2xl glass lit-edge",
        interactive &&
          "transition-[transform,border-color,box-shadow] duration-300 ease-out lg:will-change-transform lg:hover:-translate-y-1.5 lg:hover:border-electric-300/40 lg:hover:shadow-[0_28px_65px_-34px_rgba(0,0,0,0.92),0_0_28px_-14px_rgba(209,178,120,0.22)]",
        className,
      )}
    >
      {interactive ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(22rem_22rem_at_var(--card-x,50%)_var(--card-y,50%),rgba(209,178,120,0.12),transparent_70%)]"
        />
      ) : null}

      {accent ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -top-28 left-1/2 -z-10 h-56 w-[120%] -translate-x-1/2 rounded-[50%] bg-gradient-to-b opacity-35 blur-3xl transition-opacity duration-500 group-hover:opacity-65",
            accent,
          )}
        />
      ) : null}
      {children}
    </Tag>
  );
}
