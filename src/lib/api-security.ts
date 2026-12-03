/**
 * Shared server-side security helpers for Route Handlers.
 *
 * Centralizes cross-origin request checks, trusted client IP extraction,
 * bounded JSON body reading (preventing memory DoS and prototype pollution),
 * bounded-memory rate limiting, and non-cacheable JSON responses.
 */

export const API_SECURITY_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow",
} as const;

export function apiJson(
  body: unknown,
  status = 200,
  extraHeaders?: HeadersInit,
): Response {
  return Response.json(body, {
    status,
    headers: {
      ...API_SECURITY_HEADERS,
      ...(extraHeaders ?? {}),
    },
  });
}

/**
 * Extracts a best-effort client IP while prioritizing edge-verified headers
 * set by Vercel over spoofable client `x-forwarded-for` values.
 */
export function getClientKey(request: Request): string {
  const vercelIp = request.headers.get("x-vercel-forwarded-for");
  if (vercelIp) return vercelIp.split(",")[0]!.trim();

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]!.trim();

  return "local";
}

/**
 * Verifies same-origin intent on state-changing requests (`POST`, `DELETE`, etc.).
 * Blocks browser cross-site calls signaled via `Sec-Fetch-Site` or `Origin`.
 */
export function isTrustedOrigin(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") return false;

  const origin = request.headers.get("origin")?.trim();
  if (!origin) return true;

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return false;
  }

  const forwardedHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.split(",")[0]?.trim();

  if (forwardedHost) {
    return originUrl.host.toLowerCase() === forwardedHost.toLowerCase();
  }

  const allowedHosts = new Set([
    "kaliptosal.com",
    "www.kaliptosal.com",
    "localhost",
    "127.0.0.1",
  ]);
  return allowedHosts.has(originUrl.hostname.toLowerCase());
}

type RateBucket = { count: number; resetAt: number };

export function createRateLimiter({
  windowMs,
  maxAttempts,
  maxBuckets = 1000,
}: {
  windowMs: number;
  maxAttempts: number;
  maxBuckets?: number;
}) {
  const buckets = new Map<string, RateBucket>();

  return function isRateLimited(request: Request): boolean {
    const now = Date.now();
    const key = getClientKey(request);
    const current = buckets.get(key);

    if (!current || current.resetAt <= now) {
      if (buckets.size >= maxBuckets) {
        for (const [bucketKey, bucket] of buckets) {
          if (bucket.resetAt <= now) buckets.delete(bucketKey);
        }
        if (buckets.size >= maxBuckets) {
          const oldest = buckets.keys().next().value;
          if (oldest !== undefined) buckets.delete(oldest);
        }
      }
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return false;
    }

    current.count += 1;
    return current.count > maxAttempts;
  };
}

const POISON_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export type BoundedJsonResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; response: Response };

export async function readBoundedJsonObject(
  request: Request,
  {
    maxBytes,
    allowedKeys,
  }: {
    maxBytes: number;
    allowedKeys?: readonly string[];
  },
): Promise<BoundedJsonResult> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) {
    return {
      ok: false,
      response: apiJson({ ok: false, message: "Expected application/json." }, 415),
    };
  }

  const declaredLength = Number(request.headers.get("content-length") ?? 0);
  if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
    return {
      ok: false,
      response: apiJson({ ok: false, message: "Request is too large." }, 413),
    };
  }

  let raw = "";
  if (request.body) {
    try {
      const reader = request.body.getReader();
      const chunks: Uint8Array[] = [];
      let size = 0;

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel();
          return {
            ok: false,
            response: apiJson({ ok: false, message: "Request is too large." }, 413),
          };
        }
        chunks.push(value);
      }

      const body = new Uint8Array(size);
      let offset = 0;
      for (const chunk of chunks) {
        body.set(chunk, offset);
        offset += chunk.byteLength;
      }
      raw = new TextDecoder().decode(body);
    } catch {
      return {
        ok: false,
        response: apiJson({ ok: false, message: "Could not read request." }, 400),
      };
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return {
      ok: false,
      response: apiJson({ ok: false, message: "Malformed JSON." }, 400),
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      response: apiJson({ ok: false, message: "Invalid JSON payload." }, 400),
    };
  }

  const clean = Object.create(null) as Record<string, unknown>;
  const allowed = allowedKeys ? new Set(allowedKeys) : null;

  for (const [key, value] of Object.entries(parsed)) {
    if (POISON_KEYS.has(key)) {
      return {
        ok: false,
        response: apiJson({ ok: false, message: "Invalid payload." }, 400),
      };
    }
    if (allowed && !allowed.has(key)) {
      return {
        ok: false,
        response: apiJson({ ok: false, message: "Unexpected field." }, 422),
      };
    }
    clean[key] = value;
  }

  return { ok: true, data: clean };
}
