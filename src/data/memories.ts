/**
 * Personal archive & milestone chapters for Van Sokunvisal (Kalipto).
 *
 * Traces the quiet, solitary path from starting on an old smartphone in 2021,
 * stepping back in 2022-2023, returning with renewed focus in 2024-2025,
 * learning from bug bounty setbacks, and rebuilding independently in 2026.
 */

export type MemoryCategory = "Cybersecurity" | "Engineering" | "Reflections";

export type MemoryEntry = {
  id: string;
  reference: string;
  chapter: string;
  period: string;
  category: MemoryCategory;
  title: string;
  summary: string;
  reflection: string;
  highlights: readonly string[];
};

export const memoryEntries: readonly MemoryEntry[] = [
  {
    id: "old-phone-2021",
    reference: "ARC-01",
    chapter: "Chapter I · Beginning",
    period: "2021 · Old Smartphone",
    category: "Reflections",
    title: "2021: Starting Alone on One Old Phone",
    summary:
      "I began learning technology and security in 2021 with a single old smartphone, reading late at night on a small screen with no laptop or mentor beside me.",
    reflection:
      "ចាប់ផ្តើមសិក្សាដំបូងដោយទូរស័ព្ទចាស់មួយ: Starting alone taught me patience even when the tools in my hands were barely enough.",
    highlights: ["2021", "Self-Taught", "Old Smartphone"],
  },
  {
    id: "quiet-pause-2022-2023",
    reference: "ARC-02",
    chapter: "Chapter II · Doubt",
    period: "2022 - 2023 · Hiatus",
    category: "Reflections",
    title: "2022-2023: Stepping Away in Silence",
    summary:
      "Between 2022 and 2023 I stopped studying altogether. Learning alone made every hour feel pointless, like none of the effort would matter.",
    reflection:
      "ឈប់សិក្សាព្រោះគិតថាគ្មានបានប្រយោជន៍: Stepping away was heavy, yet it made clear I still could not walk away from technology.",
    highlights: ["2022-2023", "Pause", "Quiet Doubt"],
  },
  {
    id: "return-hardware-2024-2025",
    reference: "ARC-03",
    chapter: "Chapter III · Return",
    period: "2024 - 2025 · Rebuild",
    category: "Engineering",
    title: "2024-2025: Returning, Web & AI Study, and First Real Hardware",
    summary:
      "In 2024-2025 I returned with clearer direction: studying SQL and web behavior, testing AI prompt and safety boundaries across modern models, and moving past a phone thanks to four supporters who helped with $1,*** for a desktop PC, an All-in-One PC, a laptop, and real work.",
    reflection:
      "Even though I walk mostly alone today, I remain grateful to @kingu7 (The Dark User from Japan), the anonymous friend whose account I lost who gave me my All-in-One PC, @Poun_Sokha, and @m_j_spiderhand.",
    highlights: ["2024-2025", "SQL & Web Study", "AI Prompt Testing"],
  },
  {
    id: "bug-bounty-setbacks",
    reference: "ARC-04",
    chapter: "Chapter IV · Hard Lessons",
    period: "Cybersecurity · Setbacks",
    category: "Cybersecurity",
    title: "Falling on My Cybersecurity Path, Facing Failure Alone",
    summary:
      "My cybersecurity journey has not been a highlight reel. I hit dead ends through long nights of bug bounty and security testing, dealing with rejected work and quiet discouragement without anyone beside me.",
    reflection:
      "Sadly, I failed on my cybersecurity path more times than I succeeded. Carrying that alone hurt, yet those losses stripped away pride and forced me to rebuild web, API, and root-cause fundamentals from scratch.",
    highlights: [
      "Cybersecurity Setbacks",
      "Bug Bounty Failure",
      "Rebuilding Alone",
    ],
  },
  {
    id: "walking-alone-2026",
    reference: "ARC-05",
    chapter: "Chapter V · Solitude",
    period: "2026 · Alone",
    category: "Reflections",
    title: "2026: Standing Alone with New Skills",
    summary:
      "Past groups have disbanded and the noise is gone. Today I move forward mostly alone in Cambodia under my real name Van Sokunvisal (Kalipto), rebuilding steadily across defensive cybersecurity, UX/UI, AI, and engineering.",
    reflection:
      "Sadly, I walk most of this road alone, yet solitude means my work, my mistakes, and everything I build in 2026 are genuinely mine.",
    highlights: ["2026 Rebuild", "Walking Alone", "Cambodia"],
  },
] as const;
