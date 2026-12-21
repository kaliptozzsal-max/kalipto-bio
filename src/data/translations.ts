import type { Locale } from "@/components/i18n/LocaleProvider";
import type { MemoryCategory } from "@/data/memories";

export const navLabels: Record<Locale, Record<string, string>> = {
  en: {
    About: "About",
    Archive: "Archive",
    Patrons: "Patrons",
    Skills: "Skills",
    Practice: "Practice",
    Methodology: "Methodology",
    Stack: "Stack",
    Notes: "Notes",
    Contact: "Contact",
    cta: "Get in touch",
    elsewhere: "Elsewhere",
    sections: "Sections",
    index: "Index",
    correspondence: "Correspondence",
    openSource: "Open Source",
    devTools: "Developer Tools",
    backToTop: "Back to top ↑",
    footerSummary:
      "Personal site and archive of Van Sokunvisal (Kalipto). Cybersecurity, UX/UI design, AI, and automation in Cambodia.",
    footerLine1: "Personal Bio & Archive of Van Sokunvisal (Kalipto)",
    footerLine2: "kaliptosal.com · Cambodia",
    copyright: "© {year} Van Sokunvisal. All rights reserved.",
  },
};

export const heroCopy = {
  en: {
    badge: "Personal Bio · Kalipto",
    name: "Van Sokunvisal",
    subtitlePrefix: "Known online as",
    subtitleSuffix: "building dependable software and security workflows.",
    practicePrefix: "Practice",
    roles: [
      "Cybersecurity Researcher",
      "UX / UI Designer",
      "AI Developer",
      "Automation Engineer",
    ],
    bio: "Cybersecurity researcher and builder working across web & API security, UX/UI architecture, applied AI, and workflow automation in Cambodia.",
    dossier: [
      { label: "Full Name", value: "Van Sokunvisal" },
      { label: "Public Handle", value: "Kalipto" },
      { label: "Domain", value: "kaliptosal.com" },
      { label: "Base", value: "Cambodia" },
    ],
    ctaPrimary: "Explore Capabilities",
    ctaSecondary: "Personal Archive",
    locationText: "Cambodia · 11.5564° N, 104.9282° E",
    principlesLink: "View Principles & CV →",
    plateTag: "Plate I",
    plateLocation: "Kalipto · Cambodia",
  },
} as const;

export const aboutCopy = {
  en: {
    eyebrow: "I · Biography",
    titleBefore: "About",
    titleAccent: "Van Sokunvisal",
    subtitle:
      "Background, engineering discipline, and the security practice behind my work.",
    p1Before: "My name is",
    p1Mid: "(known online as",
    p1After:
      "). Based in Cambodia, I work across cybersecurity, artificial intelligence, and workflow automation.",
    p2:
      "My work sits where security testing meets engineering: probing web applications and APIs for real weaknesses, hardening what I find, and building the dependable services and automation that keep those defenses running every day.",
    values: [
      {
        title: "Curious",
        body: "I like understanding how things work underneath, not just how to use them.",
      },
      {
        title: "Self-driven",
        body: "Most of what I know came from choosing a problem and working through it.",
      },
      {
        title: "Always learning",
        body: "There is a new topic in progress at any given time, and notes to go with it.",
      },
      {
        title: "Detail-oriented",
        body: "Small details decide whether software is secure, correct and pleasant to use.",
      },
      {
        title: "Reliable",
        body: "I would rather scope something honestly and finish it than over-promise.",
      },
      {
        title: "Practical",
        body: "I build things meant to be used, then keep refining them.",
      },
    ],
  },
} as const;

