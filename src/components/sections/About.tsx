"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { siteConfig } from "@/data/site";
import { aboutCopy, heroCopy } from "@/data/translations";

export function About() {
  const { locale } = useLocale();
  const copy = aboutCopy[locale];
  const displayName = heroCopy[locale].name;

  return (
    <section
      id="about"
      aria-labelledby="about-title"
      className="relative scroll-mt-24 py-16 sm:py-24 lg:scroll-mt-28 lg:py-36"
    >
      <Container>
        <SectionHeading
          eyebrow={copy.eyebrow}
          id="about-title"
          title={
            <>
              {copy.titleBefore}{" "}
              <span className="text-gradient">{copy.titleAccent}</span>
            </>
          }
          subtitle={copy.subtitle}
        />

        <div className="mt-10 grid gap-4 sm:mt-14 sm:gap-6 lg:mt-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <Reveal variant="blurReveal">
            <GlassCard
              interactive={false}
              className="h-full p-8 sm:p-10"
              accent="from-electric-400/10 via-electric-400/4 to-transparent"
            >
              <div className="space-y-6 text-[0.9375rem] leading-relaxed text-ink-muted sm:text-[1.0625rem] sm:leading-[1.8]">
                <p>
                  {copy.p1Before}{" "}
                  <strong className="font-semibold text-ink">
                    {displayName}
                  </strong>{" "}
                  {copy.p1Mid}{" "}
                  <span className="font-medium text-electric-200">
                    {siteConfig.alias}
                  </span>
                  {copy.p1After}
                </p>
                <p>{copy.p2}</p>
              </div>
            </GlassCard>
          </Reveal>

          <RevealGroup
            as="ul"
            stagger={0.06}
            className="grid gap-4 sm:grid-cols-2"
          >
            {copy.values.map((value) => (
              <RevealItem
                key={value.title}
                as="li"
                variant="slideUp"
                className="h-full"
              >
                <GlassCard className="flex h-full flex-col p-5">
                  <h3 className="text-[0.9375rem] font-semibold tracking-tight text-ink">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-ink-muted">
                    {value.body}
                  </p>
                </GlassCard>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </Container>
    </section>
  );
}
