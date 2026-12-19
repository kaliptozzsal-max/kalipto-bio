/**
 * POST /api/admin/logout — clears the admin session cookie.
 * Same-origin checked; always succeeds (idempotent).
 */

import { apiJson, isTrustedOrigin } from "@/lib/api-security";
import { sessionCookieAttributes } from "@/lib/admin-auth";

export async function POST(request: Request) {
  if (!isTrustedOrigin(request)) {
    return apiJson({ ok: false, message: "Forbidden origin." }, 403);
  }

  const headers = new Headers({ "Content-Type": "application/json" });
  headers.append("Set-Cookie", sessionCookieAttributes("", 0));
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
}
