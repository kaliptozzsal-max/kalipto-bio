"use client";

import { animate, motion, useMotionValue } from "framer-motion";
import { useRef, type ReactNode } from "react";

/*
 * Spec: mouse-following wrapper for images — padding 150, strength 3,
 * enter transition 0.3s, leave transition 0.6s.
 *
 * The wrapper listens for pointer movement inside its padded hit area and
 * offsets the child toward the cursor. `animate` (imperative motion-value
 * animation) is used instead of a spring so enter and leave can carry
 * different durations exactly as specified.
 */

const EASE = [0.25, 0.1, 0.25, 1] as [number, number, number, number];
/** Gain that turns the normalised offset into pixels: strength 3 ≈ ≤24px. */
const GAIN = 8;

type MagnetProps = {
  children: ReactNode;
  padding?: number;
  strength?: number;
  className?: string;
};

export function Magnet({
  children,
  padding = 150,
  strength = 3,
  className,
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const halfW = rect.width / 2;
    const halfH = rect.height / 2;
    const nx = Math.max(-1, Math.min(1, (event.clientX - cx) / (halfW + padding)));
    const ny = Math.max(-1, Math.min(1, (event.clientY - cy) / (halfH + padding)));
    animate(x, nx * strength * GAIN, { duration: 0.3, ease: EASE });
    animate(y, ny * strength * GAIN, { duration: 0.3, ease: EASE });
  };

  const handleLeave = () => {
    animate(x, 0, { duration: 0.6, ease: EASE });
    animate(y, 0, { duration: 0.6, ease: EASE });
  };

  return (
    <div
      ref={ref}
      className={`relative ${className ?? ""}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {/*
        The padded hit area must NOT be CSS padding: padding would inflate the
        wrapper's shrink-wrapped size and the image's `max-width: 100%` would
        then collapse it (0-width on a phone). An absolutely positioned overlay
        extends the pointer target without participating in layout; events
        bubble from it to the listener below.
      */}
      <div
        aria-hidden="true"
        className="absolute"
        style={{ inset: -padding }}
      />
      <motion.div style={{ x, y }}>{children}</motion.div>
    </div>
  );
}
