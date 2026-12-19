/**
 * Pure schema for admin settings/content: types, defaults, sanitizers.
 *
 * Kept free of Redis and any server import so client components (dashboard
 * forms) can share the exact same shape and defaults as the server. The
 * persistence layer lives in `admin-settings.ts`.
 */

/** Sections rendered on the home page (src/app/page.tsx). */
export const HOME_SECTIONS = [
  "about",
  "memories",
  "sponsors",
  "skills",
  "focus",
  "methodology",
  "stack",
  "contact",
] as const;
export type HomeSectionId = (typeof HOME_SECTIONS)[number];

/** Top-level routes that can be taken offline from the dashboard. */
export const MANAGED_ROUTES = [
  "notes",
  "arcade",
  "challenge",
  "openSource",
  "tools",
  "void",
] as const;
export type ManagedRouteId = (typeof MANAGED_ROUTES)[number];

/** Tool slugs that can be hidden or renamed from the dashboard. */
export const MANAGED_TOOLS = [
  "camera",
  "json",
  "jwt",
  "base64",
  "hash",
  "regex",
  "timestamp",
  "url",
  "uuid",
  "markdown",
] as const;
export type ManagedToolId = (typeof MANAGED_TOOLS)[number];

export type AdminSettings = {
  version: 1;
  /** URL shuffler — live-controlled from the dashboard. */
  shuffler: { enabled: boolean; intervalMs: number };
  /** Home page section visibility. */
  sections: Record<HomeSectionId, boolean>;
  /** Top-level route visibility (hidden → redirected home). */
  routes: Record<ManagedRouteId, boolean>;
  /** Per-tool visibility + display-name override ("" = keep code default). */
  tools: Record<ManagedToolId, { enabled: boolean; name: string }>;
  /** Site-wide announcement bar ("" = off). */
  announcement: string;
};

export type AdminContent = {
  version: 1;
  /** Overrides for src/data/site.ts display fields. "" = use code default. */
  tagline: string;
  description: string;
  roles: string[];
  location: string;
};

export const defaultSettings: AdminSettings = {
  version: 1,
  shuffler: { enabled: true, intervalMs: 60 },
  sections: {
    about: true,
    memories: true,
    sponsors: true,
    skills: true,
    focus: true,
    methodology: true,
    stack: true,
    contact: true,
  },
  routes: {
    notes: true,
    arcade: true,
    challenge: true,
    openSource: true,
    tools: true,
    void: true,
  },
  tools: {
    camera: { enabled: true, name: "" },
    json: { enabled: true, name: "" },
    jwt: { enabled: true, name: "" },
    base64: { enabled: true, name: "" },
    hash: { enabled: true, name: "" },
    regex: { enabled: true, name: "" },
    timestamp: { enabled: true, name: "" },
    url: { enabled: true, name: "" },
    uuid: { enabled: true, name: "" },
    markdown: { enabled: true, name: "" },
  },
  announcement: "",
};

export const defaultContent: AdminContent = {
  version: 1,
  tagline: "",
  description: "",
  roles: [],
  location: "",
};

function clampString(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asBool(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

/** Validate an arbitrary object into a complete AdminSettings document. */
export function sanitizeSettings(raw: unknown): AdminSettings {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const shuffler = (input.shuffler ?? {}) as Record<string, unknown>;
  const sections = (input.sections ?? {}) as Record<string, unknown>;
  const routes = (input.routes ?? {}) as Record<string, unknown>;
  const tools = (input.tools ?? {}) as Record<string, unknown>;

  const interval = Number(shuffler.intervalMs);
  const out: AdminSettings = {
    version: 1,
    shuffler: {
      enabled: asBool(shuffler.enabled, defaultSettings.shuffler.enabled),
      intervalMs: Number.isFinite(interval)
        ? Math.min(60_000, Math.max(40, Math.round(interval)))
        : defaultSettings.shuffler.intervalMs,
    },
    sections: { ...defaultSettings.sections },
    routes: { ...defaultSettings.routes },
    tools: { ...defaultSettings.tools },
    announcement: clampString(input.announcement, 200),
  };

  for (const id of HOME_SECTIONS) {
    out.sections[id] = asBool(sections[id], defaultSettings.sections[id]);
  }
  for (const id of MANAGED_ROUTES) {
    out.routes[id] = asBool(routes[id], defaultSettings.routes[id]);
  }
  for (const id of MANAGED_TOOLS) {
    const t = (tools[id] ?? {}) as Record<string, unknown>;
    out.tools[id] = {
      enabled: asBool(t.enabled, defaultSettings.tools[id].enabled),
      name: clampString(t.name, 40),
    };
  }
  return out;
}

/** Validate an arbitrary object into a complete AdminContent document. */
export function sanitizeContent(raw: unknown): AdminContent {
  const input = (raw && typeof raw === "object" ? raw : {}) as Record<
    string,
    unknown
  >;
  const rawRoles = Array.isArray(input.roles) ? input.roles : [];
  const roles = rawRoles
    .filter((r): r is string => typeof r === "string")
    .map((r) => r.trim().slice(0, 60))
    .filter((r) => r.length > 0)
    .slice(0, 8);

  return {
    version: 1,
    tagline: clampString(input.tagline, 120),
    description: clampString(input.description, 300),
    roles,
    location: clampString(input.location, 60),
  };
}
