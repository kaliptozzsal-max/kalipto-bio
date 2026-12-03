"use client";

import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  a: number;
  phase: number;
};

/**
 * Gently twinkling starfield and warm dust particles synchronized to the
 * active heritage palette (`brass`, `oxford`, `crimson`).
 */
export function Particles({ density = 54 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const smallScreen = window.matchMedia("(max-width: 639px)").matches;
    if (smallScreen) return;

    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let disposed = false;
    let clock = 0;

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(
        density * Math.min(1, Math.max(0.45, width / 1440)),
      );

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.14,
        r: Math.random() * 1.4 + 0.5,
        a: Math.random() * 0.36 + 0.14,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const theme = document.documentElement.dataset.heritageStyle;
      const rgb =
        theme === "oxford"
          ? "205, 222, 248"
          : theme === "crimson"
            ? "248, 204, 212"
            : "229, 207, 164";

      for (const p of particles) {
        const twinkle = 0.72 + 0.28 * Math.sin(clock * 1.6 + p.phase);
        context.fillStyle = `rgba(${rgb}, ${p.a * twinkle})`;
        context.beginPath();
        context.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        context.fill();
      }
    };

    const step = () => {
      if (disposed) return;
      clock += 0.016;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;
        if (p.y < -10) p.y = height + 10;
        if (p.y > height + 10) p.y = -10;
      }

      draw();
      frame =
        visible && !document.hidden ? window.requestAnimationFrame(step) : 0;
    };

    const start = () => {
      if (disposed || reduceMotion || frame !== 0) return;
      frame = window.requestAnimationFrame(step);
    };

    const stop = () => {
      if (frame !== 0) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const boot = () => {
      if (disposed) return;
      setup();
      draw();
      start();
    };

    const canIdle = typeof window.requestIdleCallback === "function";
    const idleHandle: number = canIdle
      ? window.requestIdleCallback(boot, { timeout: 1500 })
      : window.setTimeout(boot, 260);

    const onResize = () => {
      setup();
      draw();
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) start();
        else stop();
      },
      { rootMargin: "120px" },
    );
    observer.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (canIdle && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleHandle);
      } else {
        window.clearTimeout(idleHandle);
      }
    };
  }, [density]);

  return <canvas ref={canvasRef} aria-hidden="true" className="size-full" />;
}
