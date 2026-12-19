/**
 * Visitor log collection and retrieval.
 *
 * Every page-ish request is turned into a VisitLog entry (IP, coarse geo,
 * path, method, response status, referrer, device/browser/OS derived from
 * the user agent) and LPUSHed onto a capped Redis list — newest first,
 * 5,000 entries retained. Writes are fire-and-forget: a Redis outage never
 * affects the response the visitor receives.
 *
 * IP extraction reuses `getClientKey` from api-security (Vercel-verified
 * headers first). This module is safe to call from middleware/edge.
 */

import { getClientKey } from "@/lib/api-security";
import { hasRedis, listLength, lpushCapped, lrangeJson, redisCmd } from "@/lib/redis";

export const LOGS_KEY = "admin:logs";
export const LOGS_CAP = 5_000;

export type VisitLog = {
  /** ISO-8601 timestamp. */
  t: string;
  ip: string;
  country?: string;
  city?: string;
  path: string;
  method: string;
  status: number;
  /** Raw user agent, truncated. */
  ua: string;
  device: "bot" | "mobile" | "tablet" | "desktop" | "unknown";
  browser?: string;
  os?: string;
  ref?: string;
};

/** Coarse device class from a user-agent string. */
export function classifyDevice(ua: string): VisitLog["device"] {
  const s = ua.toLowerCase();
  if (!s) return "unknown";
  if (/bot|crawler|spider|crawling|headless|curl\/|wget\/|python-|python\/|libwww|feedfetcher|monitoring|uptime/.test(s)) {
    return "bot";
  }
  if (/ipad|tablet|kindle|silk|playbook/.test(s)) return "tablet";
  if (/mobi|android|iphone|ipod|windows phone/.test(s)) return "mobile";
  return "desktop";
}

/** Best-effort browser name from a user-agent string. */
export function classifyBrowser(ua: string): string | undefined {
  const s = ua.toLowerCase();
  if (!s) return undefined;
  if (/edg\//.test(s)) return "Edge";
  if (/opr\/|opera/.test(s)) return "Opera";
  if (/firefox\//.test(s)) return "Firefox";
  if (/chrome\/|crios/.test(s)) return "Chrome";
  if (/safari\//.test(s)) return "Safari";
  if (/curl\/|wget\//.test(s)) return "curl";
  return undefined;
}

/** Best-effort OS name from a user-agent string. */
export function classifyOs(ua: string): string | undefined {
  const s = ua.toLowerCase();
  if (!s) return undefined;
  if (/windows nt/.test(s)) return "Windows";
  if (/android/.test(s)) return "Android";
  if (/iphone|ipad|ipod|ios/.test(s)) return "iOS";
  if (/mac os x|macintosh/.test(s)) return "macOS";
  if (/linux/.test(s)) return "Linux";
  return undefined;
}

function headerValue(request: Request, name: string): string | undefined {
  const raw = request.headers.get(name);
  if (!raw) return undefined;
  try {
    // Vercel geo headers arrive percent-encoded.
    return decodeURIComponent(raw).slice(0, 60) || undefined;
  } catch {
    return raw.slice(0, 60) || undefined;
  }
}

/** Build a sanitized log entry for one request/response pair. */
export function buildVisit(
  request: Request,
  pathname: string,
  status: number,
): VisitLog {
  const ua = (request.headers.get("user-agent") ?? "").slice(0, 300);
  const ref = (request.headers.get("referer") ?? "").slice(0, 200) || undefined;
  const entry: VisitLog = {
    t: new Date().toISOString(),
    ip: getClientKey(request),
    path: pathname.slice(0, 300),
    method: request.method.slice(0, 8),
    status,
    ua,
    device: classifyDevice(ua),
  };
  const country = headerValue(request, "x-vercel-ip-country");
  const city = headerValue(request, "x-vercel-ip-city");
  if (country) entry.country = country;
  if (city) entry.city = city;
  const browser = classifyBrowser(ua);
  const os = classifyOs(ua);
  if (browser) entry.browser = browser;
  if (os) entry.os = os;
  if (ref) entry.ref = ref;
  return entry;
}

/**
 * Append one entry. Never throws; returns false when logging is unavailable
 * (Redis not configured or unreachable).
 */
export async function recordVisit(entry: VisitLog): Promise<boolean> {
  if (!hasRedis()) return false;
  let raw: string;
  try {
    raw = JSON.stringify(entry);
  } catch {
    return false;
  }
  return lpushCapped(LOGS_KEY, raw, LOGS_CAP);
}

/**
 * Read a page of logs, newest first. `offset`/`limit` are LRANGE indexes
 * over the capped list. Also returns the current retained count.
 */
export async function readLogs(
  offset: number,
  limit: number,
): Promise<{ entries: VisitLog[]; total: number }> {
  if (!hasRedis()) return { entries: [], total: 0 };
  const safeOffset = Math.max(0, Math.min(LOGS_CAP - 1, offset));
  const safeLimit = Math.max(1, Math.min(200, limit));
  const [entries, total] = await Promise.all([
    lrangeJson<VisitLog>(LOGS_KEY, safeOffset, safeOffset + safeLimit - 1),
    listLength(LOGS_KEY),
  ]);
  return { entries, total };
}

/** Rough activity counters for the overview panel. */
export async function logStats(): Promise<{
  total: number;
  lastHour: number;
  uniqueIps: number;
  available: boolean;
}> {
  if (!hasRedis()) return { total: 0, lastHour: 0, uniqueIps: 0, available: false };
  const total = await listLength(LOGS_KEY);
  // Sample up to 500 recent entries for hour/unique-IP stats.
  const recent = await lrangeJson<VisitLog>(LOGS_KEY, 0, 499);
  const oneHourAgo = Date.now() - 3_600_000;
  let lastHour = 0;
  const ips = new Set<string>();
  for (const e of recent) {
    const ts = Date.parse(e.t);
    if (Number.isFinite(ts) && ts >= oneHourAgo) lastHour += 1;
    if (e.ip) ips.add(e.ip);
  }
  return { total, lastHour, uniqueIps: ips.size, available: true };
}

/** Best-effort flush used by tests/tools — clears the log list. */
export async function clearLogs(): Promise<void> {
  await redisCmd<string>("DEL", LOGS_KEY);
}
