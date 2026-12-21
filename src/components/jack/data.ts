/**
 * Jack landing page content.
 *
 * ★IMAGE SWAP POINT: every image below is a locally hosted stand-in
 * (public/jack/*). The spec's original URLs are dead — the two CloudFront
 * distributions no longer exist in DNS, images.higgs.ai answers 403 for every
 * request, and the old figma.site asset path now serves HTML. Replace the
 * paths here with live URLs (or drop files into public/jack/) to swap.
 * The portrait + four About corner objects ARE the originals, recovered from
 * the live figma.site deployment and self-hosted.
 */

/** Marquee row 1 — the spec's first 11 images, tripled at render. */
export const marqueeRow1: string[] = Array.from(
  { length: 11 },
  (_, i) => `/jack/m${String(i + 1).padStart(2, "0")}.jpg`,
);

/** Marquee row 2 — the spec's remaining 10, tripled at render. */
export const marqueeRow2: string[] = Array.from(
  { length: 10 },
  (_, i) => `/jack/m${String(i + 12).padStart(2, "0")}.jpg`,
);

export const aboutCorners = {
  moon: "/jack/moon.png",
  p59: "/jack/p59.png",
  lego: "/jack/lego.png",
  group134: "/jack/group134.png",
} as const;

/** Hero portrait — original asset (Rectangle_40443) from the Figma deployment. */
export const portrait = "/jack/portrait.png";

export const aboutCopy =
  "My name is Van Sokunvisal, known online as Kalipto — a cybersecurity researcher based in Cambodia. I test how web applications and APIs fail, harden what I find, and build the AI and automation that keep those defenses running. My focus is practical security engineering: attack-surface reduction, secure configuration, and tools that make complex security work repeatable.";

export const services = [
  {
    number: "01",
    name: "3D Modeling",
    description:
      "Bringing ideas to life by creating detailed and accurate 3D models with a strong focus on form, proportion, and functionality.",
  },
  {
    number: "02",
    name: "Rendering",
    description:
      "Creating high-quality, visually compelling renders that highlight every detail, texture, and material with precision and realism.",
  },
  {
    number: "03",
    name: "Motion Design",
    description:
      "Transforming static concepts into dynamic visuals through fluid animation, timing, and expressive movement.",
  },
  {
    number: "04",
    name: "Branding",
    description:
      "Crafting cohesive visual identities — from logos to full brand systems — that communicate a clear and memorable presence.",
  },
  {
    number: "05",
    name: "Web Design",
    description:
      "Designing modern, responsive websites with clean layouts, strong typography, and smooth interactions.",
  },
] as const;

export const projects = [
  {
    number: "01",
    name: "Nextlevel Studio",
    category: "Client",
    images: ["/jack/n1.jpg", "/jack/n2.jpg", "/jack/n3.jpg"],
  },
  {
    number: "02",
    name: "Aura Brand Identity",
    category: "Personal",
    images: ["/jack/a1.jpg", "/jack/a2.jpg", "/jack/a3.jpg"],
  },
  {
    number: "03",
    name: "Solaris Digital",
    category: "Client",
    images: ["/jack/s1.jpg", "/jack/s2.jpg", "/jack/s3.jpg"],
  },
] as const;