export const memoriesCopy = {
  en: {
    eyebrow: "II · Personal Archive",
    titleBefore: "Solitary",
    titleAccent: "Memories",
    subtitle:
      "My path alone from 2021 to 2026: starting on one old phone, through doubt and cybersecurity setbacks, back into focused engineering.",
    epigraph:
      "Groups fade and chapters close, while the work you keep building on your own remains.",
    filters: {
      All: "All",
      Cybersecurity: "Cybersecurity",
      Engineering: "Engineering",
      Reflections: "Reflections",
    } satisfies Record<"All" | MemoryCategory, string>,
    recordBtn: "Record a Memory",
    closeComposerBtn: "Close Composer",
    composerTitle: "Add a Personal Memory",
    composerDesc:
      "Saved locally in your browser so you can draft and preview your own memories live.",
    fieldTitle: "Memory Title *",
    fieldTitlePlaceholder: "e.g., First security lesson learned",
    fieldPeriod: "Year / Era",
    fieldPeriodPlaceholder: "e.g., 2024 · Phnom Penh",
    fieldCategory: "Category",
    fieldReflection: "Takeaway Quote (optional)",
    fieldReflectionPlaceholder: "What this moment taught me...",
    fieldSummary: "Story / Description *",
    fieldSummaryPlaceholder: "Write what happened and why this memory matters...",
    cancel: "Cancel",
    save: "Save to Archive",
    deleteBtn: "Delete",
    readDossier: "Read dossier",
    prev: "Previous",
    next: "Next",
  },
} as const;

export const sponsorsCopy = {
  en: {
    eyebrow: "III · Patrons & Gratitude",
    titleBefore: "People Who",
    titleAccent: "Stood By Me",
    subtitle:
      "Even when I walk alone today, I never forget the four friends and patrons who backed me with $1,*** to buy my desktop PC, an All-in-One PC, a laptop, and work support.",
    items: {
      "sponsor-the-dark-user": {
        name: "The Dark User",
        role: "Desktop Patron · Friend from Japan",
        contribution: "Sponsored $1,*** to help me buy a Desktop PC",
        note: "My friend from Japan who sent $1,*** so I could buy a proper desktop computer and study beyond the limits of an old phone.",
        highlights: ["$1,*** Desktop Support", "From Japan", "Telegram @kingu7"],
      },
      "sponsor-anonymous-aio": {
        name: "Anonymous Patron",
        role: "All-in-One PC Patron · Account Lost",
        contribution: "Sponsored my All-in-One PC",
        note: "A second anonymous friend whose account I later lost access to. He gifted me an All-in-One Desktop PC and remains one of the kindest people who helped me.",
        highlights: ["All-in-One PC", "Anonymous", "Account Forgotten"],
      },
      "sponsor-poun-sokha": {
        name: "Poun Sokha",
        role: "Laptop Sponsor & Supporter",
        contribution: "Sponsored my laptop and supported my growth",
        note: "Gave me the laptop I needed to move forward beyond mobile limitations and consistently stood by me when I needed real tools to build and study.",
        highlights: [
          "Laptop Sponsor",
          "Telegram @Poun_Sokha",
          "Hardware Support",
        ],
      },
      "sponsor-mj-spiderhand": {
        name: "M.J Spiderhand",
        role: "Work & Financial Supporter",
        contribution: "Provided work opportunities and financial support",
        note: "Stood behind me with real work and money when things were hardest. I remain grateful to him for helping me keep going.",
        highlights: [
          "Work Opportunities",
          "Financial Support",
          "Telegram @m_j_spiderhand",
        ],
      },
    },
  },
} as const;

export const skillsCopy = {
  en: {
    eyebrow: "IV · Cyber & Technical Skills",
    titleBefore: "Cybersecurity & engineering",
    titleAccent: "capabilities",
    subtitle:
      "Grouped by discipline. Select any area below to inspect its workflow.",
    allDisciplines: "All Disciplines",
    spotlightPrefix: "Spotlight ·",
    showAll: "Show all",
    primaryBadge: "Primary",
    cyberSadQuote:
      "Security is root-cause work: every failed test and dead end becomes diagnostic material that sharpens the fundamentals.",
    categoryTitles: {
      Cybersecurity: "Cybersecurity",
      "UX / UI Design": "UX / UI Design",
      "Artificial Intelligence": "Artificial Intelligence",
      Development: "Development",
      "Cloud & DevOps": "Cloud & DevOps",
    } as Record<string, string>,
    disciplineNotes: {
      Cybersecurity:
        "Hands-on web and API security testing with a root-cause discipline: map trust boundaries and authentication flows, validate every input, trace each finding to the weakness underneath, and verify the fix — the rigor bug bounty work demands, applied methodically.",
      "UX / UI Design":
        "Structuring editorial hierarchy, responsive grids, accessible contrast, and purposeful motion so complex systems feel intuitive and calm.",
      "Artificial Intelligence":
        "Building tool-calling AI agents, prompt & safety testing workflows, retrieval pipelines (RAG), and local LLM tools tuned for reliability.",
      Development:
        "End-to-end engineering in Python, TypeScript, FastAPI, Next.js, and React with strict typing and clean boundaries.",
      "Cloud & DevOps":
        "Shipping containerized workloads with Docker, Linux hardening, Nginx reverse proxies, PostgreSQL, Redis, and GitHub Actions.",
    } as Record<string, string>,
  },
} as const;

