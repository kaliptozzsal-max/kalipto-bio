"use client";

import { FadeIn } from "./FadeIn";
import { Magnet } from "./Magnet";
import { ContactButton } from "./ContactButton";
import { BioButton3D } from "./BioButton3D";
import { portrait } from "./data";

/*
 * Spec hero: h-screen, four-link top navigation (justify-between,
 * #D7E2EA, uppercase, tracking-wider, text-sm → lg → 1.4rem), the
 * .hero-heading display title at 11.5vw → lg 14vw whitespace-nowrap (sized so
     * "Hi, i'm kalipto" spans the full bleed like the original line did),
 * a bottom bar (left paragraph + ContactButton) and the centred Magnet
 * portrait — z-10, top-1/2 on mobile, bottom-0 from sm up.
 */

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Price", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Contact", href: "#contact" },
] as const;

export function HeroSection() {
  return (
    <section className="relative h-screen w-full overflow-hidden">
      {/* Top navigation — fades in first (delay 0, y −20). */}
      <FadeIn
        delay={0}
        y={-20}
        className="absolute inset-x-0 top-0 z-20 px-5 pt-6 sm:px-8 sm:pt-8 lg:px-10"
      >
        <nav aria-label="Main">
          <ul className="flex items-center justify-between">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="text-sm uppercase tracking-wider text-[#D7E2EA] transition-opacity duration-300 hover:opacity-70 lg:text-lg xl:text-[1.4rem]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </FadeIn>

      {/* Display title (delay 0.15, y 40). */}
      <FadeIn
        delay={0.15}
        y={40}
        className="absolute inset-x-0 top-1/2 z-0 -translate-y-1/2 px-2"
      >
        <h1 className="hero-heading whitespace-nowrap text-center text-[11.5vw] font-black uppercase leading-none tracking-tight lg:text-[14vw]">
          Hi, i&apos;m kalipto
        </h1>
      </FadeIn>

      {/* Bottom bar: paragraph (delay 0.35, y 20) + ContactMe (delay 0.5, y 20). */}
      <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-6 px-5 pb-6 sm:px-8 sm:pb-8 lg:px-10 lg:pb-10">
        <FadeIn delay={0.35} y={20}>
          <p
            className="max-w-[160px] leading-snug text-white/80 sm:max-w-[220px] lg:max-w-[260px]"
            style={{ fontSize: "clamp(0.75rem, 1vw + 0.5rem, 1rem)" }}
          >
            Cybersecurity researcher and UX/UI designer building secure
            products, applied AI — and the automation that carries them.
          </p>
          {/* 3D CTA → /bio, stacked under the intro copy. */}
          <div className="mt-4 sm:mt-5">
            <BioButton3D />
          </div>
        </FadeIn>
        <FadeIn delay={0.5} y={20}>
          <ContactButton id="contact" />
        </FadeIn>
      </div>

      {/* Magnet portrait (delay 0.6, y 30) — the last element to arrive.
          The wrapper carries the responsive width explicitly: an absolutely
          positioned shrink-wrap box would otherwise be capped by the space
          left of left-1/2 (0-width on a phone). */}
      <FadeIn
        delay={0.6}
        y={30}
        className="absolute left-1/2 top-1/2 z-10 w-[280px] -translate-x-1/2 -translate-y-1/2 sm:bottom-0 sm:top-auto sm:w-[360px] sm:translate-y-0 lg:w-[520px]"
      >
        <Magnet padding={150} strength={3}>
          {/* eslint-disable-next-line @next/next/no-img-element -- spec asset, no Next Image pipeline for remote-free static PNG */}
          <img
            src={portrait}
            alt="Van Sokunvisal (Kalipto)"
            width={1450}
            height={1570}
            className="h-auto w-[280px] select-none sm:w-[360px] lg:w-[520px]"
            draggable={false}
          />
        </Magnet>
      </FadeIn>
    </section>
  );
}
