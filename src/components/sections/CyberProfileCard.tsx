"use client";

import { m, useReducedMotion } from "framer-motion";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  type PointerEvent,
} from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { heroCopy } from "@/data/translations";

const MAX_TILT = 7;

/**
 * Museum-grade archival plate framed by rotating astrolabe rings and an
 * integrated engraved caption bezel.
 */
export function CyberProfileCard() {
  const { locale } = useLocale();
  const copy = heroCopy[locale];
  const cardRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);
  const reduceMotion = useReducedMotion();

  const cancelFrame = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  }, []);

  const resetTilt = useCallback(() => {
    cancelFrame();
    const card = cardRef.current;
    if (!card) return;

    card.style.setProperty("--tilt-x", "0deg");
    card.style.setProperty("--tilt-y", "0deg");
    card.style.setProperty("--shine-x", "50%");
    card.style.setProperty("--shine-y", "42%");
  }, [cancelFrame]);

  const handlePointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (reduceMotion || event.pointerType !== "mouse") return;

      const card = cardRef.current;
      if (!card) return;

      const bounds = card.getBoundingClientRect();
      const x = Math.max(
        0,
        Math.min(1, (event.clientX - bounds.left) / bounds.width),
      );
      const y = Math.max(
        0,
        Math.min(1, (event.clientY - bounds.top) / bounds.height),
      );
      const rotateX = (0.5 - y) * MAX_TILT;
      const rotateY = (x - 0.5) * MAX_TILT;

      cancelFrame();
      frameRef.current = window.requestAnimationFrame(() => {
        card.style.setProperty("--tilt-x", `${rotateX}deg`);
        card.style.setProperty("--tilt-y", `${rotateY}deg`);
        card.style.setProperty("--shine-x", `${x * 100}%`);
        card.style.setProperty("--shine-y", `${y * 100}%`);
        frameRef.current = null;
      });
    },
    [cancelFrame, reduceMotion],
  );

  useEffect(() => cancelFrame, [cancelFrame]);

  return (
    <div className="relative w-full [perspective:1200px]">
      {/* Slowly rotating antique astrolabe rings */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute -inset-6 -z-10 h-[calc(100%+3rem)] w-[calc(100%+3rem)] animate-[spin_76s_linear_infinite] opacity-40 motion-reduce:animate-none"
      >
        <circle
          cx="200"
          cy="200"
          r="188"
          fill="none"
          stroke="currentColor"
          className="text-electric-300/45"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <circle
          cx="200"
          cy="200"
          r="174"
          fill="none"
          stroke="currentColor"
          className="text-electric-400/35"
          strokeWidth="0.9"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 400 400"
        className="pointer-events-none absolute -inset-2.5 -z-10 h-[calc(100%+1.25rem)] w-[calc(100%+1.25rem)] animate-[spin_48s_linear_infinite_reverse] opacity-35 motion-reduce:animate-none"
      >
        <circle
          cx="200"
          cy="200"
          r="192"
          fill="none"
          stroke="currentColor"
          className="text-electric-200/40"
          strokeWidth="1"
          strokeDasharray="1 11"
        />
      </svg>

      <m.div
        animate={reduceMotion ? { y: 0 } : { y: [0, -6, 0] }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { duration: 7, ease: "easeInOut", repeat: Infinity }
        }
      >
        <div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          className="group relative aspect-[4/4.35] w-full [transform:rotateX(var(--tilt-x,0deg))_rotateY(var(--tilt-y,0deg))] [transform-style:preserve-3d] transition-transform duration-200 ease-out motion-reduce:transform-none"
        >
          <div
            aria-hidden="true"
            className="absolute inset-4 rotate-2 rounded-2xl border border-electric-400/25 bg-void-900/65 shadow-[0_32px_80px_-36px_rgba(0,0,0,0.9)] [transform:translateZ(-28px)] sm:rounded-3xl"
          />

          <figure className="absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-electric-300/30 bg-void-900/95 shadow-[0_36px_90px_-40px_rgba(0,0,0,0.92)] [backface-visibility:hidden] [transform:translateZ(18px)] sm:rounded-3xl">
            <div className="relative flex-1 overflow-hidden">
              <Image
                src="/images/kalipto-hacker-4k.webp"
                alt="Archival engraving emblem representing Van Sokunvisal (Kalipto)"
                width={3840}
                height={3840}
                sizes="(max-width: 639px) 19rem, (max-width: 1023px) 22rem, 25rem"
                fetchPriority="high"
                loading="eager"
                draggable={false}
                className="h-full w-full object-cover grayscale-[42%] sepia-[28%] contrast-[1.06] brightness-[0.88] transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
              />

              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_var(--shine-x,50%)_var(--shine-y,42%),rgba(245,235,215,0.18),transparent_52%)] opacity-55 mix-blend-screen transition-opacity duration-300 group-hover:opacity-95"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,transparent_42%,rgba(12,10,9,0.75)_100%)]"
              />

              <span
                aria-hidden="true"
                className="absolute top-3.5 right-3.5 size-5 border-t border-r border-electric-300/55"
              />
              <span
                aria-hidden="true"
                className="absolute top-3.5 left-3.5 size-5 border-t border-l border-electric-300/55"
              />
            </div>

            {/* Integrated museum caption plate */}
            <figcaption className="flex items-center justify-between gap-3 border-t border-hairline bg-void-950/90 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-[family-name:var(--font-serif)] text-sm font-semibold text-ink">
                  {copy.name}
                </p>
                <p className="truncate font-mono text-[0.5625rem] tracking-[0.14em] text-ink-faint uppercase">
                  {copy.plateLocation}
                </p>
              </div>
              <span className="shrink-0 rounded-md border border-electric-300/35 bg-electric-500/15 px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.12em] text-electric-200 uppercase">
                {copy.plateTag}
              </span>
            </figcaption>
          </figure>
        </div>
      </m.div>
    </div>
  );
}
