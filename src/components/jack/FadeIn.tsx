"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/*
 * Spec: whileInView, once, viewport { margin: "50px", amount: 0 },
 * duration 0.7, from (x, y) to (0, 0), ease [0.25, 0.1, 0.25, 1].
 * `motion.create()` binds the element once at module scope — creating it
 * inline would make a new component type every render and remount the subtree.
 */
const MotionDiv = motion.create("div");
const MotionSpan = motion.create("span");

const EASE = [0.25, 0.1, 0.25, 1] as [number, number, number, number];

type FadeInProps = {
  children: ReactNode;
  /** Seconds before the animation starts. */
  delay?: number;
  /** Seconds the animation runs (the four corner objects use 0.9). */
  duration?: number;
  /** Start offset on the X axis (corners enter from ±80). */
  x?: number;
  /** Start offset on the Y axis. */
  y?: number;
  className?: string;
  /** Render as a span where the layout needs inline flow. */
  as?: "div" | "span";
};

export function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  x = 0,
  y = 30,
  className,
  as = "div",
}: FadeInProps) {
  const Component = as === "span" ? MotionSpan : MotionDiv;
  return (
    <Component
      className={className}
      initial={{ opacity: 0, x, y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ margin: "50px", amount: 0 }}
      transition={{ duration, delay, ease: EASE }}
    >
      {children}
    </Component>
  );
}
