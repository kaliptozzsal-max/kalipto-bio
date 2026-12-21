"use client";

import { useEffect } from "react";

/*
 * Production anti-inspect guard for public routes (standard level):
 *
 *  - right-click / long-press context menu (except inside form fields, where
 *    the paste menu is genuine UX)
 *  - F12, Ctrl/Cmd+U (view-source), Ctrl/Cmd+Shift+I/J/C/K (DevTools),
 *    and the Safari Option+Cmd+I/C variants
 *
 * Scope rules:
 *  - Production builds only — local dev and the e2e suites stay unrestricted.
 *  - /admin is exempt, checked per event so client-side navigation into and
 *    out of the dashboard is respected without re-mounting anything.
 *
 * Honesty note: this is cosmetic deterrence against casual viewing-source,
 * never a security boundary — DevTools can be reopened from the browser menu
 * or a fresh profile. The real protections live in src/proxy.ts and the API
 * route handlers; this only raises the floor for the average visitor.
 *
 * Renders nothing.
 */
export function InspectGuard() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    const onAdmin = () => {
      const p = window.location.pathname;
      return p === "/admin" || p.startsWith("/admin/");
    };

    const isEditable = (target: EventTarget | null) => {
      const el = target as HTMLElement | null;
      if (!el || typeof el.tagName !== "string") return false;
      const tag = el.tagName.toLowerCase();
      return (
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        el.isContentEditable
      );
    };

    const onContextMenu = (event: MouseEvent) => {
      if (onAdmin() || isEditable(event.target)) return;
      event.preventDefault();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (onAdmin()) return;
      const key = event.key.toLowerCase();
      const mod = event.ctrlKey || event.metaKey;

      // F12 — the one-key DevTools shortcut.
      if (event.key === "F12") {
        event.preventDefault();
        return;
      }
      // Ctrl/Cmd+U — view-source.
      if (mod && !event.shiftKey && !event.altKey && key === "u") {
        event.preventDefault();
        return;
      }
      // Ctrl/Cmd+Shift+I/J/C/K — DevTools panels / element picker (Firefox
      // uses K where Chrome uses J).
      if (mod && event.shiftKey && (key === "i" || key === "j" || key === "c" || key === "k")) {
        event.preventDefault();
        return;
      }
      // Option+Cmd+I/C — Safari's inspector shortcuts.
      if (mod && event.altKey && (key === "i" || key === "c")) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}
