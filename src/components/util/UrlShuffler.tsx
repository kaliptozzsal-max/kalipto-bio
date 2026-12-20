"use client";

import { useEffect } from "react";

type UrlShufflerProps = {
  /** Milliseconds between URL updates (default 60 ≈ 16.67/s ≈ 1,000/min). */
  intervalMs?: number;
  /** Length of the random alphanumeric path segment (default 10). */
  pathLength?: number;
  /** Master switch (default true). */
  enabled?: boolean;
};

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";

/**
 * Uniform random alphanumeric segment via `crypto.getRandomValues` with
 * rejection sampling: 256 is not divisible by 36, so byte values 252–255 are
 * redrawn instead of kept — without that, digits 0–3 would be slightly more
 * likely than every other character. Crypto-secure and bias-free.
 */
function randomPath(length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let path = "";
  for (let i = 0; i < length; i += 1) {
    let value = bytes[i];
    while (value >= 252) {
      crypto.getRandomValues(bytes.subarray(i, i + 1));
      value = bytes[i];
    }
    path += ALPHABET[value % 36];
  }
  return path;
}

/**
 * Continuously rewrites the address bar to a fresh random path — a dynamic
 * URL effect that never reloads, navigates, or touches page content.
 *
 * Rate: one update per `intervalMs` (default 60ms → exactly 1,000 updates per
 * 60 seconds). The schedule is **drift-compensated**: every tick is planned
 * against its absolute ideal time (`origin + n × intervalMs`), so a late
 * timer only shortens the next delay instead of shifting the whole cadence —
 * setTimeout's inherent jitter never accumulates into a slow-down.
 *
 * - Uses `history.replaceState()` exclusively: no history entries are added,
 *   so Back/Forward still step through real pages. The current
 *   `history.state` is passed through untouched — it carries the App
 *   Router's per-entry metadata that Back/Forward relies on.
 * - Query string and hash are re-read on every tick, so they survive each
 *   replace (and any hash the user sets mid-session).
 * - Pauses while the tab is hidden: the schedule keeps running but no URL
 *   is written, so nothing changes off-screen and no catch-up burst fires
 *   when the tab returns (late ticks were skipped, not queued).
 * - Refreshing or sharing a shuffled URL is safe: the `fallback` rewrite in
 *   next.config.ts serves the home page for unmatched paths instead of 404.
 *
 * Renders nothing.
 */
export function UrlShuffler({
  intervalMs = 60,
  pathLength = 10,
  enabled = true,
}: UrlShufflerProps) {
  useEffect(() => {
    if (!enabled || intervalMs <= 0) return;

    let timer: number | undefined;
    let seq = 0;
    const origin = performance.now();

    function shuffle() {
      // Never touch the admin dashboard: a replaced URL there would break
      // refresh, deep links, and form flows. The check runs every tick so
      // client-side navigation into /admin pauses writes immediately.
      if (window.location.pathname.startsWith("/admin")) return;
      // Same for the SOC console: a replaced URL would reload into the
      // root fallback and lose the dashboard view.
      if (window.location.pathname.startsWith("/soc")) return;
      const { search, hash } = window.location;
      const next = `/${randomPath(pathLength)}${search}${hash}`;
      // history.state carries Next's per-entry router metadata — passing it
      // through keeps Back/Forward working after the URL is replaced.
      window.history.replaceState(window.history.state, "", next);
    }

    function scheduleNext() {
      seq += 1;
      const target = origin + seq * intervalMs;
      // Never negative: a late tick catches up immediately instead of
      // drifting further behind.
      timer = window.setTimeout(tick, Math.max(0, target - performance.now()));
    }

    function tick() {
      // Pause when hidden: keep the cadence bookkeeping, skip the write.
      if (document.visibilityState === "visible") shuffle();
      scheduleNext();
    }

    // First change lands immediately after hydration, then every intervalMs.
    shuffle();
    scheduleNext();

    return () => window.clearTimeout(timer);
  }, [enabled, intervalMs, pathLength]);

  return null;
}
