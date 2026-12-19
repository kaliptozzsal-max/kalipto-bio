/**
 * POST /api/admin/login — password login for the admin dashboard.
 *
 * Security posture:
 *  - same-origin check (isTrustedOrigin)
 *  - per-IP rate limit: 10 attempts / 15 min (Redis-backed with in-memory
 *    fallback when Redis is unavailable)
 *  - bounded JSON body, single allowed field
 *  - constant-time password verification, no default password (503 when
 *    ADMIN_PASSWORD/SESSION_SECRET are not configured)
 *  - every attempt is written to the visitor log (path "/admin/login",
 *    status 200 or 401) so the owner can see brute-force attempts
 */

import {
  apiJson,
  createRateLimiter,
  getClientKey,
  isTrustedOrigin,
  readBoundedJsonObject,
} from "@/lib/api-security";
import {
  checkPassword,
  createSessionToken,
  sessionCookieAttributes,
  sessionTtlSeconds,
} from "@/lib/admin-auth";
import { delKey, hasRedis, incrWithTtl } from "@/lib/redis";
import { buildVisit, recordVisit } from "@/lib/site-log";

const MAX_BODY_BYTES = 2048;
const REDIS_LIMIT_KEY = "admin:rl:login";
const LIMIT_WINDOW_S = 900; // 15 minutes
const LIMIT_MAX = 10;

// In-memory fallback used only when Redis is unavailable.
const isRateLimited = createRateLimiter({
  windowMs: LIMIT_WINDOW_S * 1000,
  maxAttempts: LIMIT_MAX,
  maxBuckets: 200,
});

async function rateLimited(request: Request): Promise<boolean> {
  if (hasRedis()) {
    const count = await incrWithTtl(
      `${REDIS_LIMIT_KEY}:${getClientKey(request)}`,
      LIMIT_WINDOW_S,
    );
    if (count !== null) return count > LIMIT_MAX;
    // Redis errored mid-flight → fall back to the in-memory limiter.
  }
  return isRateLimited(request);
}

async function logAttempt(request: Request, status: number): Promise<void> {
  // Logged under the human-facing path so it is obvious in the log viewer.
  await recordVisit(buildVisit(request, "/admin/login", status));
}

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return apiJson({ ok: false, message: "Forbidden origin." }, 403);
  }

  if (await rateLimited(request)) {
    return apiJson(
      { ok: false, message: "Too many attempts. Wait 15 minutes." },
      429,
      { "Retry-After": String(LIMIT_WINDOW_S) },
    );
  }

  const parsed = await readBoundedJsonObject(request, {
    maxBytes: MAX_BODY_BYTES,
    allowedKeys: ["password"],
  });
  if (!parsed.ok) return parsed.response;

  const password = parsed.data.password;
  const check = await checkPassword(
    typeof password === "string" ? password : "",
  );

  if (!check.ok) {
    if (check.reason === "not_configured") {
      return apiJson(
        {
          ok: false,
          message:
            "Admin login is not configured on this deployment (ADMIN_PASSWORD / SESSION_SECRET missing).",
        },
        503,
      );
    }
    await logAttempt(request, 401);
    return apiJson({ ok: false, message: "Wrong password." }, 401);
  }

  const token = await createSessionToken();
  if (!token) {
    return apiJson(
      { ok: false, message: "Session secret is not configured." },
      503,
    );
  }

  // Successful login resets the rate-limit budget for this IP.
  if (hasRedis()) await delKey(`${REDIS_LIMIT_KEY}:${getClientKey(request)}`);
  await logAttempt(request, 200);

  const headers = new Headers({ "Content-Type": "application/json" });
  headers.append(
    "Set-Cookie",
    sessionCookieAttributes(encodeURIComponent(token), sessionTtlSeconds()),
  );
  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers,
  });
}
