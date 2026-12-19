"use client";

import { useEffect, useState } from "react";
import {
  type AdminSettings,
  HOME_SECTIONS,
  MANAGED_ROUTES,
  MANAGED_TOOLS,
  defaultSettings,
} from "@/lib/admin-settings-schema";

const SECTION_LABELS: Record<string, string> = {
  about: "About",
  memories: "Archive",
  sponsors: "Patrons",
  skills: "Skills",
  focus: "Practice",
  methodology: "Methodology",
  stack: "Stack",
  contact: "Contact",
};

const ROUTE_LABELS: Record<string, string> = {
  notes: "Notes",
  arcade: "Arcade",
  challenge: "Challenge",
  openSource: "Open Source",
  tools: "Tools",
  void: "Void",
};

function titleCase(slug: string): string {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

type SaveState = "idle" | "saving" | "saved" | "error";

/**
 * Full settings editor: shuffler, announcement bar, home sections, route
 * visibility, and per-tool enable/rename. Loads the current document, PUTs
 * the whole sanitized document on save.
 */
export function SettingsForm() {
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/admin/settings", { cache: "no-store" });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          settings?: AdminSettings;
          message?: string;
        };
        if (cancelled) return;
        if (res.ok && data.ok && data.settings) setSettings(data.settings);
        else setError(data.message ?? "Failed to load settings.");
      } catch {
        if (!cancelled) setError("Network error.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function save() {
    if (!settings) return;
    setState("saving");
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        settings?: AdminSettings;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setState("error");
        setError(data.message ?? `Save failed (${res.status}).`);
        return;
      }
      if (data.settings) setSettings(data.settings);
      setState("saved");
      window.setTimeout(() => setState("idle"), 2500);
    } catch {
      setState("error");
      setError("Network error.");
    }
  }

  if (error && !settings) {
    return (
      <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
        {error}
      </p>
    );
  }
  if (!settings) {
    return <p className="text-sm text-zinc-500">Loading settings…</p>;
  }

  const update = (patch: Partial<AdminSettings>) =>
    setSettings((prev) => (prev ? { ...prev, ...patch } : prev));

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      {/* Shuffler + announcement */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-400/90">Site behavior</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-transparent px-2 py-2 text-sm text-zinc-300 transition-colors has-[:checked]:border-emerald-500/30 has-[:checked]:bg-emerald-500/[0.08]">
            <input
              type="checkbox"
              checked={settings.shuffler.enabled}
              onChange={(e) =>
                update({
                  shuffler: { ...settings.shuffler, enabled: e.target.checked },
                })
              }
              className="mt-1 accent-emerald-500"
            />
            <span>
              URL shuffler
              <span className="block text-xs text-zinc-500">
                Randomized address bar (1,000 changes/min at 60 ms)
              </span>
            </span>
          </label>
          <label className="block text-sm text-zinc-300">
            Shuffler interval (ms)
            <input
              type="number"
              min={40}
              max={60000}
              value={settings.shuffler.intervalMs}
              onChange={(e) =>
                update({
                  shuffler: {
                    ...settings.shuffler,
                    intervalMs: Number(e.target.value) || 60,
                  },
                })
              }
              className="mt-1.5 min-h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 font-mono text-white outline-none transition-colors focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </label>
          <label className="block text-sm text-zinc-300 sm:col-span-2">
            Announcement bar (empty = off)
            <input
              type="text"
              maxLength={200}
              value={settings.announcement}
              onChange={(e) => update({ announcement: e.target.value })}
              placeholder="e.g. New write-up published — read the archive"
              className="mt-1.5 min-h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-white outline-none transition-colors focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
            />
          </label>
        </div>
      </section>

      {/* Home sections */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-400/90">Home sections</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Hide sections from the landing page without touching code.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {HOME_SECTIONS.map((id) => (
            <label
              key={id}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-zinc-300 transition-colors has-[:checked]:border-emerald-500/40 has-[:checked]:bg-emerald-500/10 has-[:checked]:text-white"
            >
              <input
                type="checkbox"
                checked={settings.sections[id]}
                onChange={(e) =>
                  update({
                    sections: { ...settings.sections, [id]: e.target.checked },
                  })
                }
                className="accent-emerald-500"
              />
              {SECTION_LABELS[id] ?? id}
            </label>
          ))}
        </div>
      </section>

      {/* Routes */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-400/90">Pages</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Turning a page off hides its navigation links and redirects visitors
          to the home page.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {MANAGED_ROUTES.map((id) => (
            <label
              key={id}
              className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-zinc-300 transition-colors has-[:checked]:border-emerald-500/40 has-[:checked]:bg-emerald-500/10 has-[:checked]:text-white"
            >
              <input
                type="checkbox"
                checked={settings.routes[id]}
                onChange={(e) =>
                  update({
                    routes: { ...settings.routes, [id]: e.target.checked },
                  })
                }
                className="accent-emerald-500"
              />
              {ROUTE_LABELS[id] ?? id}
            </label>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-400/90">Tools</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Hide tools or override their display names on /tools.
        </p>
        <div className="mt-4 space-y-2">
          {MANAGED_TOOLS.map((id) => (
            <div
              key={id}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-black/30 px-3 py-2"
            >
              <label className="flex min-h-11 w-32 cursor-pointer items-center gap-2 text-sm text-zinc-300">
                <input
                  type="checkbox"
                  checked={settings.tools[id].enabled}
                  onChange={(e) =>
                    update({
                      tools: {
                        ...settings.tools,
                        [id]: {
                          ...settings.tools[id],
                          enabled: e.target.checked,
                        },
                      },
                    })
                  }
                  className="accent-emerald-500"
                />
                {titleCase(id)}
              </label>
              <input
                type="text"
                maxLength={40}
                value={settings.tools[id].name}
                onChange={(e) =>
                  update({
                    tools: {
                      ...settings.tools,
                      [id]: { ...settings.tools[id], name: e.target.value },
                    },
                  })
                }
                placeholder="Display name (optional)"
                className="min-h-11 flex-1 min-w-40 rounded-md border border-white/10 bg-black/50 px-3 py-2.5 text-sm text-white outline-none transition-colors focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
              />
            </div>
          ))}
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950/90 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.4)] backdrop-blur sm:gap-4">
        <button
          type="button"
          onClick={() => void save()}
          disabled={state === "saving"}
          className="min-h-11 rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60"
        >
          {state === "saving" ? "Saving…" : "Save settings"}
        </button>
        <button
          type="button"
          onClick={() => setSettings(structuredClone(defaultSettings))}
          className="min-h-11 rounded-lg border border-white/10 px-4 text-sm text-zinc-400 transition hover:bg-white/5"
        >
          Reset to defaults
        </button>
        {state === "saved" && (
          <span className="text-sm text-emerald-400">Saved ✓</span>
        )}
        {state === "error" && (
          <span className="text-sm text-red-400">Failed — see message above</span>
        )}
      </div>
    </div>
  );
}
