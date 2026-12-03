"use client";

import Image from "next/image";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { AnimatedAmount } from "@/components/motion/AnimatedAmount";
import { RevealGroup, RevealItem } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { GlassCard } from "@/components/ui/GlassCard";
import { ExternalLinkIcon } from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SocialIcon } from "@/components/ui/SocialIcon";
import { Tag } from "@/components/ui/Tag";
import { sponsorEntries, SPONSOR_AMOUNT_MASKED, type SponsorEntry } from "@/data/sponsors";
import { sponsorsCopy } from "@/data/translations";

function DarkAnonymousPortrait({
  label,
  index,
}: {
  label: string;
  index: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-electric-300/25 bg-[#050405]"
    >
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      >
        <defs>
          <radialGradient id="anon-bg" cx="50%" cy="38%" r="65%">
            <stop offset="0%" stopColor="#261c16" />
            <stop offset="48%" stopColor="#100c0b" />
            <stop offset="100%" stopColor="#040304" />
          </radialGradient>
          <radialGradient id="anon-rim" cx="50%" cy="44%" r="48%">
            <stop offset="0%" stopColor="rgba(209,178,120,0.28)" />
            <stop offset="55%" stopColor="rgba(130,34,44,0.16)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id="anon-mask" x1="25%" y1="15%" x2="80%" y2="85%">
            <stop offset="0%" stopColor="#2f2a24" />
            <stop offset="45%" stopColor="#1b1714" />
            <stop offset="100%" stopColor="#090808" />
          </linearGradient>
          <linearGradient id="anon-hood" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#1c1816" />
            <stop offset="60%" stopColor="#0c0a0a" />
            <stop offset="100%" stopColor="#030203" />
          </linearGradient>
          <pattern
            id="anon-grain"
            width="4"
            height="4"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="4"
              y2="0"
              stroke="rgba(255,255,255,0.035)"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        <rect width="400" height="300" fill="url(#anon-bg)" />
        <circle cx="200" cy="132" r="130" fill="url(#anon-rim)" />

        <circle
          cx="200"
          cy="132"
          r="98"
          fill="none"
          stroke="rgba(209,178,120,0.16)"
          strokeWidth="0.8"
          strokeDasharray="3 6"
        />
        <circle
          cx="200"
          cy="132"
          r="82"
          fill="none"
          stroke="rgba(184,59,72,0.2)"
          strokeWidth="0.7"
        />

        <path
          d="M 52 300 C 66 238 112 204 148 190 L 146 140 C 142 94 162 44 200 40 C 238 44 258 94 254 140 L 252 190 C 288 204 334 238 348 300 Z"
          fill="url(#anon-hood)"
          stroke="rgba(209,178,120,0.28)"
          strokeWidth="1.2"
        />

        <path
          d="M 150 132 C 150 82 170 52 200 50 C 230 52 250 82 250 132 C 250 166 234 198 200 206 C 166 198 150 166 150 132 Z"
          fill="#050405"
          stroke="rgba(209,178,120,0.18)"
          strokeWidth="0.8"
        />

        <path
          d="M 164 114 C 166 84 182 70 200 70 C 218 70 234 84 236 114 C 237 146 223 182 200 192 C 177 182 163 146 164 114 Z"
          fill="url(#anon-mask)"
          stroke="rgba(229,207,164,0.34)"
          strokeWidth="1.1"
        />

        <path
          d="M 171 108 Q 182 101 193 108"
          fill="none"
          stroke="rgba(229,207,164,0.45)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M 207 108 Q 218 101 229 108"
          fill="none"
          stroke="rgba(229,207,164,0.45)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M 172 117 Q 182 112 192 117 Q 182 122 172 117 Z"
          fill="#040304"
          stroke="rgba(209,178,120,0.22)"
          strokeWidth="0.7"
        />
        <path
          d="M 208 117 Q 218 112 228 117 Q 218 122 208 117 Z"
          fill="#040304"
          stroke="rgba(209,178,120,0.22)"
          strokeWidth="0.7"
        />
        <circle cx="182" cy="117" r="1.2" fill="rgba(229,207,164,0.45)" />
        <circle cx="218" cy="117" r="1.2" fill="rgba(229,207,164,0.45)" />

        <path
          d="M 200 112 L 198 139 L 202 140"
          fill="none"
          stroke="rgba(229,207,164,0.28)"
          strokeWidth="1"
          strokeLinecap="round"
        />

        <path
          d="M 200 147 C 190 145 182 152 172 148 C 179 156 190 155 200 152 C 210 155 221 156 228 148 C 218 152 210 145 200 147 Z"
          fill="#080708"
          stroke="rgba(229,207,164,0.3)"
          strokeWidth="0.7"
        />
        <path
          d="M 183 161 Q 200 169 217 161"
          fill="none"
          stroke="rgba(229,207,164,0.35)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M 196 171 L 204 171 L 200 189 Z"
          fill="#080708"
          stroke="rgba(229,207,164,0.25)"
          strokeWidth="0.7"
        />

        <path
          d="M 148 190 L 182 260 M 252 190 L 218 260"
          stroke="rgba(209,178,120,0.2)"
          strokeWidth="1"
          fill="none"
        />

        <rect width="400" height="300" fill="url(#anon-grain)" />
      </svg>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_44%,rgba(4,3,4,0.72)_100%)]"
      />
      <span className="absolute top-2.5 left-2.5 rounded-md border border-electric-300/30 bg-void-950/85 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-ink-muted uppercase backdrop-blur-sm">
        JAPAN · ANONYMOUS
      </span>
      <span className="absolute right-2.5 bottom-2.5 rounded-md border border-electric-300/35 bg-void-950/85 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-electric-200 uppercase backdrop-blur-sm">
        {index}
      </span>
    </div>
  );
}

