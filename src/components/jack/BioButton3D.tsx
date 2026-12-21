"use client";

import Link from "next/link";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { useRef } from "react";

/*
 * 3D CTA button → /bio ("more about me").
 *
 * Three layers of depth:
 *  1. Cursor-driven tilt — the wrapper carries the perspective, the face
 *     rotates on rotateX/rotateY (mouse pointers only; springs ease back
 *     to rest on leave; disabled under prefers-reduced-motion).
 *  2. Hard extrusion — layered box-shadow paints a solid side wall
 *     (`0 6px 0`) plus a soft drop shadow, in the house palette
 *     (ContactButton gradient + white inset highlight).
 *  3. Press physics — hover lifts the face (deeper wall), active presses
 *     it back into the base (wall collapses), like a real keycap.
 */

/** Same gradient as ContactButton — keeps the hero's two CTAs in one family. */
const FACE =
  "linear-gradient(123deg, #18011F 7%, #B600A8 37%, #7621B0 72%, #BE4C00 100%)";

/** Max tilt in degrees at the pointer extremes. */
const MAX_TILT = 8;

export function BioButton3D() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useSpring(0, { stiffness: 260, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 22 });

  const handleMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = Math.max(
      -1,
      Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)),
    );
    const ny = Math.max(
      -1,
      Math.min(1, (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)),
    );
    rotateY.set(nx * MAX_TILT);
    rotateX.set(-ny * MAX_TILT);
  };

  const handleLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      ref={ref}
      className="inline-block"
      style={{ perspective: "900px" }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
      >
        {/*
          Depth lives in the three shadow classes: rest wall 6px, hover lifts
          to 9px, active presses down to 2px. Full literals (not constants)
          so Tailwind's JIT can see them.
        */}
        <Link
          href="/bio"
          className="group inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-black uppercase tracking-wider text-white transition-all duration-200 shadow-[0_6px_0_#4A0B57,0_14px_24px_rgba(0,0,0,0.45),inset_4px_4px_12px_rgba(119,33,177,0.55)] hover:-translate-y-1 hover:brightness-110 hover:shadow-[0_9px_0_#4A0B57,0_18px_30px_rgba(0,0,0,0.5),inset_4px_4px_12px_rgba(119,33,177,0.55)] active:translate-y-[3px] active:shadow-[0_2px_0_#4A0B57,0_5px_10px_rgba(0,0,0,0.4),inset_4px_4px_12px_rgba(119,33,177,0.55)] focus-visible:brightness-125 sm:px-7 sm:py-3.5 sm:text-sm"
          style={{
            fontFamily: '"Kanit", sans-serif',
            background: FACE,
            outline: "2px solid #FFFFFF",
            outlineOffset: "-3px",
          }}
        >
          More about me
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-1"
          >
            →
          </span>
        </Link>
      </motion.div>
    </div>
  );
}
