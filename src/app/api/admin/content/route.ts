/**
 * GET /api/admin/content  → current content overrides
 * PUT /api/admin/content  → validate + persist { content: {...} }
 *
 * Session-authenticated; PUT is same-origin checked and bounded. The
 * sanitizer inside saveContent drops anything outside the known shape.
 */

import { apiJson, isTrustedOrigin, readBoundedJsonObject } from "@/lib/api-security";
import { requestHasSession } from "@/lib/admin-auth";
import { loadContent, saveContent } from "@/lib/admin-settings";

const MAX_BODY_BYTES = 8_192;

async function requireSession(request: Request): Promise<Response | null> {
  if (!(await requestHasSession(request))) {
    return apiJson({ ok: false, message: "Unauthorized." }, 401);
  }
  return null;
}

export async function GET(request: Request) {
  const denied = await requireSession(request);
  if (denied) return denied;
  return apiJson({ ok: true, content: await loadContent() });
}

export async function PUT(request: Request) {
  const denied = await requireSession(request);
  if (denied) return denied;
  if (!isTrustedOrigin(request)) {
    return apiJson({ ok: false, message: "Forbidden origin." }, 403);
  }

  const parsed = await readBoundedJsonObject(request, {
    maxBytes: MAX_BODY_BYTES,
    allowedKeys: ["content"],
  });
  if (!parsed.ok) return parsed.response;

  const content = await saveContent(parsed.data.content);
  return apiJson({ ok: true, content });
}
