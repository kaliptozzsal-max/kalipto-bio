"use client";

import { useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tag } from "@/components/ui/Tag";
import { methodologyCopy } from "@/data/translations";
import { cn } from "@/lib/utils";

/**
 * Executive engineering & security doctrine with interactive principle detail
 * and clean print/PDF export trigger.
 */
export function Methodology() {
  const { locale } = useLocale();
  const copy = methodologyCopy[locale];
  const [selectedCode, setSelectedCode] = useState<string>("01");

  return (
    <section
      id="methodology"
      aria-labelledby="methodology-title"
      className="relative scroll-mt-24 py-16 sm:py-24 lg:scroll-mt-28 lg:py-36"
    >
      <Container size="wide">
        <SectionHeading
          eyebrow={copy.eyebrow}
          id="methodology-title"
          title={
            <>
              {copy.titleBefore}{" "}
              <span className="text-gradient">{copy.titleAccent}</span>
            </>
          }
          subtitle={copy.subtitle}
        />

        <RevealGroup
          as="ol"
          stagger={0.07}
          className="mt-10 grid gap-4 sm:mt-14 sm:gap-5 md:grid-cols-2 lg:mt-16"
        >
          {copy.principles.map((item) => {
            const active = selectedCode === item.code;
            return (
              <RevealItem
                key={item.code}
                as="li"
                variant="slideUp"
                className="h-full"
              >
                <GlassCard
                  as="article"
                  className={cn(
                    "flex h-full flex-col p-7 transition-colors duration-300 sm:p-8",
                    active && "border-electric-300/45",
                  )}
                  accent="from-electric-400/12 via-electric-400/3 to-transparent"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedCode(item.code)}
                    aria-pressed={active}
                    className="flex items-start justify-between gap-4 text-left focus-visible:outline-none"
                  >
                    <div>
                      <span className="font-mono text-[0.6875rem] tracking-[0.16em] text-electric-300 uppercase">
                        {copy.principleLabel} {item.code}
                      </span>
                      <h3 className="mt-2 font-[family-name:var(--font-serif)] text-xl font-semibold tracking-tight text-ink sm:text-[1.3125rem]">
                        {item.title}
                      </h3>
                    </div>

                    <span
                      aria-hidden="true"
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-xl border font-mono text-xs transition-colors",
                        active
                          ? "border-electric-300/55 bg-electric-500/20 text-electric-100"
                          : "border-hairline bg-void-950/60 text-ink-faint",
                      )}
                    >
                      {item.code}
                    </span>
                  </button>

                  <p className="mt-4 flex-1 text-[0.9375rem] leading-[1.78] text-ink-muted">
                    {item.summary}
                  </p>

                  <ul className="mt-6 flex flex-wrap gap-1.5 border-t border-hairline pt-5">
                    {item.evidence.map((tag) => (
                      <li key={tag}>
                        <Tag tone={active ? "accent" : "neutral"}>{tag}</Tag>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </RevealItem>
            );
          })}
        </RevealGroup>

        {/* Executive Printable Dossier Bar */}
        <Reveal variant="fadeIn">
          <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-2xl border border-hairline-strong bg-void-900/85 p-6 backdrop-blur-md sm:flex-row sm:items-center sm:p-7 print:hidden">
            <div className="max-w-2xl">
              <p className="font-mono text-[0.6875rem] tracking-[0.14em] text-electric-300 uppercase">
                {copy.dossierHeader}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {copy.dossierBody}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
              >
                {copy.printBtn}
              </Button>
              <Button href="#contact" size="sm">
                {copy.talkBtn}
              </Button>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
