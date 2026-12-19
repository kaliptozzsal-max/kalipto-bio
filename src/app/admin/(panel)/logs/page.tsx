import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { LogsViewer } from "@/components/admin/LogsViewer";
import { readLogs } from "@/lib/site-log";

export const metadata: Metadata = { title: "Logs" };

const PAGE_SIZE = 50;

/**
 * Server-rendered log page: reads Redis directly (session guaranteed by the
 * panel layout + middleware) and passes the page of entries to the client
 * table. Pagination is URL-driven (?offset=N) so refresh/share work.
 */
export default async function AdminLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ offset?: string }>;
}) {
  const { offset: offsetRaw } = await searchParams;
  const parsed = Number.parseInt(offsetRaw ?? "0", 10);
  const offset = Number.isFinite(parsed)
    ? Math.max(0, Math.min(5_000 - 1, parsed))
    : 0;

  const { entries, total } = await readLogs(offset, PAGE_SIZE);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Telemetry"
        title="Visitor logs"
        description="IP, coarse location, request, device, and referrer — newest first, up to 5,000 entries retained in Redis."
      />
      <LogsViewer entries={entries} total={total} offset={offset} />
    </div>
  );
}
