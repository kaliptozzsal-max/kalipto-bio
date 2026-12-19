/**
 * GET /api/admin/logs?offset=0&limit=50 — paginated visitor log reader.
 * Session-authenticated (middleware + here). Read-only.
 */

import { apiJson } from "@/lib/api-security";
import { requestHasSession } from "@/lib/admin-auth";
import { readLogs } from "@/lib/site-log";

export async function GET(request: Request) {
  if (!(await requestHasSession(request))) {
    return apiJson({ ok: false, message: "Unauthorized." }, 401);
  }

  const url = new URL(request.url);
  const offsetRaw = Number.parseInt(url.searchParams.get("offset") ?? "0", 10);
  const limitRaw = Number.parseInt(url.searchParams.get("limit") ?? "50", 10);
  const offset = Number.isFinite(offsetRaw) ? offsetRaw : 0;
  const limit = Number.isFinite(limitRaw) ? limitRaw : 50;

  const { entries, total } = await readLogs(offset, limit);
  return apiJson({ ok: true, entries, total, offset, limit });
}
