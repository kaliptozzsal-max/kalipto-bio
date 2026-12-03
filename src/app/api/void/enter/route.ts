import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import {
  apiJson,
  createRateLimiter,
  isTrustedOrigin,
  readBoundedJsonObject,
} from "@/lib/api-security";

const MAX_BODY_BYTES = 512;
const COOKIE_NAME = "kalipto_void_session";
const SESSION_MAX_AGE = 60 * 60 * 24; // 24 hours

// SHA-256 of the master flag; plaintext never sits in source.
const MASTER_DIGEST =
  "82185f10b0ca06e487785c258d94e4f7be1ef20a2185b963439571b35ecafac9";

const isRateLimited = createRateLimiter({
  windowMs: 60_000,
  maxAttempts: 15,
  maxBuckets: 500,
});

function signingKey(): string {
  return (
    process.env.VOID_SESSION_SECRET ||
    process.env.VERCEL_PROJECT_ID ||
    `${MASTER_DIGEST}:void-session`
  );
}

function createSignedCookieValue(): string {
  const issuedAt = String(Math.floor(Date.now() / 1000));
  const sig = createHmac("sha256", signingKey())
    .update(issuedAt)
    .digest("hex");
  return `${issuedAt}.${sig}`;
}

function verifySignedCookieValue(value: string | undefined): boolean {
  if (!value) return false;
  const parts = value.split(".");
  if (parts.length !== 2) return false;

  const [issuedAtRaw, providedHex] = parts;
  if (!/^\d{10,12}$/.test(issuedAtRaw) || !/^[0-9a-f]{64}$/i.test(providedHex)) {
    return false;
  }

  const age = Math.floor(Date.now() / 1000) - Number(issuedAtRaw);
  if (!Number.isFinite(age) || age < 0 || age > SESSION_MAX_AGE) return false;

  const expected = createHmac("sha256", signingKey())
    .update(issuedAtRaw)
    .digest();
  const provided = Buffer.from(providedHex, "hex");
  return provided.length === expected.length && timingSafeEqual(provided, expected);
}

function cookieHeader(value: string, maxAge: number): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${value}; Path=/; HttpOnly; SameSite=Strict${secure}; Max-Age=${maxAge}`;
}

function matchesMasterFlag(flag: string): boolean {
  const supplied = createHash("sha256").update(flag).digest();
  const expected = Buffer.from(MASTER_DIGEST, "hex");
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export async function GET() {
  const store = await cookies();
  const open = verifySignedCookieValue(store.get(COOKIE_NAME)?.value);
  return apiJson({ open });
}

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return apiJson({ ok: false, message: "Forbidden origin." }, 403);
  }

  if (isRateLimited(request)) {
    return apiJson({ ok: false, message: "Too many attempts." }, 429, {
      "Retry-After": "60",
    });
  }

  const parsed = await readBoundedJsonObject(request, {
    maxBytes: MAX_BODY_BYTES,
    allowedKeys: ["flag"],
  });
  if (!parsed.ok) return parsed.response;

  const flag = parsed.data.flag;
  if (
    typeof flag !== "string" ||
    flag.length > 96 ||
    !/^KALIPTO\{[A-Za-z0-9_@$!.-]{1,64}\}$/.test(flag)
  ) {
    return apiJson({ ok: false, message: "Invalid flag format." }, 422);
  }

  if (!matchesMasterFlag(flag)) {
    return apiJson({ ok: false, message: "The void rejects you." });
  }

  return apiJson(
    { ok: true, message: "Access granted." },
    200,
    { "Set-Cookie": cookieHeader(createSignedCookieValue(), SESSION_MAX_AGE) },
  );
}

export function DELETE(request: Request) {
  if (!isTrustedOrigin(request)) {
    return apiJson({ ok: false, message: "Forbidden origin." }, 403);
  }
  return apiJson(
    { ok: true },
    200,
    { "Set-Cookie": cookieHeader("", 0) },
  );
}
