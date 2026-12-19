"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/logs", label: "Logs" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/secrets", label: "Secrets" },
] as const;

/**
 * Section navigation + logout for the admin shell. The tab strip scrolls
 * horizontally on narrow screens (never wraps, never pushes the logout
 * button off-screen); logout stays pinned to the right.
 */
export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  }

  return (
    <nav className="flex items-center gap-2" aria-label="Admin sections">
      <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {ITEMS.map((item) => {
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={
                active
                  ? "min-h-11 shrink-0 rounded-full bg-emerald-500/15 px-4 text-sm font-medium text-emerald-300 ring-1 ring-emerald-500/30 transition-colors"
                  : "min-h-11 shrink-0 rounded-full px-4 text-sm text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
              }
            >
              <span className="flex h-full items-center">{item.label}</span>
            </Link>
          );
        })}
      </div>
      <button
        type="button"
        onClick={logout}
        className="min-h-11 shrink-0 rounded-full border border-red-500/40 px-4 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/10"
      >
        Log out
      </button>
    </nav>
  );
}
