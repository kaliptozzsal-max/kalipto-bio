import type { Metadata } from "next";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <AdminPageHeader
        kicker="Site control"
        title="Settings"
        description="Full control of site behavior — shuffler, sections, pages, tools. Takes effect on the next page load."
      />
      <SettingsForm />
    </div>
  );
}