function DarkAnonymousAioPortrait({
  label,
  index,
}: {
  label: string;
  index: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-electric-300/25 bg-[#050405]"
    >
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      >
        <defs>
          <radialGradient id="aio-bg" cx="50%" cy="42%" r="65%">
            <stop offset="0%" stopColor="#1e1a18" />
            <stop offset="55%" stopColor="#0d0b0c" />
            <stop offset="100%" stopColor="#040304" />
          </radialGradient>
          <radialGradient id="aio-glow" cx="50%" cy="45%" r="44%">
            <stop offset="0%" stopColor="rgba(209,178,120,0.22)" />
            <stop offset="60%" stopColor="rgba(130,34,44,0.12)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
        </defs>

        <rect width="400" height="300" fill="url(#aio-bg)" />
        <circle cx="200" cy="135" r="125" fill="url(#aio-glow)" />

        {/* Subtle geometric halo */}
        <circle
          cx="200"
          cy="135"
          r="94"
          fill="none"
          stroke="rgba(209,178,120,0.14)"
          strokeWidth="0.8"
          strokeDasharray="2 6"
        />

        {/* All-in-One Desktop PC frame behind shadowed silhouette */}
        <rect
          x="104"
          y="64"
          width="192"
          height="122"
          rx="10"
          fill="#090809"
          stroke="rgba(209,178,120,0.34)"
          strokeWidth="1.4"
        />
        <rect
          x="112"
          y="72"
          width="176"
          height="104"
          rx="5"
          fill="#050405"
          stroke="rgba(209,178,120,0.14)"
          strokeWidth="0.8"
        />
        {/* Stand */}
        <path
          d="M 186 186 L 182 214 L 218 214 L 214 186 Z"
          fill="#100e0e"
          stroke="rgba(209,178,120,0.26)"
          strokeWidth="1"
        />
        <rect
          x="160"
          y="214"
          width="80"
          height="6"
          rx="3"
          fill="#161210"
          stroke="rgba(209,178,120,0.3)"
          strokeWidth="0.9"
        />

        {/* Shadowed anonymous figure inside All-in-One display */}
        <path
          d="M 152 176 C 158 152 176 142 200 142 C 224 142 242 152 248 176 Z"
          fill="#151211"
          stroke="rgba(229,207,164,0.28)"
          strokeWidth="1"
        />
        <path
          d="M 176 116 C 176 96 186 86 200 86 C 214 86 224 96 224 116 C 224 134 214 144 200 146 C 186 144 176 134 176 116 Z"
          fill="#0b0909"
          stroke="rgba(229,207,164,0.34)"
          strokeWidth="1.1"
        />
        {/* Anonymous ? glyph subtle */}
        <text
          x="200"
          y="123"
          textAnchor="middle"
          fill="rgba(229,207,164,0.52)"
          fontSize="24"
          fontFamily="Georgia, serif"
          fontWeight="600"
        >
          ?
        </text>
      </svg>

      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_44%,rgba(4,3,4,0.72)_100%)]"
      />
      <span className="absolute top-2.5 left-2.5 rounded-md border border-electric-300/30 bg-void-950/85 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-ink-muted uppercase backdrop-blur-sm">
        ALL-IN-ONE · ANONYMOUS
      </span>
      <span className="absolute right-2.5 bottom-2.5 rounded-md border border-electric-300/35 bg-void-950/85 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-electric-200 uppercase backdrop-blur-sm">
        {index}
      </span>
    </div>
  );
}

