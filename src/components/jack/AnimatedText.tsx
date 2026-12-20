"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/*
 * Spec: character-by-character reveal — invisible placeholder keeps the line
 * box, an absolutely positioned overlay animates each glyph from opacity 0.2
 * to 1 as the section scrolls through offset ["start 0.8", "end 0.2"].
 * Each character is its own component so the per-char hook lives in a real
 * component (hooks in a render loop would trip rules-of-hooks).
 */

function Char({
  char,
  index,
  total,
  progress,
}: {
  char: string;
  index: number;
  total: number;
  progress: ReturnType<typeof useScroll>["scrollYProgress"];
}) {
  const opacity = useTransform(
    progress,
    [index / total, (index + 1) / total],
    [0.2, 1],
  );
  return <motion.span style={{ opacity }}>{char}</motion.span>;
}

type AnimatedTextProps = {
  text: string;
  className?: string;
};

export function AnimatedText({ text, className }: AnimatedTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.8", "end 0.2"],
  });
  const chars = Array.from(text);

  return (
    <p
      ref={ref}
      className={`relative ${className ?? ""}`}
      aria-label={text}
    >
      <span aria-hidden="true" className="invisible">
        {text}
      </span>
      <span aria-hidden="true" className="absolute inset-0">
        {chars.map((char, i) => (
          <Char
            key={`${char}-${i}`}
            /* Real spaces keep the overlay's line breaks identical to the
               placeholder's — nbsp would forbid wrapping and desync the rows. */
            char={char}
            index={i}
            total={chars.length}
            progress={scrollYProgress}
          />
        ))}
      </span>
    </p>
  );
}
