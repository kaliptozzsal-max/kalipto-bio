"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { easeOut, viewportOnce } from "@/lib/motion";
import { cn } from "@/lib/utils";

type AnimatedAmountProps = {
  /** Final masked label, e.g. "$1,***". Rendered before the count starts too. */
  masked: string;
  /** Number the counter sweeps through before settling on `masked`. */
  to: number;
  /** Seconds for the whole sweep. Kept short: this is a flourish, not a scene. */
  duration?: number;
  className?: string;
};

/**
 * Counts 0 → `to` when scrolled into view, then swaps to the masked label.
 *
 * The amount on this site is intentionally private, so the counter never
 * reveals it: the sweep only gestures at the order of magnitude before the
 * asterisks take over. SEO and reduced-motion users get the masked label
 * immediately, so the number is never visible in prerendered HTML either.
 */
export function AnimatedAmount({
  masked,
  to,
  duration = 1.1,
  className,
}: AnimatedAmountProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, viewportOnce);
  const reduced = useReducedMotion();
  const [display, setDisplay] = useState(masked);

  useEffect(() => {
    if (!inView || reduced) return;

    const controls = animate(0, to, {
      duration,
      ease: easeOut,
      onUpdate: (value) => {
        const rounded = Math.round(value).toLocaleString("en-US");
        setDisplay(`$${rounded === "1,000" ? "1,***" : rounded}`);
      },
      onComplete: () => setDisplay(masked),
    });

    return () => controls.stop();
  }, [inView, reduced, to, duration, masked]);

  return (
    <span ref={ref} className={cn("tabular-nums", className)}>
      {display}
    </span>
  );
}
