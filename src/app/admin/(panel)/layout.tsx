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
      {/* z-[60] + opaque background: the public site navbar is fixed at
          z-50 and would otherwise float over (and intercept clicks on) the
          admin header. */}
      <header className="sticky top-0 z-[60] border-b border-white/10 bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-xs uppercase tracking-[0.3em] text-emerald-400">
                Kalipto
              </span>
              <span className="text-sm font-semibold text-white">
                Control Panel
              </span>
            </div>
            <span className="hidden font-mono text-[11px] text-zinc-600 sm:block">
              session · 24h
            </span>
          </div>
          <AdminNav />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  );
}
