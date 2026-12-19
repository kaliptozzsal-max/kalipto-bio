/**
 * Minimal Upstash Redis REST client — zero dependencies, works in every
 * runtime (Node route handlers, middleware/edge, server components).
 *
 * Protocol: POST {UPSTASH_REDIS_REST_URL} with a JSON array of command
 * arguments, `Authorization: Bearer {UPSTASH_REDIS_REST_TOKEN}`.
 *
 * When the env vars are missing every helper returns a safe null/false and
 * the dependent feature degrades (no logs, default settings) — the site
 * never depends on Redis being configured.
 *
 * Server-only by contract: this module must never be imported from a client
 * component (Turbopack fails on server modules reaching the browser bundle).
 */

const REST_URL = process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN;

export function hasRedis(): boolean {
  return Boolean(REST_URL && REST_TOKEN);
}

/** Run one Redis command. Returns null on any failure (never throws). */
export async function redisCmd<T = unknown>(
  ...args: (string | number)[]
): Promise<T | null> {
  if (!REST_URL || !REST_TOKEN) return null;
  try {
    const res = await fetch(REST_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REST_TOKEN}`,
        "Content-Type": "application/json",
      },
      // Upstash commands are POSTs (never cached by Next's data cache);
      // no `cache: "no-store"` here on purpose — a no-store fetch would
      // mark consuming routes as dynamically rendered.
      body: JSON.stringify(args.map(String)),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: unknown; error?: string };
    if (data.error) return null;
    return (data.result ?? null) as T;
  } catch {
    return null;
  }
}

/** GET a JSON document; null when missing or corrupt. */
export async function getJson<T>(key: string): Promise<T | null> {
  const raw = await redisCmd<string>("GET", key);
  if (typeof raw !== "string" || raw.length === 0) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/** SET a JSON document. Returns false when Redis is unavailable. */
export async function setJson(key: string, value: unknown): Promise<boolean> {
  let raw: string;
  try {
    raw = JSON.stringify(value);
  } catch {
    return false;
  }
  return (await redisCmd<string>("SET", key, raw)) === "OK";
}

/**
 * Push onto a list newest-first and trim to `cap` entries.
 * Two commands, best-effort: a failed trim still leaves the push intact.
 */
export async function lpushCapped(
  key: string,
  value: string,
  cap: number,
): Promise<boolean> {
  const pushed = (await redisCmd<string>("LPUSH", key, value)) !== null;
  if (pushed) await redisCmd<string>("LTRIM", key, 0, cap - 1);
  return pushed;
}

/** LRANGE key start stop → parsed JSON entries (skips corrupt items). */
export async function lrangeJson<T>(
  key: string,
  start: number,
  stop: number,
): Promise<T[]> {
  const raw = await redisCmd<unknown[]>("LRANGE", key, start, stop);
  if (!Array.isArray(raw)) return [];
  const out: T[] = [];
  for (const item of raw) {
    if (typeof item !== "string") continue;
    try {
      out.push(JSON.parse(item) as T);
    } catch {
      /* skip corrupt entry */
    }
  }
  return out;
}

/** LLEN with 0 fallback. */
export async function listLength(key: string): Promise<number> {
  const n = await redisCmd<string | number>("LLEN", key);
  const parsed = Number(n);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * INCR a counter, setting its TTL the first time it is created.
 * Returns null when Redis is unavailable (caller falls back).
 */
export async function incrWithTtl(
  key: string,
  ttlSeconds: number,
): Promise<number | null> {
  const next = await redisCmd<string | number>("INCR", key);
  if (next === null) return null;
  const n = Number(next);
  if (!Number.isFinite(n)) return null;
  if (n === 1) await redisCmd<string>("EXPIRE", key, ttlSeconds);
  return n;
}

/** DEL a key (used to reset counters on successful login). */
export async function delKey(key: string): Promise<void> {
  await redisCmd<string>("DEL", key);
}
