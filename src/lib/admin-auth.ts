/**
 * Stateless admin sessions + password verification.
 *
 * Session token: `{expiresAtMs}.{hmac-sha256-hex}` where the HMAC covers
 * `kalipto-admin:{expiresAtMs}` with SESSION_SECRET. No server-side session
 * store is needed (serverless-safe); rotating SESSION_SECRET invalidates
 * every session at once.
 *
 * Passwords are never compared directly: both sides are SHA-256 digested and
 * the fixed-length hex digests are compared in constant time. The password
 * itself lives only in the ADMIN_PASSWORD env var — there is no default, and
 * when it is missing the login endpoint refuses with 503 instead of falling
 * back to any known value.
 *
 * Server-only by contract: never import from client components.
 */

const COOKIE_NAME = "kalipto_admin";
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24h
const SIG_TAG = "kalipto-admin";

export const ADMIN_COOKIE = COOKIE_NAME;

export function sessionTtlSeconds(): number {
  return Math.floor(SESSION_TTL_MS / 1000);
}

/** Constant-time string compare (length-safe: false on length mismatch). */
export function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(sig)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** True when both env prerequisites are present (admin is usable). */
export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET);
}

export type PasswordCheck =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "mismatch" };

/** Verify a submitted password against ADMIN_PASSWORD in constant time. */
export async function checkPassword(
  submitted: string,
): Promise<PasswordCheck> {
  const expected = process.env.ADMIN_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  if (!expected || !secret) return { ok: false, reason: "not_configured" };
  if (typeof submitted !== "string" || submitted.length === 0) {
    return { ok: false, reason: "mismatch" };
  }
  const [a, b] = await Promise.all([
    sha256Hex(submitted),
    sha256Hex(expected),
  ]);
  return constantTimeEqual(a, b) ? { ok: true } : { ok: false, reason: "mismatch" };
}

/** Mint a fresh session token valid for SESSION_TTL_MS. */
export async function createSessionToken(): Promise<string | null> {
  const secret = process.env.SESSION_SECRET;
  if (!secret) return null;
  const exp = Date.now() + SESSION_TTL_MS;
  const sig = await hmacHex(secret, `${SIG_TAG}:${exp}`);
  return `${exp}.${sig}`;
}

/** Validate a session cookie value (format + expiry + signature). */
export async function verifySessionToken(
  token: string | null | undefined,
): Promise<boolean> {
  const secret = process.env.SESSION_SECRET;
  if (!secret || !token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const expRaw = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!/^\d{13,19}$/.test(expRaw) || !/^[0-9a-f]{64}$/.test(sig)) return false;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp <= Date.now()) return false;
  const expected = await hmacHex(secret, `${SIG_TAG}:${exp}`);
  return constantTimeEqual(sig, expected);
}

/** Read + verify the session from an incoming request's Cookie header. */
export async function requestHasSession(request: Request): Promise<boolean> {
  const header = request.headers.get("cookie");
  if (!header) return false;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE_NAME) {
      return verifySessionToken(decodeURIComponent(rest.join("=")));
    }
  }
  return false;
}

/**
 * Full Set-Cookie value (HttpOnly, Lax, Secure in production).
 * Pass an empty `value` to clear the cookie (with Max-Age=0).
 */
export function sessionCookieAttributes(
  value: string,
  maxAgeSeconds: number,
): string {
  const parts = [
    `${COOKIE_NAME}=${value}`,
    `Path=/`,
    `HttpOnly`,
    `SameSite=Lax`,
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (process.env.NODE_ENV === "production") parts.push("Secure");
  return parts.join("; ");
}
