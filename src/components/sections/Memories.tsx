"use client";

import { AnimatePresence, m } from "framer-motion";
import { useEffect, useId, useState } from "react";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { GlassCard } from "@/components/ui/GlassCard";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CloseIcon,
  SparkIcon,
} from "@/components/ui/Icon";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tag } from "@/components/ui/Tag";
import {
  memoryEntries,
  type MemoryCategory,
  type MemoryEntry,
} from "@/data/memories";
import { memoriesCopy, memoryEntriesKm } from "@/data/translations";
import { easeOut } from "@/lib/motion";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "kalipto-custom-memories-v1";

const filterOptions: readonly ("All" | MemoryCategory)[] = [
  "All",
  "Cybersecurity",
  "Engineering",
  "Reflections",
];

type CustomMemory = MemoryEntry & { isCustom: true };

const validCategories = new Set<MemoryCategory>([
  "Cybersecurity",
  "Engineering",
  "Reflections",
]);

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "")
    .trim()
    .slice(0, maxLen);
}

function sanitizeCustomMemories(raw: unknown): CustomMemory[] {
  if (!Array.isArray(raw)) return [];
  const result: CustomMemory[] = [];

  for (const entry of raw.slice(0, 25)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;
    const item = entry as Record<string, unknown>;
    const id = cleanText(item.id, 64);
    const title = cleanText(item.title, 160);
    const summary = cleanText(item.summary, 2000);
    if (!id || !title || !summary) continue;

    const category =
      typeof item.category === "string" &&
      validCategories.has(item.category as MemoryCategory)
        ? (item.category as MemoryCategory)
        : "Reflections";

    const highlights = Array.isArray(item.highlights)
      ? item.highlights
          .map((tag) => cleanText(tag, 48))
          .filter(Boolean)
          .slice(0, 6)
      : [];

    result.push({
      id,
      reference: cleanText(item.reference, 24) || "MEM",
      chapter: cleanText(item.chapter, 64) || "Personal Entry",
      period: cleanText(item.period, 64) || "Personal Note",
      category,
      title,
      summary,
      reflection: cleanText(item.reflection, 400),
      highlights,
      isCustom: true,
    });
  }

  return result;
}

/**
 * Interactive Personal Archive section with full EN / KM translation support.
 */
