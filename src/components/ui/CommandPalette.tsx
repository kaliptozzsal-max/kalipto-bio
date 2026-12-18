"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { TerminalIcon } from "@/components/ui/Icon";
import { contactChannels } from "@/data/site";
// Type-only import: `lib/navigation` transitively imports `node:fs`, which
// must never reach the browser graph. The links themselves arrive as a
// server-derived prop (see app/layout.tsx → Navbar → here).
import type { NavLink } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type Kind = "section" | "page" | "tool" | "link";

type Item = {
  id: string;
  label: string;
  group: string;
  hint: string;
  href: string;
  kind: Kind;
  keywords?: string;
};

const GROUP_ORDER = ["Sections", "Pages", "Developer tools", "External"];

const PAGE_ITEMS: Item[] = [
  {
    id: "page:/tools",
    label: "Developer Tools",
    group: "Pages",
    hint: "PAGE",
    href: "/tools",
    kind: "page",
    keywords: "utilities helpers",
  },
  {
    id: "page:/arcade",
    label: "Arcade",
    group: "Pages",
    hint: "PAGE",
    href: "/arcade",
    kind: "page",
    keywords: "games play",
  },
  {
    id: "page:/challenge",
    label: "Security Challenge",
    group: "Pages",
    hint: "PAGE",
    href: "/challenge",
    kind: "page",
    keywords: "ctf flag pentest",
  },
  {
    id: "page:/open-source",
    label: "Open Source",
    group: "Pages",
    hint: "PAGE",
    href: "/open-source",
    kind: "page",
    keywords: "repos github projects",
  },
];

const TOOL_ITEMS: Item[] = (
  [
    ["base64", "Base64 Encoder"],
    ["camera", "Camera Capture"],
    ["hash", "Hash Generator"],
    ["json", "JSON Formatter"],
    ["jwt", "JWT Decoder"],
    ["markdown", "Markdown Preview"],
    ["regex", "Regex Tester"],
    ["timestamp", "Timestamp Converter"],
    ["url", "URL Parser"],
    ["uuid", "UUID Generator"],
  ] as const
).map(([slug, label]) => ({
  id: `tool:${slug}`,
  label,
  group: "Developer tools",
  hint: "TOOL",
  href: `/tools/${slug}`,
  kind: "tool" as const,
}));

function buildItems(links: readonly NavLink[]): Item[] {
  const navItems: Item[] = links.map((link) => ({
    id: `nav:${link.href}`,
    label: link.label,
    group: "Sections",
    hint: link.kind === "anchor" ? "SECTION" : "PAGE",
    href: link.href,
    kind: link.kind === "anchor" ? "section" : "page",
  }));

  const linkItems: Item[] = contactChannels.map((channel) => ({
    id: `link:${channel.href}`,
    label: channel.label,
    group: "External",
    hint: "LINK",
    href: channel.href,
    kind: "link",
  }));

  return [...navItems, ...PAGE_ITEMS, ...TOOL_ITEMS, ...linkItems];
}

function Highlight({ label, query }: { label: string; query: string }) {
  if (!query) return <>{label}</>;
  const index = label.toLowerCase().indexOf(query);
  if (index === -1) return <>{label}</>;
  return (
    <>
      {label.slice(0, index)}
      <span className="rounded-[3px] bg-electric-500/25 text-electric-200">
        {label.slice(index, index + query.length)}
      </span>
      {label.slice(index + query.length)}
    </>
  );
}

/**
 * Global ⌘K / Ctrl+K palette: jump to sections, pages, tools and links.
 * Rendered through a portal so the fixed overlay is never clipped by the
 * transformed header.
 */
