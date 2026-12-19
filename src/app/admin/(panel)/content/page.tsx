import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ContentForm } from "@/components/admin/ContentForm";

export const metadata: Metadata = { title: "Content" };

export default function AdminContentPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Identity"
        title="Content"
        description="Edit the site's identity text live — no git commit, no deploy."
      />
      <ContentForm />
    </div>
  );
}