function PatronPlate({
  media,
  index,
}: {
  media: SponsorEntry["media"];
  index: string;
}) {
  if (media.kind === "image") {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-electric-300/25 bg-void-950">
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes="(max-width: 767px) 100vw, 50vw"
          className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_48%,rgba(12,10,9,0.55)_100%)]"
        />
        <span className="absolute right-2.5 bottom-2.5 rounded-md border border-electric-300/35 bg-void-950/85 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-electric-200 uppercase backdrop-blur-sm">
          {index}
        </span>
      </div>
    );
  }

  if (media.kind === "video") {
    return (
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-electric-300/25 bg-void-950">
        <video
          src={media.src}
          aria-label={media.label}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,transparent_48%,rgba(12,10,9,0.55)_100%)]"
        />
        <span className="absolute right-2.5 bottom-2.5 rounded-md border border-electric-300/35 bg-void-950/85 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.12em] text-electric-200 uppercase backdrop-blur-sm">
          {index}
        </span>
      </div>
    );
  }

  if (media.kind === "anonymousAio") {
    return <DarkAnonymousAioPortrait label={media.label} index={index} />;
  }

  return <DarkAnonymousPortrait label={media.label} index={index} />;
}

/**
 * Honors the four key sponsors and supporters who helped Van Sokunvisal
 * with $1,*** for a desktop PC, an All-in-One PC, a laptop, and work/financial support.
 */
export function Sponsors() {
  const { locale } = useLocale();
  const copy = sponsorsCopy[locale];

  /**
   * The subtitle quotes the masked amount; swap that one token for the
   * animated counter while keeping the rest of the localized sentence
   * untouched. `split` keeps both locales working without new copy keys.
   */
  const [beforeAmount, afterAmount] = copy.subtitle.split(SPONSOR_AMOUNT_MASKED);

  return (
    <section
      id="sponsors"
      aria-labelledby="sponsors-title"
      className="relative scroll-mt-24 py-16 sm:py-24 lg:scroll-mt-28 lg:py-36"
    >
      <Container size="wide">
        <SectionHeading
          eyebrow={copy.eyebrow}
          id="sponsors-title"
          title={
            <>
              {copy.titleBefore}{" "}
              <span className="text-gradient">{copy.titleAccent}</span>
            </>
          }
          subtitle={
            <>
              {beforeAmount}
              <AnimatedAmount
                masked={SPONSOR_AMOUNT_MASKED}
                to={1000}
                className="font-semibold text-ink"
              />
              {afterAmount}
            </>
          }
        />

        <RevealGroup
          as="ul"
          stagger={0.08}
          className="mt-10 grid gap-5 sm:mt-14 md:grid-cols-2 lg:mt-16 lg:gap-6"
        >
          {sponsorEntries.map((sponsor) => {
            const localized =
              copy.items[sponsor.id as keyof typeof copy.items] ?? sponsor;
            const handleText =
              locale === "km" && sponsor.handle === "Account Forgotten"
                ? "បាត់គណនីទាក់ទង"
                : sponsor.handle;

            return (
              <RevealItem
                key={sponsor.id}
                as="li"
                variant="slideUp"
                className="h-full"
              >
                <GlassCard
                  as="article"
                  className="flex h-full flex-col p-6 sm:p-7"
                  accent="from-electric-400/12 via-electric-400/4 to-transparent"
                >
                  <PatronPlate media={sponsor.media} index={sponsor.index} />

                  <div className="mt-5 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-[family-name:var(--font-serif)] text-xl font-semibold tracking-tight text-ink">
                        {localized.name}
                      </h3>
                      <p className="mt-1 font-mono text-[0.6875rem] tracking-[0.1em] text-electric-300 uppercase">
                        {localized.role}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 rounded-xl border border-electric-300/20 bg-void-950/60 px-3.5 py-2.5 font-[family-name:var(--font-serif)] text-sm font-medium text-electric-100">
                    {localized.contribution}
                  </p>

                  <p className="mt-4 flex-1 text-[0.9375rem] leading-[1.75] text-ink-muted">
                    {localized.note}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
                    <ul
                      aria-label={`${localized.name} support details`}
                      className="flex flex-wrap gap-1.5"
                    >
                      {localized.highlights.map((item) => (
                        <li key={item}>
                          <Tag>{item}</Tag>
                        </li>
                      ))}
                    </ul>

                    {sponsor.telegramUrl ? (
                      <a
                        href={sponsor.telegramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-electric-300/35 bg-electric-500/12 px-3 py-1.5 font-mono text-[0.6875rem] tracking-[0.06em] text-electric-200 transition-colors hover:border-electric-300/60 hover:text-ink"
                      >
                        <SocialIcon icon="telegram" className="size-3.5" />
                        <span>{handleText}</span>
                        <ExternalLinkIcon className="size-3" />
                      </a>
                    ) : (
                      <span className="inline-flex items-center rounded-lg border border-hairline bg-void-950/60 px-3 py-1.5 font-mono text-[0.6875rem] tracking-[0.06em] text-ink-faint">
                        {handleText}
                      </span>
                    )}
                  </div>
                </GlassCard>
              </RevealItem>
            );
          })}
        </RevealGroup>
      </Container>
    </section>
  );
}
