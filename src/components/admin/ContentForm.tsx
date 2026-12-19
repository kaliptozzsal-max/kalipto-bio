"use client";

import { useEffect, useState } from "react";
import {
  type AdminContent,
  defaultContent,
} from "@/lib/admin-settings-schema";

type SaveState = "idle" | "saving" | "saved" | "error";

/**
 * Content override editor: tagline, description, roles, and location.
 * Empty fields fall back to the values compiled into src/data/site.ts, so
 * the dashboard only overrides what you actually fill in.
 */
export function ContentForm() {
  const [content, setContent] = useState<AdminContent | null>(null);
  const [rolesText, setRolesText] = useState("");
  const [state, setState] = useState<SaveState>("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/admin/content", { cache: "no-store" });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          content?: AdminContent;
          message?: string;
        };
        if (cancelled) return;
        if (res.ok && data.ok && data.content) {
          setContent(data.content);
          setRolesText(data.content.roles.join("\n"));
        } else {
          setError(data.message ?? "Failed to load content.");
        }
      } catch {
        if (!cancelled) setError("Network error.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function save() {
    if (!content) return;
    const roles = rolesText
      .split("\n")
      .map((r) => r.trim())
      .filter(Boolean)
      .slice(0, 8);
    const payload: AdminContent = { ...content, roles };
    setState("saving");
    setError(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: payload }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        content?: AdminContent;
        message?: string;
      };
      if (!res.ok || !data.ok) {
        setState("error");
        setError(data.message ?? `Save failed (${res.status}).`);
        return;
      }
      if (data.content) {
        setContent(data.content);
        setRolesText(data.content.roles.join("\n"));
      }
      setState("saved");
      window.setTimeout(() => setState("idle"), 2500);
    } catch {
      setState("error");
      setError("Network error.");
    }
  }

  if (error && !content) {
    return (
      <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
        {error}
      </p>
    );
  }
  if (!content) {
    return <p className="text-sm text-zinc-500">Loading content…</p>;
  }

  const field =
    "mt-1.5 min-h-11 w-full rounded-lg border border-white/10 bg-black/40 px-3.5 py-2.5 text-white outline-none transition-colors focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

  return (
    <div className="space-y-6">
      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.25em] text-emerald-400/90">Site identity</h2>
        <p className="mt-1 text-xs text-zinc-500">
          Leave a field empty to keep the value compiled into the code.
          Changes appear on the next page load — no redeploy needed.
        </p>
        <div className="mt-4 grid gap-5">
          <label className="block rounded-lg text-sm text-zinc-300">
            Tagline (hero + metadata)
            <input
              type="text"
              maxLength={120}
              value={content.tagline}
              onChange={(e) =>
                setContent({ ...content, tagline: e.target.value })
              }
              placeholder="Cybersecurity, UX/UI Design, AI & Automation"
              className={field}
            />
          </label>
          <label className="block rounded-lg text-sm text-zinc-300">
            Meta description (search engines)
            <textarea
              maxLength={300}
              rows={2}
              value={content.description}
              onChange={(e) =>
                setContent({ ...content, description: e.target.value })
              }
              placeholder="Personal bio and archive of…"
              className={field}
            />
          </label>
          <label className="block rounded-lg text-sm text-zinc-300">
            Roles — one per line (hero ticker)
            <textarea
              rows={4}
              value={rolesText}
              onChange={(e) => setRolesText(e.target.value)}
              placeholder={"Cybersecurity Researcher\nUX / UI Designer"}
              className={`${field} font-mono text-sm`}
            />
          </label>
          <label className="block rounded-lg text-sm text-zinc-300">
            Location
            <input
              type="text"
              maxLength={60}
              value={content.location}
              onChange={(e) =>
                setContent({ ...content, location: e.target.value })
              }
              placeholder="Cambodia"
              className={field}
            />
          </label>
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-zinc-950/90 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.4)] backdrop-blur sm:gap-4">
        <button
          type="button"
          onClick={() => void save()}
          disabled={state === "saving"}
          className="min-h-11 rounded-lg bg-emerald-500 px-5 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-60"
        >
          {state === "saving" ? "Saving…" : "Save content"}
        </button>
        <button
          type="button"
          onClick={() => {
            setContent(structuredClone(defaultContent));
            setRolesText("");
          }}
          className="min-h-11 rounded-lg border border-white/10 px-4 text-sm text-zinc-400 transition hover:bg-white/5"
        >
          Clear overrides
        </button>
        {state === "saved" && (
          <span className="text-sm text-emerald-400">Saved ✓</span>
        )}
      </div>
    </div>
  );
}
