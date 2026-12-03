"use client";

import { m } from "framer-motion";
import type { CSSProperties } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { techStack } from "@/data/techStack";
import { stackCopy } from "@/data/translations";
import { gentleSpring } from "@/lib/motion";

export function TechStack() {
  const { locale } = useLocale();
  const copy = stackCopy[locale];

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="relative scroll-mt-24 py-16 sm:py-24 lg:scroll-mt-28 lg:py-36"
    >
      <Container size="wide">
        <SectionHeading
          eyebrow={copy.eyebrow}
          id="stack-title"
          title={
            <>
              {copy.titleBefore}{" "}
              <span className="text-gradient">{copy.titleAccent}</span>
            </>
          }
          subtitle={copy.subtitle}
        />

        <RevealGroup
          as="ul"
          stagger={0.04}
          className="mt-10 grid grid-cols-3 gap-2.5 sm:mt-14 sm:grid-cols-4 sm:gap-4 lg:mt-16 lg:grid-cols-6"
        >
          {techStack.map((tech) => (
            <RevealItem key={tech.name} as="li" variant="scaleIn">
              <m.div
                whileHover={{ y: -6, scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                transition={gentleSpring}
                style={{ "--brand": tech.color } as CSSProperties}
                className="group relative flex aspect-square flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border border-hairline bg-void-900/75 shadow-[inset_0_1px_0_rgba(245,235,215,0.06)] backdrop-blur-lg transition-[border-color,background-color] duration-300 ease-out hover:border-electric-300/40 hover:bg-void-850/90"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 -bottom-12 h-24 bg-[var(--brand)] opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-25"
                />
                <tech.Icon
                  aria-hidden="true"
                  className="size-7 text-ink-muted transition-[color,transform] duration-300 ease-out group-hover:scale-110 group-hover:text-[var(--brand)] sm:size-8"
                />
                <span className="px-1 text-center text-xs leading-tight font-medium text-ink-faint transition-colors duration-300 group-hover:text-ink sm:px-1.5">
                  {tech.name}
                </span>
              </m.div>
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </section>
  );
}