export function CommandPalette({
  links,
  triggerClassName,
}: {
  links: readonly NavLink[];
  triggerClassName?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  // Cursor is keyed by the query it was written for: a stale cursor from a
  // previous query reads as index 0 without needing a reset effect.
  const [cursor, setCursor] = useState({ q: "", i: 0 });
  const active = cursor.q === query ? cursor.i : 0;
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo(() => buildItems(links), [links]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      `${item.label} ${item.group} ${item.keywords ?? ""} ${item.href}`
        .toLowerCase()
        .includes(q),
    );
  }, [items, query]);

  const grouped = useMemo(() => {
    const withIndex = filtered.map((item, index) => ({ item, index }));
    return GROUP_ORDER.map((group) => ({
      group,
      rows: withIndex.filter((row) => row.item.group === group),
    })).filter((section) => section.rows.length > 0);
  }, [filtered]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  const run = useCallback(
    (item: Item) => {
      close();
      if (item.kind === "link") {
        window.open(item.href, "_blank", "noopener,noreferrer");
        return;
      }
      if (item.kind === "section") {
        const onHome = window.location.pathname === "/";
        if (onHome && item.href.startsWith("#")) {
          window.location.hash = item.href.slice(1);
          return;
        }
        window.location.href = onHome ? item.href : `/${item.href}`;
        return;
      }
      router.push(item.href);
    },
    [close, router],
  );

  // Global hotkey + body scroll lock while open.
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      } else if (event.key === "Escape" && open) {
        close();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, close]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setCursor({
        q: query,
        i: filtered.length === 0 ? 0 : (active + 1) % filtered.length,
      });
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setCursor({
        q: query,
        i:
          filtered.length === 0
            ? 0
            : (active - 1 + filtered.length) % filtered.length,
      });
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = filtered[active];
      if (item) run(item);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  const trigger = (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label="Open command palette"
      title="Search — Ctrl/⌘ K"
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-full border border-hairline-strong bg-white/[0.045] px-3 font-mono text-[0.6875rem] tracking-[0.08em] text-ink-muted transition-all duration-300 hover:border-electric-300/40 hover:text-ink lg:h-9",
        triggerClassName,
      )}
    >
      <span aria-hidden="true" className="text-ink-faint">
        ⌘
      </span>
      <span>K</span>
      <span
        aria-hidden="true"
        className="hidden h-3 w-px bg-hairline-strong sm:block"
      />
      <span
        aria-hidden="true"
        className="hidden text-ink-faint sm:block"
      >
        search
      </span>
    </button>
  );

  const overlay = open
    ? createPortal(
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="fixed inset-0 z-[90] flex items-start justify-center px-4 pt-[12vh]"
        >
          <button
            type="button"
            aria-label="Close command palette"
            className="absolute inset-0 cursor-default bg-void-950/75 backdrop-blur-[6px]"
            onClick={close}
          />

          <div className="relative flex w-full max-w-[34rem] flex-col overflow-hidden rounded-2xl glass-strong shadow-[0_40px_120px_-40px_rgba(0,0,0,0.95)]">
            <span
              aria-hidden="true"
              className="hud-frame pointer-events-none absolute inset-2.5"
            />

            {/* Search row */}
            <div className="relative flex items-center gap-3 border-b border-hairline px-4">
              <TerminalIcon
                aria-hidden="true"
                className="size-4 shrink-0 text-electric-300"
              />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onInputKeyDown}
                placeholder="Search sections, tools, pages…"
                spellCheck={false}
                autoComplete="off"
                className="h-13 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint"
              />
              <kbd className="shrink-0 rounded border border-hairline bg-white/[0.05] px-1.5 py-0.5 font-mono text-[0.5625rem] tracking-[0.1em] text-ink-muted">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[52vh] overflow-y-auto overscroll-contain p-2">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                  <TerminalIcon
                    aria-hidden="true"
                    className="size-5 text-ink-faint"
                  />
                  <p className="font-mono text-[0.6875rem] tracking-[0.12em] text-ink-faint uppercase">
                    No matches for “{query}”
                  </p>
                </div>
              ) : (
                grouped.map((section) => (
                  <div key={section.group} className="mb-1 last:mb-0">
                    <p className="px-3 pt-2.5 pb-1 font-mono text-[0.5625rem] tracking-[0.18em] text-ink-faint uppercase">
                      {section.group}
                    </p>
                    <ul role="listbox">
                      {section.rows.map(({ item, index }) => {
                        const isActive = index === active;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() =>
                                setCursor({ q: query, i: index })
                              }
                              onClick={() => run(item)}
                              className={cn(
                                "relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors duration-150",
                                isActive
                                  ? "bg-electric-500/14 text-ink"
                                  : "text-ink-muted hover:bg-white/[0.04]",
                              )}
                            >
                              {isActive ? (
                                <span
                                  aria-hidden="true"
                                  className="absolute top-1/2 left-0 h-5 w-0.5 -translate-y-1/2 rounded-full bg-electric-300"
                                />
                              ) : null}
                              <span className="w-[4.5rem] shrink-0 font-mono text-[0.5625rem] tracking-[0.12em] text-ink-faint uppercase">
                                {item.hint}
                              </span>
                              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                                <Highlight
                                  label={item.label}
                                  query={query.trim().toLowerCase()}
                                />
                              </span>
                              {isActive ? (
                                <span
                                  aria-hidden="true"
                                  className="font-mono text-[0.625rem] text-electric-300"
                                >
                                  ↵
                                </span>
                              ) : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>

            {/* Hint bar */}
            <div className="flex items-center justify-between border-t border-hairline px-4 py-2 font-mono text-[0.5625rem] tracking-[0.14em] text-ink-faint uppercase">
              <span>↑↓ navigate · ↵ open · esc close</span>
              <span className="text-electric-300/80">
                kalipto command
              </span>
            </div>
          </div>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      {trigger}
      {overlay}
    </>
  );
}
