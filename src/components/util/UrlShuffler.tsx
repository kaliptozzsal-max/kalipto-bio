"use client";

import { useEffect } from "react";

type UrlShufflerProps = {
  /** Milliseconds between URL updates (default 1000 = every second). */
  intervalMs?: number;
  /** Length of the random alphanumeric path segment (default 10). */
  pathLength?: number;
  /** Master switch (default true). */
  enabled?: boolean;
};

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";

/**
 * Uniform random alphanumeric segment. `crypto.getRandomValues` with
 * rejection sampling: 256 is not divisible by 36, so byte values 252–255 are
 * redrawn instead of being kept — without that, digits 0–3 would be slightly
 * more likely than every other character.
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
 * - Uses `history.replaceState()` exclusively: no history entries are added,
 *   so Back/Forward still step through real pages. The current
 *   `history.state` is passed through untouched — it carries the App
 *   Router's per-entry metadata that Back/Forward relies on.
 * - Query string and hash are re-read on every tick, so they survive each
 *   replace (and any hash the user sets mid-session).
 * - Refreshing or sharing a shuffled URL is safe: the `fallback` rewrite in
 *   next.config.ts serves the home page for unmatched paths instead of a 404.
 * - The first change happens immediately on load, then repeats every
 *   `intervalMs` (default 1000). The tick pauses while the tab is hidden
 *   (nothing visible, and browsers throttle background timers anyway).
 *
 * Renders nothing.
 */
export function UrlShuffler({
  intervalMs = 1000,
  pathLength = 10,
  enabled = true,
}: UrlShufflerProps) {
  useEffect(() => {
    if (!enabled || intervalMs <= 0) return;

    let timer: number | undefined;

    function schedule() {
      timer = window.setTimeout(tick, intervalMs);
    }

    function tick() {
      if (document.visibilityState === "visible") {
        const { search, hash } = window.location;
        const next = `/${randomPath(pathLength)}${search}${hash}`;
        // history.state carries Next's per-entry router metadata — passing it
        // through keeps Back/Forward working after the URL is replaced.
        window.history.replaceState(window.history.state, "", next);
      }
      schedule();
    }

    // First change lands immediately after hydration, then every intervalMs.
    tick();
    return () => window.clearTimeout(timer);
  }, [enabled, intervalMs, pathLength]);

  return null;
}
