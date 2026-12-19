"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { ArrowRightIcon, MapPinIcon } from "@/components/ui/Icon";
import { siteConfig } from "@/data/site";
import { heroCopy } from "@/data/translations";
import { CyberProfileCard } from "./CyberProfileCard";
import { HeroRoleTicker } from "./HeroRoleTicker";

/** Executive heritage hero. */
export function Hero({
  roleOverrides,
}: {
  /** Dashboard content overrides for the role ticker (empty = use i18n copy). */
  roleOverrides?: string[];
} = {}) {
  const { locale } = useLocale();
  const copy = heroCopy[locale];

  return (
    <section
      id="top"
      aria-labelledby="hero-title"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden pt-24 pb-10 max-[820px]:landscape:min-h-0 sm:pt-24 sm:pb-12 lg:pt-24 lg:pb-12"
    >
      <Container size="wide">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.18fr)_minmax(19rem,0.72fr)] lg:gap-14 xl:gap-20">
          <RevealGroup
            stagger={0.06}
            className="flex max-w-3xl flex-col items-start text-left"
          >
            <RevealItem variant="fadeIn">
              <p className="inline-flex items-center gap-2.5 rounded-full border border-electric-300/35 bg-void-900/85 px-3.5 py-1.5 font-mono text-[0.625rem] font-medium tracking-[0.14em] text-electric-200 uppercase shadow-[0_8px_24px_-12px_rgba(0,0,0,0.85)] backdrop-blur-md">
                <span className="relative flex size-2 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric-300 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-electric-300" />
                </span>
                {copy.badge}
              </p>
            </RevealItem>

            <RevealItem variant="rise">
              <h1
                id="hero-title"
                className="mt-4 text-[clamp(2.5rem,6.6vw,5rem)] leading-[1.06] font-semibold tracking-[-0.025em] sm:mt-5"
              >
                <span className="text-gradient glitch-hero">{copy.name}</span>
              </h1>
            </RevealItem>

            <RevealItem variant="rise">
              <p className="mt-3 max-w-2xl font-[family-name:var(--font-serif)] text-lg leading-snug text-ink italic sm:text-xl">
                {copy.subtitlePrefix}{" "}
                <span className="font-semibold text-electric-200 not-italic">
                  {siteConfig.alias}
                </span>{" "}
                {copy.subtitleSuffix}
              </p>
            </RevealItem>

            <RevealItem variant="rise" className="w-full">
              <HeroRoleTicker roles={roleOverrides} />
            </RevealItem>

            <RevealItem variant="rise">
              <p className="mt-4 max-w-2xl text-pretty text-[0.9375rem] leading-[1.7] text-ink-muted">
                {copy.bio}
              </p>
            </RevealItem>

            {/* Executive archival dossier bar */}
            <RevealItem variant="fadeIn" className="w-full max-w-xl">
              <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-hairline-strong bg-hairline shadow-[0_18px_42px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md sm:grid-cols-4">
                {copy.dossier.map((entry) => (
                  <div
                    key={entry.label}
                    className="bg-void-900/90 px-3.5 py-2.5 transition-colors duration-300 hover:bg-void-850"
                  >
                    <dt className="font-mono text-[0.5625rem] tracking-[0.14em] text-ink-faint uppercase">
                      {entry.label}
                    </dt>
                    <dd className="mt-0.5 truncate text-[0.8125rem] font-medium text-ink">
                      {entry.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </RevealItem>

            <RevealItem variant="slideUp" className="w-full sm:w-auto">
              <div className="mt-6 flex w-full max-w-sm flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:items-center">
                <Magnetic className="w-full sm:w-auto">
                  <Button
                    href="#skills"
                    size="md"
                    iconRight={<ArrowRightIcon />}
                    className="w-full sm:w-auto"
                  >
                    {copy.ctaPrimary}
                  </Button>
                </Magnetic>
                <Button
                  href="#memories"
                  size="md"
                  variant="secondary"
                  className="w-full sm:w-auto"
                >
                  {copy.ctaSecondary}
                </Button>
              </div>
            </RevealItem>

            <RevealItem variant="fadeIn">
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono text-[0.625rem] tracking-[0.1em] text-ink-faint uppercase">
                <p className="inline-flex items-center gap-1.5">
                  <MapPinIcon className="size-3.5 shrink-0 text-electric-300" />
                  {copy.locationText}
                </p>
                <span
                  aria-hidden="true"
                  className="hidden h-3 w-px bg-hairline sm:block"
                />
                <a
                  href="#methodology"
                  className="text-electric-200/90 transition-colors hover:text-electric-100"
                >
                  {copy.principlesLink}
                </a>
              </div>
            </RevealItem>
          </RevealGroup>

          <Reveal
            variant="scaleIn"
            className="relative mx-auto w-full max-w-[19rem] sm:max-w-[22rem] lg:max-w-[25rem]"
          >
            <CyberProfileCard />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
