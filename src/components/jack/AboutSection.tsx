"use client";

import { AnimatedText } from "./AnimatedText";
import { ContactButton } from "./ContactButton";
import { FadeIn } from "./FadeIn";
import { aboutCorners, aboutCopy } from "./data";

/*
 * Spec: min-h-screen with four corner 3D objects entering from outside
 * (x ±80, duration 0.9, delays 0.1 / 0.25 / 0.15 / 0.3), the "About me"
 * heading at clamp(3rem, 12vw, 160px), the character-reveal paragraph and
 * a ContactMe button. Vertical rhythm: 10/14/16 in the content stack,
 * 16/20/24 section padding.
 */

const HEADING_SIZE = "clamp(3rem, 12vw, 160px)";

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative flex min-h-screen w-full items-center overflow-hidden px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24"
    >
      {/* Corner objects — each slides in from outside its own edge. */}
      <FadeIn
        delay={0.1}
        duration={0.9}
        x={-80}
        y={0}
        className="pointer-events-none absolute left-[1%] top-[4%] z-10 sm:left-[2%] lg:left-[4%]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- recovered Figma asset */}
        <img
          src={aboutCorners.moon}
          alt=""
          className="h-auto w-[120px] sm:w-[160px] lg:w-[210px]"
        />
      </FadeIn>

      <FadeIn
        delay={0.25}
        duration={0.9}
        x={-80}
        y={0}
        className="pointer-events-none absolute bottom-[4%] left-[1%] z-10 sm:left-[2%] lg:left-[4%]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- recovered Figma asset */}
        <img
          src={aboutCorners.p59}
          alt=""
          className="h-auto w-[100px] sm:w-[140px] lg:w-[180px]"
        />
      </FadeIn>

      <FadeIn
        delay={0.15}
        duration={0.9}
        x={80}
        y={0}
        className="pointer-events-none absolute right-[1%] top-[4%] z-10 sm:right-[2%] lg:right-[4%]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- recovered Figma asset */}
        <img
          src={aboutCorners.lego}
          alt=""
          className="h-auto w-[110px] sm:w-[140px] lg:w-[180px]"
        />
      </FadeIn>

      <FadeIn
        delay={0.3}
        duration={0.9}
        x={80}
        y={0}
        className="pointer-events-none absolute bottom-[4%] right-[1%] z-10 sm:right-[2%] lg:right-[4%]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- recovered Figma asset */}
        <img
          src={aboutCorners.group134}
          alt=""
          className="h-auto w-[130px] sm:w-[170px] lg:w-[220px]"
        />
      </FadeIn>

      {/* Centre column */}
      <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center gap-10 text-center sm:gap-14 lg:gap-16">
        <FadeIn delay={0} y={20}>
          <h2
            className="hero-heading font-black leading-none"
            style={{ fontSize: HEADING_SIZE }}
          >
            About me
          </h2>
        </FadeIn>

        <FadeIn delay={0.15} y={20}>
          <AnimatedText
            text={aboutCopy}
            className="mx-auto max-w-2xl leading-relaxed text-white/85"
          />
        </FadeIn>

        <FadeIn delay={0.3} y={20}>
          <ContactButton />
        </FadeIn>
      </div>
    </section>
  );
}
