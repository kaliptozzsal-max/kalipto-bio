"use client";

import { useEffect, useRef } from "react";
import { marqueeRow1, marqueeRow2 } from "./data";

/*
 * Spec: two rows of420×270 rounded-2xl tiles (gap-3, each list tripled),
 * scroll-linked in opposite directions —
 *   offset  = (scrollY − sectionTop + innerHeight) · 0.3
 *   row 1   translateX(offset − 200)
 *   row 2   translateX(−(offset − 200))
 * A passive scroll listener batches writes into one rAF; transform is written
 * straight to the DOM (no React re-render per frame) with will-change set.
 */

const TILE_W = 420;
const TILE_H = 270;

function Row({
  images,
  rowRef,
  reverse,
}: {
  images: string[];
  rowRef: React.RefObject<HTMLDivElement | null>;
  reverse?: boolean;
}) {
  const tripled = [...images, ...images, ...images];
  return (
    <div className="overflow-hidden">
      <div
        ref={rowRef}
        className="flex gap-3 will-change-transform"
        style={{ transform: reverse ? "translateX(200px)" : "translateX(-200px)" }}
      >
        {tripled.map((src, i) => (
          <div
            key={`${src}-${i}`}
            className="shrink-0 overflow-hidden rounded-2xl"
            style={{ width: TILE_W, height: TILE_H }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- spec asset set, plain static files */}
            <img
              src={src}
              alt=""
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MarqueeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const section = sectionRef.current;
      const r1 = row1Ref.current;
      const r2 = row2Ref.current;
      if (!section || !r1 || !r2) return;
      const top = section.getBoundingClientRect().top + window.scrollY;
      const offset = (window.scrollY - top + window.innerHeight) * 0.3;
      const shift = offset - 200;
      r1.style.transform = `translateX(${shift}px)`;
      r2.style.transform = `translateX(${-shift}px)`;
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Selected renders"
      className="w-full overflow-hidden pt-24 pb-10 sm:pt-32 lg:pt-40"
    >
      <div className="flex flex-col gap-3">
        <Row images={marqueeRow1} rowRef={row1Ref} />
        <Row images={marqueeRow2} rowRef={row2Ref} reverse />
      </div>
    </section>
  );
}
