import type { Metadata } from "next";
import { ContentForm } from "@/components/admin/ContentForm";

export const metadata: Metadata = { title: "Content" };

export default function AdminContentPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-white">Content</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Edit the site&apos;s identity text live — no git commit, no deploy.
        </p>
      </div>
      <ContentForm />
    </div>
  );
}
