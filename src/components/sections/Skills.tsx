"use client";

import { AnimatePresence, m } from "framer-motion";
import { useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { skillIcons } from "@/components/ui/skill-icons";
import { skillCategories } from "@/data/skills";
import { skillsCopy } from "@/data/translations";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function Skills() {
  const { locale } = useLocale();
  const copy = skillsCopy[locale];
  const [focusedDiscipline, setFocusedDiscipline] = useState<string>("All");
  const activeCategory = skillCategories.find(
    (c) => c.title === focusedDiscipline,
  );

  return (
    <section
      id="skills"
      aria-labelledby="skills-title"
      className="relative scroll-mt-24 py-16 sm:py-24 lg:scroll-mt-28 lg:py-36"
    >
      <Container size="wide">
        <SectionHeading
          eyebrow={copy.eyebrow}
          id="skills-title"
          title={
            <>
              {copy.titleBefore}{" "}
              <span className="text-gradient">{copy.titleAccent}</span>
            </>
          }
          subtitle={copy.subtitle}
        />

        {/* Interactive Discipline Selector */}
        <div
          role="group"
          aria-label="Spotlight a skill discipline"
          className="mt-9 flex flex-wrap justify-center gap-2 sm:mt-11"
        >
          <m.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setFocusedDiscipline("All")}
            aria-pressed={focusedDiscipline === "All"}
            className={cn(
              "inline-flex min-h-9 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium tracking-[0.05em] uppercase transition-all duration-200",
              focusedDiscipline === "All"
                ? "border-electric-300/65 bg-electric-500/22 text-electric-100"
                : "border-hairline bg-void-900/70 text-ink-muted hover:border-hairline-strong hover:text-ink",
            )}
          >
            {copy.allDisciplines}
          </m.button>
          {skillCategories.map((category) => {
            const active = focusedDiscipline === category.title;
            const localizedTitle =
              copy.categoryTitles[category.title] ?? category.title;
            return (
              <m.button
                key={category.title}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() =>
                  setFocusedDiscipline(active ? "All" : category.title)
                }
                aria-pressed={active}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200",
                  active
                    ? "border-electric-300/65 bg-electric-500/22 text-electric-100 shadow-[0_6px_20px_-8px_rgba(209,178,120,0.4)]"
                    : "border-hairline bg-void-900/70 text-ink-muted hover:border-hairline-strong hover:text-ink",
                )}
              >
                {localizedTitle}
              </m.button>
            );
          })}
        </div>

        {/* Animated Discipline Spotlight Panel */}
        <AnimatePresence mode="wait">
          {activeCategory ? (
            <m.div
              key={activeCategory.title}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.26, ease: easeOut }}
              className="mx-auto mt-6 max-w-3xl rounded-2xl border border-electric-300/35 bg-void-900/90 p-5 shadow-xl backdrop-blur-md sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-electric-300 uppercase">
                  {copy.spotlightPrefix}{" "}
                  {copy.categoryTitles[activeCategory.title] ??
                    activeCategory.title}
                </span>
                <button
                  type="button"
                  onClick={() => setFocusedDiscipline("All")}
                  className="font-mono text-[0.625rem] tracking-[0.1em] text-ink-faint uppercase hover:text-electric-200"
                >
                  {copy.showAll}
                </button>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-ink">
                {copy.disciplineNotes[activeCategory.title]}
              </p>
            </m.div>
          ) : null}
        </AnimatePresence>

        <RevealGroup
          as="ul"
          stagger={0.07}
          className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
        >
          {skillCategories.map((category) => {
            const Icon = skillIcons[category.icon];
            const isPrimaryCyber = category.title === "Cybersecurity";
            const isSelected = focusedDiscipline === category.title;
            const isDimmed = focusedDiscipline !== "All" && !isSelected;
            const localizedTitle =
              copy.categoryTitles[category.title] ?? category.title;

            return (
              <RevealItem
                key={category.title}
                as="li"
                variant="slideUp"
                className="h-full"
              >
                <GlassCard
                  className={cn(
                    "flex h-full flex-col p-6 transition-opacity duration-300 sm:p-7",
                    (isPrimaryCyber || isSelected) && "border-electric-300/45",
                    isDimmed && "opacity-45",
                  )}
                  accent={category.accent}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span
                        aria-hidden="true"
                        className="grid size-11 place-items-center rounded-2xl border border-hairline-strong bg-white/[0.04] text-electric-300 transition-all duration-500 group-hover:scale-105 group-hover:border-electric-300/50 group-hover:bg-electric-400/12 group-hover:text-electric-200"
                      >
                        <Icon className="size-5" />
                      </span>
                      <h3 className="text-[1.0625rem] font-semibold tracking-tight text-ink">
                        {localizedTitle}
                      </h3>
                    </div>

                    {isPrimaryCyber ? (
                      <span className="rounded-md border border-electric-300/35 bg-electric-400/12 px-2 py-1 font-mono text-[0.625rem] tracking-[0.08em] text-electric-200 uppercase">
                        {copy.primaryBadge}
                      </span>
                    ) : null}
                  </div>

                  {isPrimaryCyber ? (
                    <p className="mt-5 rounded-xl border border-electric-300/20 bg-void-950/55 px-3.5 py-2.5 font-[family-name:var(--font-serif)] text-[0.8125rem] leading-relaxed text-ink-muted italic">
                      &ldquo;{copy.cyberSadQuote}&rdquo;
                    </p>
                  ) : null}

                  <ul
                    className={cn(
                      "flex flex-1 flex-col gap-3 border-t border-hairline pt-6",
                      isPrimaryCyber ? "mt-5" : "mt-7 pt-7",
                    )}
                  >
                    {category.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-[0.875rem] leading-relaxed text-ink-muted transition-all duration-300 group-hover:text-ink/95 hover:translate-x-1"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.5rem] size-1.5 shrink-0 rotate-45 bg-electric-300/65 transition-all duration-300 group-hover:rotate-90 group-hover:bg-electric-300"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </GlassCard>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </Container>
    </section>
  );
}
