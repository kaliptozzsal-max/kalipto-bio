import type { Metadata } from "next";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata: Metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Settings</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Full control of site behavior — shuffler, sections, pages, tools.
          Takes effect on the next page load.
        </p>
      </div>
      <SettingsForm />
    </div>
  );
}
