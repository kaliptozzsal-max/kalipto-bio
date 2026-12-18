"use client";

import { useEffect, useRef } from "react";

type PlexusNode = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

/**
 * Network-plexus backdrop: drifting nodes linked by proximity lines, with a
 * gentle pull toward the pointer so the mesh "notices" the cursor. Theme-aware
 * (brass / oxford / crimson), skipped on small screens and reduced motion.
 */
export function PlexusNetwork() {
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

    let nodes: PlexusNode[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let disposed = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerActive = false;

    const linkDistance = 150;

    const themeRgb = () => {
      const theme = document.documentElement.dataset.heritageStyle;
      return theme === "oxford"
        ? "165, 190, 235"
        : theme === "crimson"
          ? "240, 170, 182"
          : "214, 186, 138";
    };

    const setup = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.round(
        Math.min(58, Math.max(26, (width * height) / 26000)),
      );

      nodes = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.1 + Math.random() * 0.14;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
        };
      });
    };

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const rgb = themeRgb();
      const linkD2 = linkDistance * linkDistance;

      // Proximity mesh.
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 > linkD2) continue;
          const t = 1 - Math.sqrt(d2) / linkDistance;
          context.strokeStyle = `rgba(${rgb}, ${(t * 0.16).toFixed(3)})`;
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(a.x, a.y);
          context.lineTo(b.x, b.y);
          context.stroke();
        }
      }

      // Cursor links — brighter, shorter range, so the mesh reacts to input.
      if (pointerActive) {
        for (const node of nodes) {
          const dx = node.x - pointerX;
          const dy = node.y - pointerY;
          const d2 = dx * dx + dy * dy;
          const cursorRange = 170 * 170;
          if (d2 > cursorRange) continue;
          const t = 1 - Math.sqrt(d2) / 170;
          context.strokeStyle = `rgba(${rgb}, ${(t * 0.32).toFixed(3)})`;
          context.lineWidth = 1;
          context.beginPath();
          context.moveTo(node.x, node.y);
          context.lineTo(pointerX, pointerY);
          context.stroke();
        }
      }

      // Nodes.
      for (const node of nodes) {
        const near =
          pointerActive &&
          (node.x - pointerX) ** 2 + (node.y - pointerY) ** 2 < 170 * 170;
        context.fillStyle = `rgba(${rgb}, ${near ? 0.75 : 0.45})`;
        context.beginPath();
        context.arc(node.x, node.y, near ? 2 : 1.5, 0, Math.PI * 2);
        context.fill();
      }
    };

    const step = () => {
      if (disposed) return;

      for (const node of nodes) {
        // Gentle attraction while the pointer is over the canvas region.
        if (pointerActive) {
          const dx = pointerX - node.x;
          const dy = pointerY - node.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 170 * 170 && d2 > 1) {
            const d = Math.sqrt(d2);
            node.vx += (dx / d) * 0.004;
            node.vy += (dy / d) * 0.004;
          }
        }

        node.x += node.vx;
        node.y += node.vy;

        // Soft speed clamp keeps attraction from ever looking jerky.
        const speed2 = node.vx * node.vx + node.vy * node.vy;
        if (speed2 > 0.09) {
          const scale = 0.3 / Math.sqrt(speed2);
          node.vx *= scale;
          node.vy *= scale;
        }

        if (node.x < -12) node.x = width + 12;
        if (node.x > width + 12) node.x = -12;
        if (node.y < -12) node.y = height + 12;
        if (node.y > height + 12) node.y = -12;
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

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerX = event.clientX - rect.left;
      pointerY = event.clientY - rect.top;
      pointerActive = true;
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onVisibility = () => {
      if (document.hidden) stop();
      else start();
    };

    const boot = () => {
      if (disposed) return;
      setup();
      draw();
      if (reduceMotion) return; // static frame only
      start();
    };

    const canIdle = typeof window.requestIdleCallback === "function";
    const idleHandle: number = canIdle
      ? window.requestIdleCallback(boot, { timeout: 1800 })
      : window.setTimeout(boot, 300);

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

    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      if (canIdle) window.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
      stop();
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full"
    />
  );
}
