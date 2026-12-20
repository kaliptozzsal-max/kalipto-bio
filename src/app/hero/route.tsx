/**
 * KALIPTO — single-page WebGL dot-portrait hero.
 *
 * Served as a raw HTML route (no React tree) so the DOM, CSS and script
 * order match the design exactly: import map in <head>, one module script,
 * no navbar or any other chrome. The bust model is streamed by
 * /hero/app.js (see MODEL_URL there for the swap point).
 */

export const dynamic = "force-static";

const RING_DOTS = 96;

/** Ring circles, precomputed: circle i at (i/96) * 2π − π/2, radius 92. */
const RING = Array.from({ length: RING_DOTS }, (_, i) => {
  const a = (i / RING_DOTS) * Math.PI * 2 - Math.PI / 2;
  const round = (v: number) => (Math.abs(v) < 1e-9 ? "0.00" : v.toFixed(2));
  return `<circle cx="${round(Math.cos(a) * 92)}" cy="${round(Math.sin(a) * 92)}" r="1.6"/>`;
}).join("");

/** Inline film grain: fractalNoise turbulence -> alpha-only, no file. */
const GRAIN_SVG =
  `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240">` +
  `<filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>` +
  `<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.7 -0.6"/></filter>` +
  `<rect width="100%" height="100%" filter="url(#g)"/></svg>`;
const GRAIN = `data:image/svg+xml,${encodeURIComponent(GRAIN_SVG)}`;

/* three@0.170.0 vendored into /hero/vendor (byte-identical to the jsDelivr
   files) because the site's Content-Security-Policy (next.config.ts) only
   allows script-src 'self' — the CDN URLs from the spec would be blocked. */
const IMPORT_MAP = JSON.stringify({
  imports: {
    three: "/hero/vendor/three.module.js",
    "three/addons/": "/hero/vendor/addons/",
  },
});

const CSS = `
*, *::before, *::after { box-sizing: border-box; }
html, body { margin: 0; height: 100%; background: var(--color-night); }
body {
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

:root {
  --color-night: #080a0b;
  --color-paper: #e4f0ec;
  --color-dots: #9bb3a8;
  --color-tech: #39d0b8;
  --color-muted: #5d6b66;
  --color-surface: #0f1415;
  --color-ink: #e4f0ec;
  --color-line: #39d0b833;
  --font-sans: "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Geist Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --font-serif: "Instrument Serif", Georgia, "Times New Roman", serif;
}

@font-face {
  font-family: "Geist";
  src: url("/hero/fonts/geist.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}
@font-face {
  font-family: "Geist Mono";
  src: url("/hero/fonts/geistmono.woff2") format("woff2");
  font-weight: 100 900;
  font-display: swap;
}
@font-face {
  font-family: "Instrument Serif";
  src: url("/hero/fonts/instrumentserif.woff2") format("woff2");
  font-weight: 400;
  font-display: swap;
}

.page {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: var(--color-night);
  color: var(--color-paper);
  cursor: crosshair;
  touch-action: none;
}
.page[data-phase="ready"] { cursor: none; }

.page::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: url("${GRAIN}");
  filter: invert(1);
  opacity: 0.055;
}

.stage { position: absolute; inset: 0; }
.stage canvas { width: 100%; height: 100%; display: block; }

.loader {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
  transition: opacity 0.5s 0.15s;
}
.page[data-phase="ready"] .loader { opacity: 0; }

.ring {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 220px;
  height: 220px;
  overflow: visible;
}
.ring circle {
  fill: rgba(228, 240, 236, 0.18);
  r: 1.6;
  transition: fill 0.25s, r 0.25s;
}
.ring circle[data-on] { fill: #e4f0ec; r: 2.2; }

.counter {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -60%);
  font-family: var(--font-mono);
  font-size: 34px;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
}
.label {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, 26px);
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  opacity: 0.5;
}

.logo, .name, .tagline, .hint {
  position: absolute;
  margin: 0;
  opacity: 0;
  transition: opacity 0.9s, transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
}

.logo {
  top: 20px;
  left: clamp(20px, 4vw, 64px);
  font-family: var(--font-serif);
  font-size: 26px;
  color: inherit;
  text-decoration: none;
}
.page[data-phase="ready"] .logo { opacity: 0.9; }
.page[data-phase="ready"] .logo:hover,
.page[data-phase="ready"] .logo:focus-visible {
  opacity: 1;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.name {
  top: 50%;
  left: clamp(20px, 4vw, 64px);
  font-weight: 400;
  font-size: clamp(17px, 1.6vw, 24px);
  letter-spacing: -0.01em;
  transform: translate(0, calc(10px - 50%));
}
.tagline {
  top: 50%;
  right: clamp(20px, 4vw, 64px);
  font-weight: 400;
  font-size: clamp(17px, 1.6vw, 24px);
  letter-spacing: -0.01em;
  color: var(--color-muted);
  transform: translate(0, calc(10px - 50%));
  transition-delay: 0.12s;
}
.page[data-phase="ready"] .name,
.page[data-phase="ready"] .tagline {
  opacity: 1;
  transform: translate(0, -50%);
}

.hint {
  bottom: 22px;
  left: 50%;
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  white-space: nowrap;
  transform: translate(-50%, 10px);
  transition-delay: 0.5s;
}
.page[data-phase="ready"] .hint {
  opacity: 0.45;
  transform: translate(-50%, 0);
}

.pill {
  position: fixed;
  bottom: 20px;
  left: 20px;
  z-index: 7;
  background: var(--color-surface);
  color: var(--color-ink);
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.04em;
  padding: 8px 12px;
  border-radius: 6px;
  text-decoration: none;
  box-shadow: 0 0 0 1px var(--color-line), 0 10px 24px -12px #0006;
  animation: pill-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) 4s both;
}
.pill:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}
@keyframes pill-in {
  0% { opacity: 0; transform: translateY(8px); }
}

@media (max-width: 700px) {
  .name, .tagline {
    font-size: 16px;
    top: 72px;
    transform: translate(0, 10px);
  }
  .page[data-phase="ready"] .name,
  .page[data-phase="ready"] .tagline { transform: translate(0, 0); }
  .hint { bottom: 60px; }
}

@media (max-width: 600px) {
  .pill {
    padding: 6px 9px;
    font-size: 11px;
    bottom: 12px;
    left: auto;
    right: 12px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .loader, .logo, .name, .tagline, .hint {
    transition: none !important;
  }
  .pill { animation: none !important; }
}
`;

const HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>KALIPTO</title>
<meta name="description" content="A point cloud portrait of a cybersecurity researcher, built from 66,000 dots. Move the light."/>
<meta name="theme-color" content="#030305"/>
<style>${CSS}</style>
<script type="importmap">${IMPORT_MAP}</script>
</head>
<body>
<main class="page" data-phase="loading">
  <div class="stage" aria-hidden="true"></div>
  <div class="loader" role="progressbar" aria-label="Decrypting dots" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
    <svg class="ring" viewBox="-110 -110 220 220">${RING}</svg>
    <span class="counter">000</span>
    <span class="label">66,000 nodes</span>
  </div>
  <a class="logo" href="./">kalipto.</a>
  <h1 class="name">KALIPTO</h1>
  <p class="tagline">Breaks quiet systems safely</p>
  <p class="hint">Move the light</p>
  <a class="pill" href="https://github.com/kaliptozzsal-max/kalipto-bio">How this page was made &rarr;</a>
</main>
<script type="module" src="/hero/app.js"></script>
</body>
</html>`;

export function GET(): Response {
  return new Response(HTML, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
