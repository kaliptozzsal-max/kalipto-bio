/**
 * GET /api/admin/settings  → current settings document
 * PUT /api/admin/settings  → validate + persist { settings: {...} }
 *
 * Session-authenticated; PUT is same-origin checked and bounded. The
 * sanitizer inside saveSettings is the real gate — anything unexpected in
 * the payload is dropped before it reaches Redis.
 */

import { apiJson, isTrustedOrigin, readBoundedJsonObject } from "@/lib/api-security";
import { requestHasSession } from "@/lib/admin-auth";
import { loadSettings, saveSettings } from "@/lib/admin-settings";

const MAX_BODY_BYTES = 16_384;

async function requireSession(request: Request): Promise<Response | null> {
  if (!(await requestHasSession(request))) {
    return apiJson({ ok: false, message: "Unauthorized." }, 401);
  }
  return null;
}

export async function GET(request: Request) {
  const denied = await requireSession(request);
  if (denied) return denied;
  return apiJson({ ok: true, settings: await loadSettings() });
}

export async function PUT(request: Request) {
  const denied = await requireSession(request);
  if (denied) return denied;
  if (!isTrustedOrigin(request)) {
    return apiJson({ ok: false, message: "Forbidden origin." }, 403);
  }

  const parsed = await readBoundedJsonObject(request, {
    maxBytes: MAX_BODY_BYTES,
    allowedKeys: ["settings"],
  });
  if (!parsed.ok) return parsed.response;

  const settings = await saveSettings(parsed.data.settings);
  return apiJson({ ok: true, settings });
}
