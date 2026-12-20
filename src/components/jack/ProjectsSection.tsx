"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { LiveProjectButton } from "./LiveProjectButton";
import { projects } from "./data";

/*
 * Spec: dark panel overlapping the white Services section (−mt 10/12/14,
 * z-10, rounded top40/50/60), "Project" in .hero-heading, three sticky
 * cards in 85vh wrappers — sticky top-24 md:top-32 plus index × 28px —
 * each scaling to 1 − (total − 1 − index) · 0.03 as it scrolls, with a
 * number/category/name/LiveProject button row over a 40/60 image grid.
 */

const HEADING_SIZE = "clamp(3rem, 12vw, 160px)";
const NUMBER_SIZE = "clamp(3rem, 10vw, 140px)";
const NAME_SIZE = "clamp(1rem, 2.2vw, 2.1rem)";
const IMAGE_RADIUS = "rounded-[40px] sm:rounded-[50px] lg:rounded-[60px]";
const LEFT_IMAGE_HEIGHT = "clamp(130px, 10vw, 230px)";

type Project = (typeof projects)[number];

function ProjectCard({
  project,
  index,
  total,
  progress,
}: {
  project: Project;
  index: number;
  total: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const targetScale = 1 - (total - 1 - index) * 0.03;
  const scale = useTransform(
    progress,
    [index / total, (index + 1) / total],
    [1, targetScale],
  );
  const [left1, left2, right] = project.images;

  return (
    <div className="relative h-[85vh]">
      <motion.article
        style={{
          scale,
          top: `calc(var(--stack-top) + ${index * 28}px)`,
        }}
        className={[
          "sticky flex flex-col rounded-[40px] border-2 border-[#D7E2EA]",
          "bg-[#0C0C0C] p-4 sm:rounded-[50px] sm:p-6 lg:rounded-[60px] lg:p-8",
        ].join(" ")}
      >
        {/* Number + identity + action */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4 sm:gap-6">
            <span
              className="hero-heading shrink-0 font-black leading-none"
              style={{ fontSize: NUMBER_SIZE }}
            >
              {project.number}
            </span>
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-[#D7E2EA]/70 sm:text-sm">
                {project.category}
              </p>
              <h3
                className="font-medium uppercase leading-tight text-white"
                style={{ fontSize: NAME_SIZE }}
              >
                {project.name}
              </h3>
            </div>
          </div>
          <LiveProjectButton />
        </div>

        {/* 40 / 60 image grid: two stacked shots left, one tall shot right. */}
        <div className="mt-5 grid grid-cols-[2fr_3fr] gap-3 sm:mt-6 sm:gap-4">
          <div className="flex flex-col gap-3 sm:gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element -- static stand-in art */}
            <img
              src={left1}
              alt={`${project.name} — preview 1`}
              loading="lazy"
              decoding="async"
              className={`w-full object-cover ${IMAGE_RADIUS}`}
              style={{ height: LEFT_IMAGE_HEIGHT }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element -- static stand-in art */}
            <img
              src={left2}
              alt={`${project.name} — preview 2`}
              loading="lazy"
              decoding="async"
              className={`w-full object-cover ${IMAGE_RADIUS}`}
              style={{ height: LEFT_IMAGE_HEIGHT }}
            />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- static stand-in art */}
          <img
            src={right}
            alt={`${project.name} — preview 3`}
            loading="lazy"
            decoding="async"
            className={`h-full w-full object-cover ${IMAGE_RADIUS}`}
          />
        </div>
      </motion.article>
    </div>
  );
}

export function ProjectsSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  return (
    <section
      id="projects"
      className="relative z-10 -mt-10 w-full rounded-t-[40px] bg-[#0C0C0C] px-5 pb-24 pt-20 sm:-mt-12 sm:rounded-t-[50px] sm:px-8 sm:pt-24 lg:-mt-14 lg:rounded-t-[60px] lg:px-10"
    >
      <h2
        className="hero-heading mb-10 font-black leading-none sm:mb-14"
        style={{ fontSize: HEADING_SIZE }}
      >
        Project
      </h2>

      <div
        ref={containerRef}
        className="[--stack-top:96px] md:[--stack-top:128px]"
      >
        {projects.map((project, i) => (
          <ProjectCard
            key={project.number}
            project={project}
            index={i}
            total={projects.length}
            progress={scrollYProgress}
          />
        ))}
      </div>
    </section>
  );
}
