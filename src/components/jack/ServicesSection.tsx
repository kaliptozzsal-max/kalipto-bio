"use client";

import { FadeIn } from "./FadeIn";
import { services } from "./data";

/*
 * Spec: white panel (#FFF) with rounded top corners40/50/60, fluid padding,
 * the "Services" heading in #0C0C0C at clamp(3rem, 12vw, 160px), five items
 * (max-w-5xl) with a huge number, an uppercase name, a light description at
 * 60% opacity, hairline separators and per-item FadeIn (delay i · 0.1).
 */

const HEADING_SIZE = "clamp(3rem, 12vw, 160px)";
const NUMBER_SIZE = "clamp(3rem, 10vw, 140px)";
const NAME_SIZE = "clamp(1rem, 2.2vw, 2.1rem)";
const DESC_SIZE = "clamp(0.85rem, 1.6vw, 1.25rem)";

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative z-0 w-full rounded-t-[40px] bg-white px-5 py-20 text-[#0C0C0C] sm:rounded-t-[50px] sm:px-8 sm:py-24 lg:rounded-t-[60px] lg:px-10 lg:py-32"
    >
      <h2
        className="mb-16 font-black leading-none text-[#0C0C0C] sm:mb-20 lg:mb-28"
        style={{ fontSize: HEADING_SIZE }}
      >
        Services
      </h2>

      <ul className="max-w-5xl">
        {services.map((service, i) => (
          <li
            key={service.number}
            className="border-t border-[rgba(12,12,12,0.15)] py-8 sm:py-10 lg:py-12"
          >
            <FadeIn delay={i * 0.1} y={30}>
              <div className="flex items-start gap-5 sm:gap-8">
                <span
                  className="shrink-0 font-black leading-none"
                  style={{ fontSize: NUMBER_SIZE }}
                >
                  {service.number}
                </span>
                <div className="flex min-w-0 flex-col gap-2 sm:gap-3">
                  <h3
                    className="font-medium uppercase leading-tight"
                    style={{ fontSize: NAME_SIZE }}
                  >
                    {service.name}
                  </h3>
                  <p
                    className="max-w-2xl font-light leading-relaxed opacity-60"
                    style={{ fontSize: DESC_SIZE }}
                  >
                    {service.description}
                  </p>
                </div>
              </div>
            </FadeIn>
          </li>
        ))}
      </ul>
    </section>
  );
}