export const focusCopy = {
  en: {
    eyebrow: "V · Active Practice",
    titleBefore: "What I'm learning and",
    titleAccent: "building with",
    subtitle:
      "The areas I'm actively working through right now. This changes as my focus does.",
    areas: {} as Record<string, { title: string; body: string }>,
  },
} as const;

export const methodologyCopy = {
  en: {
    eyebrow: "VI · Methodology",
    titleBefore: "Principles &",
    titleAccent: "working discipline",
    subtitle:
      "How security research, interface design, and honest engineering guide my daily work.",
    principleLabel: "Principle",
    dossierHeader: "Printable Profile · Van Sokunvisal (Kalipto)",
    dossierBody:
      "This page includes print formatting so you can save a clean copy or PDF directly from your browser.",
    printBtn: "Print / Save PDF Bio",
    talkBtn: "Start a Conversation",
    principles: [
      {
        code: "01",
        title: "Threat & Boundary Modeling",
        summary:
          "Before testing or writing code, map trust boundaries, authentication flows, and state transitions carefully instead of relying on guesswork.",
        evidence: ["Auth Flows", "API Surface", "Input Validation"],
      },
      {
        code: "02",
        title: "Root-Cause Failure Analysis",
        summary:
          "Every bug bounty setback and dead end becomes diagnostic material: trace why an assumption broke, document the gap, and strengthen fundamentals.",
        evidence: ["Bug Bounty Lessons", "Post-Mortems", "Verification"],
      },
      {
        code: "03",
        title: "Clear Editorial UX / UI",
        summary:
          "Interfaces should communicate hierarchy, contrast, and intent immediately, using clean typography and restrained motion rather than visual noise.",
        evidence: ["WCAG AA Contrast", "Design Systems", "Responsive Grids"],
      },
      {
        code: "04",
        title: "Verified, Reproducible Work",
        summary:
          "Preventive checks, clear records, typed APIs, and repeatable automation guide every production release — verify first, then ship.",
        evidence: ["Preventive Checks", "Typed APIs", "Reproducible Builds"],
      },
    ],
  },
} as const;

export const stackCopy = {
  en: {
    eyebrow: "VII · Technical Stack",
    titleBefore: "Tools chosen for",
    titleAccent: "real work",
    subtitle:
      "A focused, dependable stack for building secure and useful products.",
  },
} as const;

export const contactCopy = {
  en: {
    eyebrow: "VIII · Correspondence",
    titleBefore: "Get in",
    titleAccent: "touch",
    subtitle:
      "Happy to talk about security, AI, automation, or just to compare notes on something you're learning.",
    directChannels: "Direct channels",
    locationHeading: "Location",
    locationValue: "Cambodia",
    locationNote:
      "Working remotely across time zones. Telegram is usually the quickest way to reach me.",
    sendMessageHeading: "Send a message",
    form: {
      name: "Name",
      namePlaceholder: "Your name",
      email: "Email",
      emailPlaceholder: "you@example.com",
      subject: "Subject",
      subjectPlaceholder: "What is this about?",
      message: "Message",
      messagePlaceholder: "Tell me what you're working on.",
      sendBtn: "Send message",
      sendingBtn: "Sending…",
      privacyNote: "Your details are only used to reply to this message.",
      thankYou: "Thank you",
      sendAnother: "Send another message",
      minSuffix: "minimum.",
      characters: "characters,",
    },
  },
} as const;
