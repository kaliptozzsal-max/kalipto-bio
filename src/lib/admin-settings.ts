/**
 * Persistence for admin settings and content (two JSON documents in Redis).
 *
 * Loading merges stored values over the built-in defaults from
 * `admin-settings-schema` — a missing, partial, or corrupt document
 * degrades to the shipped site rather than breaking it. Saving runs the
 * same sanitizer first, so only known fields ever reach storage.
 *
 * Server-only by contract: never import from client components (client
 * forms import the pure schema module instead).
 */

import { getJson, setJson } from "@/lib/redis";
import {
  type AdminContent,
  type AdminSettings,
  defaultContent,
  defaultSettings,
  sanitizeContent,
  sanitizeSettings,
} from "@/lib/admin-settings-schema";

export * from "@/lib/admin-settings-schema";

export const SETTINGS_KEY = "admin:settings";
export const CONTENT_KEY = "admin:content";

/** Load settings (stored → defaults merge via sanitize). */
export async function loadSettings(): Promise<AdminSettings> {
  const stored = await getJson<unknown>(SETTINGS_KEY);
  if (!stored) return structuredClone(defaultSettings);
  return sanitizeSettings(stored);
}

/** Persist a validated settings document. */
export async function saveSettings(raw: unknown): Promise<AdminSettings> {
  const clean = sanitizeSettings(raw);
  const ok = await setJson(SETTINGS_KEY, clean);
  // Same-process readers (pages rendered in this worker) see the change
  // immediately; other workers converge within CACHE_TTL_MS.
  if (ok) settingsCache = null;
  return clean;
}

/** Load content overrides (missing document → empty overrides). */
export async function loadContent(): Promise<AdminContent> {
  const stored = await getJson<unknown>(CONTENT_KEY);
  if (!stored) return structuredClone(defaultContent);
  return sanitizeContent(stored);
}

/** Persist a validated content document. */
export async function saveContent(raw: unknown): Promise<AdminContent> {
  const clean = sanitizeContent(raw);
  const ok = await setJson(CONTENT_KEY, clean);
  if (ok) contentCache = null;
  return clean;
}

/*
 * Short-lived module cache so the root layout (and middleware, each in its
 * own runtime) reads each document at most once per TTL instead of once per
 * request. Saves propagate within the TTL window.
 */
const CACHE_TTL_MS = 5_000;
let settingsCache: { at: number; value: AdminSettings } | null = null;
let contentCache: { at: number; value: AdminContent } | null = null;

export async function loadSettingsCached(): Promise<AdminSettings> {
  const now = Date.now();
  if (settingsCache && now - settingsCache.at < CACHE_TTL_MS) {
    return settingsCache.value;
  }
  const value = await loadSettings();
  settingsCache = { at: Date.now(), value };
  return value;
}

export async function loadContentCached(): Promise<AdminContent> {
  const now = Date.now();
  if (contentCache && now - contentCache.at < CACHE_TTL_MS) {
    return contentCache.value;
  }
  const value = await loadContent();
  contentCache = { at: Date.now(), value };
  return value;
}
