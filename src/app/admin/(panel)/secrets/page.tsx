import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export const metadata: Metadata = { title: "Secrets" };

/**
 * Secret inventory: names + set/missing status only. Values are never
 * rendered — deliberately, on both server and client — because a dashboard
 * that displays secrets becomes the single best target for an attacker.
 */
const SECRET_KEYS: { key: string; note: string }[] = [
  { key: "ADMIN_PASSWORD", note: "Dashboard login password" },
  { key: "SESSION_SECRET", note: "Signs admin session cookies" },
  { key: "UPSTASH_REDIS_REST_URL", note: "Visitor logs + settings storage" },
  { key: "UPSTASH_REDIS_REST_TOKEN", note: "Visitor logs + settings storage" },
  { key: "TELEGRAM_BOT_TOKEN", note: "Contact form → Telegram" },
  { key: "TELEGRAM_CHAT_ID", note: "Contact form → Telegram" },
  { key: "RESEND_API_KEY", note: "Contact form → email (Resend)" },
  { key: "CONTACT_FROM_EMAIL", note: "Contact form sender address" },
  { key: "CONTACT_TO_EMAIL", note: "Contact form recipient address" },
  { key: "GITHUB_TOKEN", note: "Raises GitHub API rate limit" },
];

const PUBLIC_KEYS: { key: string; note: string }[] = [
  { key: "NEXT_PUBLIC_SITE_URL", note: "Canonical origin (public by design)" },
  { key: "VERCEL_REGION", note: "Deployment region" },
  { key: "VERCEL_ENV", note: "production / preview / development" },
  { key: "NODE_ENV", note: "Runtime mode" },
];

function isSet(key: string): boolean {
  const value = process.env[key];
  return typeof value === "string" && value.length > 0;
}

export default function AdminSecretsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Credentials"
        title="Secrets"
        description="Which credentials this deployment has — status only, never values."
      />

      <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm leading-relaxed text-amber-200">
        Values are intentionally not shown anywhere in the dashboard (and never
        leave the server). To view or rotate a secret, use the Vercel project
        settings or your local <code className="font-mono">.env.local</code>.
      </div>

      <section className="overflow-x-auto rounded-2xl border border-white/10">
        <table className="w-full text-left text-sm">
          <thead className="bg-white/[0.04] font-mono text-[11px] uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3">Secret</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Used for</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {SECRET_KEYS.map(({ key, note }) => {
              const set = isSet(key);
              return (
                <tr key={key} className="bg-zinc-950/60">
                  <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                    {key}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        set
                          ? "rounded-full bg-emerald-500/15 px-2.5 py-1 font-mono text-[11px] text-emerald-400"
                          : "rounded-full bg-zinc-700/40 px-2.5 py-1 font-mono text-[11px] text-zinc-400"
                      }
                    >
                      {set ? "set" : "missing"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500">{note}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="overflow-x-auto rounded-2xl border border-white/10">
        <h2 className="border-b border-white/10 bg-white/[0.04] px-4 py-3 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
          Non-secret configuration
        </h2>
        <table className="w-full text-left text-sm">
          <tbody className="divide-y divide-white/5">
            {PUBLIC_KEYS.map(({ key, note }) => (
              <tr key={key} className="bg-zinc-950/60">
                <td className="px-4 py-3 font-mono text-xs text-zinc-200">
                  {key}
                </td>
                <td className="px-4 py-3 font-mono text-xs text-emerald-400/90">
                  {process.env[key] || "—"}
                </td>
                <td className="px-4 py-3 text-zinc-500">{note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
