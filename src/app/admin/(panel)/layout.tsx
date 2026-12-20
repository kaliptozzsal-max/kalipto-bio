import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminNav } from "@/components/admin/AdminNav";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

/**
 * Guarded shell for every admin page. Middleware already redirects
 * unauthenticated requests; this repeats the check server-side so the
 * dashboard content can never render even if the matcher is changed.
 */
export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE)?.value;
  if (!(await verifySessionToken(token))) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Soft emerald aurora so the panel feels like part of the site
          instead of a flat utility page. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-72 bg-[radial-gradient(ellipse_65%_100%_at_50%_0%,rgba(16,185,129,0.12),transparent_70%)]"
      />
      {/* z-[60] + opaque background: the public site navbar is fixed at
          z-50 and would otherwise float over (and intercept clicks on) the
          admin header. */}
      <header className="sticky top-0 z-[60] border-b border-white/10 bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-col gap-2.5 px-3 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-baseline gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-emerald-400">
                Kalipto
              </span>
              <span className="truncate text-sm font-semibold text-white">
                Control Panel
              </span>
            </div>
            <span className="hidden shrink-0 font-mono text-[11px] text-zinc-600 sm:block">
              session · 24h
            </span>
          </div>
          <AdminNav />
        </div>
      </header>
      <main className="admin-main relative mx-auto max-w-6xl px-3 pb-20 pt-6 sm:px-6 sm:pt-8">
        {children}
      </main>
    </div>
  );
}
