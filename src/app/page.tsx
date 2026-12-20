import type { Metadata } from "next";
import { JackLanding } from "@/components/jack/JackLanding";

/*
 * The homepage is Van Sokunvisal's (Kalipto) landing page. `title.absolute`
 * bypasses the root template ("%s | Van Sokunvisal") so the tab reads exactly
 * the same identity line as /bio; every other metadata field (canonical "/",
 * OG, robots) is inherited from the root generateMetadata.
 */
export const metadata: Metadata = {
  title: { absolute: "Van Sokunvisal | Cybersecurity, UX/UI Design, AI & Automation" },
  description:
    "Van Sokunvisal (Kalipto) — cybersecurity researcher in Cambodia working across web & API security, UX/UI design, applied AI, and workflow automation.",
};

export default function HomePage() {
  return <JackLanding />;
}
