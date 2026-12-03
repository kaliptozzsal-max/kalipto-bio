"use client";

import { m, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MagneticProps = {
  children: ReactNode;
  className?: string;
  /** Max px the child leans toward the cursor at the button edge. */
  strength?: number;
  /** Hover radius in px beyond the element where magnetism starts. */
  radius?: number;
};

/**
 * Leans the wrapped control toward the cursor while it is nearby, and springs
 * back when it leaves.
 *
 * Desktop pointers only: touch devices never fire hover-capable media, and
 * `useReducedMotion` plus `MotionConfig reducedMotion="user"` disable the
 * transform for anyone who asked for less motion. Offsets are written straight
 * to motion values, so no React render happens per pointer move.
 */
export function Magnetic({
  children,
  className,
  strength = 6,
  radius = 48,
}: MagneticProps) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 26, mass: 0.8 });
  const springY = useSpring(y, { stiffness: 260, damping: 26, mass: 0.8 });

  const canMagnet =
    !reduced &&
    typeof window !== "undefined" &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /** Pull toward the cursor, clamped to `strength` at the element edge. */
  const handleMove = (event: React.MouseEvent<HTMLElement>) => {
    if (!canMagnet) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);

    // Normalize so 1.0 ≈ the cursor is at the element edge (plus radius).
    const reach = rect.width / 2 + radius;
    const scale = Math.min(1, Math.max(-1, dx / reach));
    const scaleY = Math.min(1, Math.max(-1, dy / (rect.height / 2 + radius)));

    x.set(scale * strength);
    y.set(scaleY * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <m.span
      className={cn("inline-flex", className)}
      style={{ x: springX, y: springY }}
      onMouseMove={handleMove}
      onMouseLeave={reset}
    >
      {children}
    </m.span>
  );
}