export function Memories() {
  const formId = useId();
  const { locale } = useLocale();
  const copy = memoriesCopy[locale];

  const [selectedCategory, setSelectedCategory] = useState<
    "All" | MemoryCategory
  >("All");
  const [customMemories, setCustomMemories] = useState<CustomMemory[]>([]);
  const [activeMemoryId, setActiveMemoryId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [period, setPeriod] = useState("");
  const [category, setCategory] = useState<MemoryCategory>("Reflections");
  const [summary, setSummary] = useState("");
  const [reflection, setReflection] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      const sanitized = sanitizeCustomMemories(parsed);
      if (sanitized.length > 0) {
        // Hydrate validated browser memories after mount to preserve SSR parity.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setCustomMemories(sanitized);
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  const persistCustom = (next: CustomMemory[]) => {
    setCustomMemories(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  };

  const localizedBuiltins: readonly (MemoryEntry & { isCustom?: boolean })[] =
    memoryEntries.map((entry) => {
      if (locale === "km" && memoryEntriesKm[entry.id]) {
        const km = memoryEntriesKm[entry.id];
        return {
          ...entry,
          chapter: km.chapter,
          period: km.period,
          title: km.title,
          summary: km.summary,
          reflection: km.reflection,
          highlights: km.highlights,
        };
      }
      return entry;
    });

  const allEntries: readonly (MemoryEntry & { isCustom?: boolean })[] = [
    ...customMemories,
    ...localizedBuiltins,
  ];

  const visibleEntries =
    selectedCategory === "All"
      ? allEntries
      : allEntries.filter((entry) => entry.category === selectedCategory);

  const activeMemory =
    activeMemoryId !== null
      ? allEntries.find((item) => item.id === activeMemoryId) ?? null
      : null;

  const activeIndex = activeMemory
    ? visibleEntries.findIndex((item) => item.id === activeMemory.id)
    : -1;

  useEffect(() => {
    if (!activeMemory) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveMemoryId(null);
      if (event.key === "ArrowRight" && activeIndex >= 0) {
        const next = visibleEntries[(activeIndex + 1) % visibleEntries.length];
        if (next) setActiveMemoryId(next.id);
      }
      if (event.key === "ArrowLeft" && activeIndex >= 0) {
        const prev =
          visibleEntries[
            (activeIndex - 1 + visibleEntries.length) % visibleEntries.length
          ];
        if (prev) setActiveMemoryId(prev.id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, activeMemory, visibleEntries]);

  const handleSaveMemory = (event: React.FormEvent) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanSummary = summary.trim();
    if (!cleanTitle || !cleanSummary) return;

    const number = String(allEntries.length + 1).padStart(2, "0");
    const newEntry: CustomMemory = {
      id: `custom-${Date.now()}`,
      reference: `MEM-${number}`,
      chapter: locale === "km" ? "កំណត់ត្រាផ្ទាល់ខ្លួន" : "Personal Entry",
      period: period.trim() || (locale === "km" ? "ផ្ទាល់ខ្លួន" : "Personal Note"),
      category,
      title: cleanTitle,
      summary: cleanSummary,
      reflection:
        reflection.trim() ||
        (locale === "km"
          ? "កត់ត្រាក្នុងបណ្ណសារផ្ទាល់ខ្លួន។"
          : "Recorded directly in the personal browser archive."),
      highlights: [copy.filters[category], period.trim() || "Archive"],
      isCustom: true,
    };

    persistCustom([newEntry, ...customMemories]);
    setTitle("");
    setPeriod("");
    setSummary("");
    setReflection("");
    setComposerOpen(false);
    setSelectedCategory("All");
  };

  const handleDeleteCustom = (id: string) => {
    persistCustom(customMemories.filter((item) => item.id !== id));
    if (activeMemoryId === id) setActiveMemoryId(null);
  };

  return (
    <section
      id="memories"
      aria-labelledby="memories-title"
      className="relative scroll-mt-24 py-16 sm:py-24 lg:scroll-mt-28 lg:py-36"
    >
      <Container size="wide">
        <SectionHeading
          eyebrow={copy.eyebrow}
          id="memories-title"
          title={
            <>
              {copy.titleBefore}{" "}
              <span className="text-gradient">{copy.titleAccent}</span>
            </>
          }
          subtitle={copy.subtitle}
        />

        {/* Quiet Solitude Epigraph */}
        <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-hairline bg-void-900/65 px-5 py-3.5 text-center backdrop-blur-sm">
          <p className="font-[family-name:var(--font-serif)] text-sm text-ink-muted italic sm:text-[0.9375rem]">
            &ldquo;{copy.epigraph}&rdquo;
          </p>
        </div>

        {/* Controls row: animated category filters + Add Memory button */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 sm:mt-12 sm:flex-row">
          <div
            role="group"
            aria-label="Filter memories by chapter category"
            className="flex flex-wrap justify-center gap-2"
          >
            {filterOptions.map((option) => {
              const active = selectedCategory === option;
              const count =
                option === "All"
                  ? allEntries.length
                  : allEntries.filter((e) => e.category === option).length;
              return (
                <m.button
                  key={option}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSelectedCategory(option)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium tracking-[0.06em] uppercase transition-all duration-200",
                    active
                      ? "border-electric-300/65 bg-electric-500/22 text-electric-100 shadow-[0_6px_20px_-8px_rgba(209,178,120,0.45)]"
                      : "border-hairline bg-void-900/70 text-ink-muted hover:border-hairline-strong hover:text-ink",
                  )}
                >
                  <span>{copy.filters[option]}</span>
                  <span
                    className={cn(
                      "font-mono text-[0.625rem]",
                      active ? "text-electric-200" : "text-ink-faint",
                    )}
                  >
                    {count}
                  </span>
                </m.button>
              );
            })}
          </div>

          <Button
            type="button"
            variant={composerOpen ? "secondary" : "primary"}
            size="sm"
            iconLeft={<SparkIcon />}
            onClick={() => setComposerOpen((open) => !open)}
          >
            {composerOpen ? copy.closeComposerBtn : copy.recordBtn}
          </Button>
        </div>

        {/* Collapsible Personal Memory Composer */}
        <AnimatePresence>
          {composerOpen ? (
            <m.form
              onSubmit={handleSaveMemory}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: easeOut }}
              className="mt-6 rounded-2xl border border-electric-300/35 bg-void-900/90 p-6 shadow-2xl backdrop-blur-xl sm:p-7"
            >
              <div className="flex items-center justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <h3 className="font-[family-name:var(--font-serif)] text-lg font-semibold text-ink">
                    {copy.composerTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {copy.composerDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setComposerOpen(false)}
                  aria-label="Close memory composer"
                  className="grid size-9 place-items-center rounded-lg border border-hairline text-ink-muted hover:text-ink"
                >
                  <CloseIcon className="size-4" />
                </button>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label
                    htmlFor={`${formId}-title`}
                    className="block font-mono text-[0.6875rem] tracking-[0.1em] text-ink-muted uppercase"
                  >
                    {copy.fieldTitle}
                  </label>
                  <input
                    id={`${formId}-title`}
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={copy.fieldTitlePlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-hairline bg-void-950/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-electric-300 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${formId}-period`}
                    className="block font-mono text-[0.6875rem] tracking-[0.1em] text-ink-muted uppercase"
                  >
                    {copy.fieldPeriod}
                  </label>
                  <input
                    id={`${formId}-period`}
                    type="text"
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    placeholder={copy.fieldPeriodPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-hairline bg-void-950/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-electric-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor={`${formId}-category`}
                    className="block font-mono text-[0.6875rem] tracking-[0.1em] text-ink-muted uppercase"
                  >
                    {copy.fieldCategory}
                  </label>
                  <select
                    id={`${formId}-category`}
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as MemoryCategory)
                    }
                    className="mt-1.5 w-full rounded-xl border border-hairline bg-void-950/70 px-3.5 py-2.5 text-sm text-ink focus:border-electric-300 focus:outline-none"
                  >
                    <option value="Cybersecurity">
                      {copy.filters.Cybersecurity}
                    </option>
                    <option value="Engineering">
                      {copy.filters.Engineering}
                    </option>
                    <option value="Reflections">
                      {copy.filters.Reflections}
                    </option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor={`${formId}-reflection`}
                    className="block font-mono text-[0.6875rem] tracking-[0.1em] text-ink-muted uppercase"
                  >
                    {copy.fieldReflection}
                  </label>
                  <input
                    id={`${formId}-reflection`}
                    type="text"
                    value={reflection}
                    onChange={(e) => setReflection(e.target.value)}
                    placeholder={copy.fieldReflectionPlaceholder}
                    className="mt-1.5 w-full rounded-xl border border-hairline bg-void-950/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-electric-300 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor={`${formId}-summary`}
                  className="block font-mono text-[0.6875rem] tracking-[0.1em] text-ink-muted uppercase"
                >
                  {copy.fieldSummary}
                </label>
                <textarea
                  id={`${formId}-summary`}
                  required
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder={copy.fieldSummaryPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-hairline bg-void-950/70 px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-faint focus:border-electric-300 focus:outline-none"
                />
              </div>

              <div className="mt-5 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setComposerOpen(false)}
                >
                  {copy.cancel}
                </Button>
                <Button type="submit" size="sm">
                  {copy.save}
                </Button>
              </div>
            </m.form>
          ) : null}
        </AnimatePresence>

        {/* Animated Memory Cards Grid */}
        <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:mt-10 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {visibleEntries.map((entry, idx) => (
              <m.li
                key={entry.id}
                initial={{ opacity: 0, y: 14, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  duration: 0.34,
                  delay: Math.min(idx * 0.04, 0.2),
                  ease: easeOut,
                }}
                className={cn(
                  "h-full",
                  visibleEntries.length % 2 === 1 &&
                    idx === visibleEntries.length - 1 &&
                    "md:col-span-2",
                )}
              >
                <GlassCard
                  as="article"
                  className="flex h-full flex-col p-7 sm:p-8"
                  accent="from-electric-400/10 via-electric-400/3 to-transparent"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
                    <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-electric-300 uppercase">
                      {entry.reference} · {entry.chapter}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md border border-hairline bg-void-950/60 px-2.5 py-1 font-mono text-[0.625rem] tracking-[0.1em] text-ink-muted uppercase">
                        {entry.period}
                      </span>
                      {entry.isCustom ? (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustom(entry.id)}
                          aria-label={`Remove ${entry.title}`}
                          className="rounded-md border border-hairline px-2 py-1 font-mono text-[0.625rem] text-ink-faint transition-colors hover:border-red-400/50 hover:text-red-300"
                        >
                          {copy.deleteBtn}
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <h3 className="mt-5 font-[family-name:var(--font-serif)] text-xl leading-snug font-semibold tracking-tight text-ink sm:text-[1.3125rem]">
                    {entry.title}
                  </h3>

                  <p className="mt-3 text-[0.9375rem] leading-[1.75] text-ink-muted">
                    {entry.summary}
                  </p>

                  <blockquote className="mt-5 border-l-2 border-electric-300/45 pl-4 font-[family-name:var(--font-serif)] text-[0.9375rem] leading-relaxed text-ink/90 italic">
                    &ldquo;{entry.reflection}&rdquo;
                  </blockquote>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-6">
                    <ul
                      aria-label={`${entry.title} highlights`}
                      className="flex flex-wrap gap-1.5"
                    >
                      {entry.highlights.map((highlight) => (
                        <li key={highlight}>
                          <Tag>{highlight}</Tag>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() => setActiveMemoryId(entry.id)}
                      className="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-[0.1em] text-electric-200 uppercase transition-colors hover:text-electric-100"
                    >
                      {copy.readDossier}
                      <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </GlassCard>
              </m.li>
            ))}
          </AnimatePresence>
        </ol>
      </Container>

      {/* Interactive Archival Dossier Reader Modal */}
      <AnimatePresence>
        {activeMemory ? (
          <m.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="memory-modal-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setActiveMemoryId(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <m.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.28, ease: easeOut }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-electric-300/35 bg-void-900 p-7 shadow-2xl sm:p-9"
            >
              <div className="flex items-start justify-between gap-4 border-b border-hairline pb-4">
                <div>
                  <p className="font-mono text-[0.6875rem] tracking-[0.16em] text-electric-300 uppercase">
                    {activeMemory.reference} · {activeMemory.chapter} ·{" "}
                    {activeMemory.period}
                  </p>
                  <h3
                    id="memory-modal-title"
                    className="mt-2 font-[family-name:var(--font-serif)] text-2xl font-semibold text-ink sm:text-3xl"
                  >
                    {activeMemory.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveMemoryId(null)}
                  aria-label="Close memory dossier"
                  className="grid size-10 shrink-0 place-items-center rounded-xl border border-hairline text-ink-muted transition-colors hover:border-electric-300/40 hover:text-ink"
                >
                  <CloseIcon className="size-4" />
                </button>
              </div>

              <div className="mt-6 space-y-5">
                <p className="text-base leading-[1.85] text-ink-muted">
                  {activeMemory.summary}
                </p>

                <blockquote className="rounded-xl border border-electric-300/25 bg-void-950/60 p-5 font-[family-name:var(--font-serif)] text-base leading-relaxed text-ink italic">
                  &ldquo;{activeMemory.reflection}&rdquo;
                </blockquote>

                <div className="flex flex-wrap gap-2">
                  {activeMemory.highlights.map((item) => (
                    <Tag key={item} tone="accent">
                      {item}
                    </Tag>
                  ))}
                </div>
              </div>

              {visibleEntries.length > 1 ? (
                <div className="mt-8 flex items-center justify-between border-t border-hairline pt-5">
                  <button
                    type="button"
                    onClick={() => {
                      const prev =
                        visibleEntries[
                          (activeIndex - 1 + visibleEntries.length) %
                            visibleEntries.length
                        ];
                      if (prev) setActiveMemoryId(prev.id);
                    }}
                    className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-ink-muted uppercase hover:text-electric-200"
                  >
                    <ArrowLeftIcon className="size-4" />
                    {copy.prev}
                  </button>
                  <span className="font-mono text-[0.6875rem] text-ink-faint">
                    {activeIndex + 1} / {visibleEntries.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const next =
                        visibleEntries[
                          (activeIndex + 1) % visibleEntries.length
                        ];
                      if (next) setActiveMemoryId(next.id);
                    }}
                    className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.08em] text-ink-muted uppercase hover:text-electric-200"
                  >
                    {copy.next}
                    <ArrowRightIcon className="size-4" />
                  </button>
                </div>
              ) : null}
            </m.div>
          </m.div>
        ) : null}
      </AnimatePresence>
    </section>
  );
}
