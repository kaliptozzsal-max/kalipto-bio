import type { Metadata } from "next";
import { JackLanding } from "@/components/jack/JackLanding";

/*
 * The homepage is Jack's 3D-creator portfolio. `title.absolute` bypasses the
 * root template ("%s | Van Sokunvisal") so the tab reads exactly
 * "Jack — 3D Creator"; every other metadata field (canonical "/", OG, robots)
 * is inherited from the root generateMetadata.
 */
export const metadata: Metadata = {
  title: { absolute: "Jack — 3D Creator" },
  description:
    "Jack is a 3D creator focusing on what he truly enjoys — 3D modeling, rendering, motion design, branding and web design.",
};

export default function HomePage() {
  return <JackLanding />;
}
