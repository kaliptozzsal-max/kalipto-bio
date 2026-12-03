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
      "Personal site and archive of Van Sokunvisal (Kalipto). Cybersecurity, UX/UI design, AI, automation, and clinical engineering in Cambodia.",
    footerLine1: "Personal Bio & Archive of Van Sokunvisal (Kalipto)",
    footerLine2: "kaliptosal.com · Cambodia",
    copyright: "© {year} Van Sokunvisal. All rights reserved.",
  },
  km: {
    About: "អំពីខ្ញុំ",
    Archive: "អនុស្សាវរីយ៍",
    Patrons: "អ្នកឧបត្ថម្ភ",
    Skills: "ជំនាញ",
    Practice: "ការសិក្សា",
    Methodology: "គោលការណ៍",
    Stack: "បច្ចេកវិទ្យា",
    Notes: "កំណត់ត្រា",
    Contact: "ទំនាក់ទំនង",
    cta: "ទាក់ទងមកខ្ញុំ",
    elsewhere: "បណ្ដាញផ្សេងទៀត",
    sections: "ផ្នែកនានា",
    index: "តំណភ្ជាប់បន្ថែម",
    correspondence: "បណ្ដាញទំនាក់ទំនង",
    openSource: "កូដបើកចំហ (Open Source)",
    devTools: "ឧបករណ៍អ្នកអភិវឌ្ឍន៍",
    backToTop: "ត្រឡប់ទៅខាងលើ ↑",
    footerSummary:
      "បណ្ណសារផ្ទាល់ខ្លួនរបស់ វណ្ណ សុគន្ធវិសាល (Kalipto)។ សន្តិសុខសាយប័រ ការរចនា UX/UI បញ្ញាសិប្បនិម្មិត ស្វ័យប្រវត្តិកម្ម និងវិស្វកម្មវេជ្ជសាស្ត្រនៅកម្ពុជា។",
    footerLine1: "ជីវប្រវត្តិ និងបណ្ណសារផ្ទាល់ខ្លួនរបស់ វណ្ណ សុគន្ធវិសាល (Kalipto)",
    footerLine2: "kaliptosal.com · កម្ពុជា",
    copyright: "© {year} វណ្ណ សុគន្ធវិសាល។ រក្សាសិទ្ធិគ្រប់យ៉ាង។",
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
      "Clinical Engineering",
    ],
    bio: "Cybersecurity researcher and builder working across web & API security, UX/UI architecture, applied AI, workflow automation, and clinical engineering in Cambodia.",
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
  km: {
    badge: "ជីវប្រវត្តិផ្ទាល់ខ្លួន · Kalipto",
    name: "វណ្ណ សុគន្ធវិសាល",
    subtitlePrefix: "ត្រូវបានគេស្គាល់ជា",
    subtitleSuffix:
      "អ្នកកសាងប្រព័ន្ធសុវត្ថិភាព និងបច្ចេកវិទ្យាសម្រាប់ដោះស្រាយបញ្ហាពិតប្រាកដ។",
    practicePrefix: "ជំនាញ",
    roles: [
      "អ្នកស្រាវជ្រាវសន្តិសុខសាយប័រ",
      "អ្នករចនា UX / UI",
      "អ្នកអភិវឌ្ឍន៍ AI",
      "វិស្វករស្វ័យប្រវត្តិកម្ម",
      "វិស្វកម្មវេជ្ជសាស្ត្រ",
    ],
    bio: "អ្នកស្រាវជ្រាវសន្តិសុខសាយប័រ និងអ្នកបង្កើតប្រព័ន្ធ ដែលធ្វើការលើផ្នែកសុវត្ថិភាព Web & API ការរចនា UX/UI បញ្ញាសិប្បនិម្មិត ស្វ័យប្រវត្តិកម្ម និងវិស្វកម្មឧបករណ៍ពេទ្យនៅប្រទេសកម្ពុជា។",
    dossier: [
      { label: "ឈ្មោះពិត", value: "វណ្ណ សុគន្ធវិសាល" },
      { label: "ឈ្មោះហៅ", value: "Kalipto" },
      { label: "គេហទំព័រ", value: "kaliptosal.com" },
      { label: "ទីតាំង", value: "កម្ពុជា" },
    ],
    ctaPrimary: "មើលជំនាញ",
    ctaSecondary: "អនុស្សាវរីយ៍ផ្ទាល់ខ្លួន",
    locationText: "កម្ពុជា · 11.5564° N, 104.9282° E",
    principlesLink: "មើលគោលការណ៍ និងប្រវត្តិរូប →",
    plateTag: "បន្ទះទី I",
    plateLocation: "Kalipto · កម្ពុជា",
  },
} as const;

export const aboutCopy = {
  en: {
    eyebrow: "I · Biography",
    titleBefore: "About",
    titleAccent: "Van Sokunvisal",
    subtitle:
      "Background, engineering discipline, and the principles behind my work.",
    p1Before: "My name is",
    p1Mid: "(known online as",
    p1After:
      "). Based in Cambodia, I work across cybersecurity, artificial intelligence, workflow automation, and clinical engineering.",
    p2: "I study how systems fail and how to harden them, from web and API security testing to dependable backend services, developer utilities, and practical software for healthcare technology.",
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
  km: {
    eyebrow: "I · ជីវប្រវត្តិ",
    titleBefore: "អំពី",
    titleAccent: "វណ្ណ សុគន្ធវិសាល",
    subtitle:
      "ប្រវត្តិសង្ខេប វិន័យវិស្វកម្ម និងគោលការណ៍នៅពីក្រោយការងាររបស់ខ្ញុំ។",
    p1Before: "ខ្ញុំបាទឈ្មោះ",
    p1Mid: "(ស្គាល់លើបណ្ដាញជា",
    p1After:
      ")។ រស់នៅ និងធ្វើការនៅប្រទេសកម្ពុជា លើផ្នែកសន្តិសុខសាយប័រ បញ្ញាសិប្បនិម្មិត ស្វ័យប្រវត្តិកម្ម និងវិស្វកម្មវេជ្ជសាស្ត្រ។",
    p2: "ខ្ញុំចូលចិត្តសិក្សាពីរបៀបដែលប្រព័ន្ធងាយរងគ្រោះ និងវិធីពង្រឹងសុវត្ថិភាពវាឡើងវិញ ចាប់ពីការសិក្សាសុវត្ថិភាព Web & API រហូតដល់ការអភិវឌ្ឍសេវាកម្ម Backend ឧបករណ៍សម្រាប់អ្នកសរសេរកូដ និងដំណោះស្រាយបច្ចេកវិទ្យាសម្រាប់វិស័យសុខាភិបាល។",
    values: [
      {
        title: "ចង់ដឹងចង់យល់",
        body: "ខ្ញុំចូលចិត្តស្វែងយល់ពីដំណើរការខាងក្នុងពិតប្រាកដ មិនមែនត្រឹមតែប្រើប្រាស់ឡើយ។",
      },
      {
        title: "ជំរុញដោយខ្លួនឯង",
        body: "ចំណេះដឹងភាគច្រើនរបស់ខ្ញុំបានមកពីការរើសបញ្ហាជាក់ស្ដែងមកដោះស្រាយដោយផ្ទាល់។",
      },
      {
        title: "រៀនសូត្រជានិច្ច",
        body: "តែងតែមានប្រធានបទថ្មីដែលកំពុងសិក្សា និងកំណត់ត្រាសម្រាប់ទុករំលឹកឡើងវិញ។",
      },
      {
        title: "យកចិត្តទុកដាក់លម្អិត",
        body: "ចំណុចតូចតាចជាអ្នកកំណត់ថាតើកម្មវិធីមានសុវត្ថិភាព ត្រឹមត្រូវ និងងាយស្រួលប្រើឬអត់។",
      },
      {
        title: "គួរឱ្យទុកចិត្ត",
        body: "សុខចិត្តកំណត់វិសាលភាពឱ្យច្បាស់លាស់ និងធ្វើឱ្យចប់ ប្រសើរជាងសន្យាហួសហេតុ។",
      },
      {
        title: "អនុវត្តជាក់ស្ដែង",
        body: "ខ្ញុំបង្កើតអ្វីដែលអាចប្រើបានពិត និងកែលម្អវាបន្តបន្ទាប់។",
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
  km: {
    eyebrow: "II · បណ្ណសារផ្ទាល់ខ្លួន",
    titleBefore: "អនុស្សាវរីយ៍",
    titleAccent: "ក្នុងភាពឯកោ",
    subtitle:
      "ដំណើរជីវិតស្ងប់ស្ងាត់តែម្នាក់ឯងពីឆ្នាំ ២០២១ ដល់ ២០២៦ ចាប់ផ្ដើមពីទូរស័ព្ទចាស់មួយ ឆ្លងកាត់ការបាក់ទឹកចិត្ត និងការបរាជ័យលើផ្លូវសាយប័រ។",
    epigraph:
      "ក្រុម និងជំពូកចាស់ៗតែងតែរសាត់ទៅ អ្វីដែលនៅសល់គឺការងារស្ងៀមស្ងាត់ដែលអ្នកបន្តកសាងនៅពេលឈរតែម្នាក់ឯង។",
    filters: {
      All: "ទាំងអស់",
      Cybersecurity: "សន្តិសុខសាយប័រ",
      Engineering: "វិស្វកម្ម",
      Reflections: "គតិ និងអារម្មណ៍",
    } satisfies Record<"All" | MemoryCategory, string>,
    recordBtn: "កត់ត្រាអនុស្សាវរីយ៍",
    closeComposerBtn: "បិទផ្ទាំងសរសេរ",
    composerTitle: "បន្ថែមអនុស្សាវរីយ៍ថ្មី",
    composerDesc:
      "រក្សាទុកក្នុងកម្មវិធីរុករកផ្ទាល់ខ្លួនរបស់អ្នក ដើម្បីអាចសាកល្បងសរសេរ និងមើលជាក់ស្ដែង។",
    fieldTitle: "ចំណងជើងអនុស្សាវរីយ៍ *",
    fieldTitlePlaceholder: "ឧទាហរណ៍៖ មេរៀនសន្តិសុខដំបូងដែលបានរៀន",
    fieldPeriod: "ឆ្នាំ / សម័យកាល",
    fieldPeriodPlaceholder: "ឧទាហរណ៍៖ ២០២៤ · ភ្នំពេញ",
    fieldCategory: "ប្រភេទ",
    fieldReflection: "ពាក្យរំលឹកខ្លី (ស្រេចចិត្ត)",
    fieldReflectionPlaceholder: "អ្វីដែលពេលវេលានេះបានបង្រៀនខ្ញុំ...",
    fieldSummary: "សាច់រឿង / ការពិពណ៌នា *",
    fieldSummaryPlaceholder:
      "សរសេរពីអ្វីដែលបានកើតឡើង និងមូលហេតុដែលអនុស្សាវរីយ៍នេះសំខាន់...",
    cancel: "បោះបង់",
    save: "រក្សាទុកក្នុងបណ្ណសារ",
    deleteBtn: "លុប",
    readDossier: "អានលម្អិត",
    prev: "មុន",
    next: "បន្ទាប់",
  },
} as const;

export const memoryEntriesKm: Record<
  string,
  {
    chapter: string;
    period: string;
    title: string;
    summary: string;
    reflection: string;
    highlights: readonly string[];
  }
> = {
  "old-phone-2021": {
    chapter: "ជំពូកទី I · ការចាប់ផ្ដើម",
    period: "២០២១ · ទូរស័ព្ទចាស់មួយ",
    title: "២០២១: ចាប់ផ្ដើមរៀនតែម្នាក់ឯងលើទូរស័ព្ទចាស់មួយ",
    summary:
      "ខ្ញុំបានចាប់ផ្ដើមសិក្សាបច្ចេកវិទ្យា និងសន្តិសុខនៅឆ្នាំ ២០២១ ដោយមានត្រឹមតែទូរស័ព្ទចាស់មួយគ្រឿង អានឯកសារទាំងយប់លើអេក្រង់តូច ដោយគ្មានកុំព្យូទ័រ ឬគ្រូបង្ហាត់នៅក្បែរឡើយ។",
    reflection:
      "ចាប់ផ្តើមសិក្សាដំបូងដោយទូរស័ព្ទចាស់មួយ: ការរៀនតែម្នាក់ឯងបានបង្រៀនខ្ញុំឱ្យចេះអត់ធ្មត់ ទោះឧបករណ៍ក្នុងដៃមិនទាន់គ្រប់គ្រាន់ក៏ដោយ។",
    highlights: ["២០២១", "ស្វ័យសិក្សា", "ទូរស័ព្ទចាស់"],
  },
  "quiet-pause-2022-2023": {
    chapter: "ជំពូកទី II · ភាពស្ទាក់ស្ទើរ",
    period: "២០២២ – ២០២៣ · ផ្អាកការសិក្សា",
    title: "២០២២–២០២៣: ឈប់សិក្សាក្នុងភាពស្ងៀមស្ងាត់",
    summary:
      "ចន្លោះឆ្នាំ ២០២២ ដល់ ២០២៣ ខ្ញុំបានឈប់សិក្សាទាំងស្រុង។ ការដើរតែម្នាក់ឯងធ្វើឱ្យគ្រប់ម៉ោងដែលប្រឹងប្រែងហាក់ដូចជាគ្មានប្រយោជន៍ និងគ្មានទិសដៅ។",
    reflection:
      "ឈប់សិក្សាព្រោះគិតថាគ្មានបានប្រយោជន៍: ការឈប់សម្រាកនោះធ្ងន់ធ្ងរ ប៉ុន្តែភាពស្ងៀមស្ងាត់បានបង្ហាញថា ខ្ញុំនៅតែមិនអាចបោះបង់បច្ចេកវិទ្យាចោលបានទេ។",
    highlights: ["២០២២–២០២៣", "ផ្អាកមួយរយៈ", "ការគិតពិចារណា"],
  },
  "return-hardware-2024-2025": {
    chapter: "ជំពូកទី III · ការត្រឡប់មកវិញ",
    period: "២០២៤ – ២០២៥ · កសាងឡើងវិញ",
    title: "២០២៤–២០២៥: ត្រឡប់មកវិញ រៀន Web & AI និងទទួលបានកុំព្យូទ័រពិត",
    summary:
      "នៅឆ្នាំ ២០២៤–២០២៥ ខ្ញុំបានត្រឡប់មកវិញជាមួយភាពម៉ឺងម៉ាត់ជាងមុន សិក្សា SQL និងប្រព័ន្ធ Web ស្វែងយល់ពីសុវត្ថិភាព AI Prompt និងផ្លាស់ប្ដូរពីទូរស័ព្ទចាស់ ដោយសារអ្នកឧបត្ថម្ភបួនរូបដែលជួយថវិកា $1,*** ទិញ Desktop PC, All-in-One PC, Laptop និងការងារ។",
    reflection:
      "ទោះបីសព្វថ្ងៃខ្ញុំដើរភាគច្រើនតែម្នាក់ឯង ក៏ខ្ញុំនៅតែចងចាំគុណរបស់ @kingu7 (The Dark User ពីជប៉ុន) មិត្តអនាមិកដែលបាត់គណនីដែលឱ្យ All-in-One PC, @Poun_Sokha និង @m_j_spiderhand ជានិច្ច។",
    highlights: ["២០២៤–២០២៥", "សិក្សា SQL & Web", "សាកល្បង AI Prompt"],
  },
  "bug-bounty-setbacks": {
    chapter: "ជំពូកទី IV · មេរៀនឈឺចាប់",
    period: "សន្តិសុខសាយប័រ · ការបរាជ័យ",
    title: "ការដួលរលំលើផ្លូវសន្តិសុខសាយប័រ: ប្រឈមនឹងការបរាជ័យតែម្នាក់ឯង",
    summary:
      "ដំណើរសន្តិសុខសាយប័ររបស់ខ្ញុំមិនមែនជារឿងជោគជ័យងាយៗឡើយ។ ខ្ញុំបានបរាជ័យឆ្លងកាត់យប់ជ្រៅជាច្រើនក្នុងការស្វែងរក Bug Bounty និងការសាកល្បងសុវត្ថិភាព ដោយជួបតែផ្លូវទាល់ និងការបាក់ទឹកចិត្តតែម្នាក់ឯង។",
    reflection:
      "គួរឱ្យសោកស្ដាយ ខ្ញុំបានបរាជ័យលើវិស័យសន្តិសុខសាយប័រច្រើនជាងជោគជ័យ។ ការទទួលរងភាពខកចិត្តតែម្នាក់ឯងពិតជាឈឺចាប់ ប៉ុន្តែវាបានបង្ខំឱ្យខ្ញុំបោះបង់ផ្លូវកាត់ ហើយត្រឡប់មកកសាងគ្រឹះ Web, API និង Root-Cause ពីដំបូងឡើងវិញ។",
    highlights: ["បរាជ័យសាយប័រ", "បរាជ័យ Bug Bounty", "កសាងឡើងវិញតែម្នាក់ឯង"],
  },
  "walking-alone-2026": {
    chapter: "ជំពូកទី V · ភាពឯកោ",
    period: "២០២៦ · ដើរតែម្នាក់ឯង",
    title: "២០២៦: ឈរតែម្នាក់ឯងជាមួយជំនាញថ្មីៗ",
    summary:
      "ក្រុមចាស់ៗបានរំសាយ ហើយសំឡេងរំខានក៏ស្ងាត់ទៅ។ សព្វថ្ងៃខ្ញុំដើរទៅមុខភាគច្រើនតែម្នាក់ឯងនៅកម្ពុជាក្រោមឈ្មោះពិត វណ្ណ សុគន្ធវិសាល (Kalipto) ដោយកសាងឡើងវិញលើសន្តិសុខការពារ UX/UI, AI និងវិស្វកម្ម។",
    reflection:
      "គួរឱ្យសោកស្ដាយដែលខ្ញុំត្រូវដើរផ្លូវនេះភាគច្រើនតែម្នាក់ឯង ប៉ុន្តែភាពឯកោក៏មានន័យថា ស្នាដៃ មេរៀន និងអ្វីដែលខ្ញុំបង្កើតក្នុងឆ្នាំ ២០២៦ គឺជារបស់ខ្ញុំពិតប្រាកដ។",
    highlights: ["កសាងឡើងវិញ ២០២៦", "ដើរតែម្នាក់ឯង", "កម្ពុជា"],
  },
};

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
  km: {
    eyebrow: "III · អ្នកឧបត្ថម្ភ និងការដឹងគុណ",
    titleBefore: "មនុស្សដែលធ្លាប់",
    titleAccent: "ឈរនៅខាងខ្ញុំ",
    subtitle:
      "ទោះបីសព្វថ្ងៃខ្ញុំដើរតែម្នាក់ឯង ក៏ខ្ញុំមិនដែលភ្លេចមិត្តភក្តិ និងអ្នកឧបត្ថម្ភទាំងបួនរូប ដែលជួយថវិកា $1,*** ទិញ Desktop PC, ជួយ All-in-One PC, ជួយ Laptop និងផ្ដល់ការងារដល់ខ្ញុំឡើយ។",
    items: {
      "sponsor-the-dark-user": {
        name: "The Dark User",
        role: "អ្នកឧបត្ថម្ភ Desktop · មិត្តភក្តិពីប្រទេសជប៉ុន",
        contribution: "ឧបត្ថម្ភថវិកា $1,*** ដើម្បីទិញកុំព្យូទ័រ Desktop",
        note: "មិត្តភក្តិរបស់ខ្ញុំមកពីប្រទេសជប៉ុន ដែលបានឧបត្ថម្ភថវិកា $1,*** ឱ្យខ្ញុំទិញកុំព្យូទ័រ Desktop ដើម្បីអាចសិក្សា និងធ្វើការហួសពីកម្រិតទូរស័ព្ទចាស់។",
        highlights: ["ថវិកា Desktop $1,***", "មកពីប្រទេសជប៉ុន", "Telegram @kingu7"],
      },
      "sponsor-anonymous-aio": {
        name: "អ្នកឧបត្ថម្ភអនាមិក",
        role: "ម្ចាស់ជំនួយ All-in-One PC · បាត់គណនី",
        contribution: "ឧបត្ថម្ភកុំព្យូទ័រ All-in-One PC ដល់ខ្ញុំ",
        note: "មិត្តភក្តិអនាមិកម្នាក់ទៀតដែលខ្ញុំភ្លេច និងបាត់គណនីទាក់ទង។ គាត់បានផ្ដល់កុំព្យូទ័រ All-in-One PC ដល់ខ្ញុំ ហើយជាមនុស្សល្អបំផុតម្នាក់ដែលធ្លាប់ជួយខ្ញុំ។",
        highlights: ["All-in-One PC", "អនាមិក", "បាត់គណនីទាក់ទង"],
      },
      "sponsor-poun-sokha": {
        name: "ពួន សុខា (Poun Sokha)",
        role: "អ្នកឧបត្ថម្ភ Laptop និងគាំទ្រការសិក្សា",
        contribution: "ឧបត្ថម្ភ Laptop និងជួយគាំទ្រដំណើររីកចម្រើនរបស់ខ្ញុំ",
        note: "បានផ្ដល់ Laptop ដែលខ្ញុំត្រូវការដើម្បីបន្តរៀនសូត្រ និងតែងតែជួយគាំទ្រនៅពេលខ្ញុំត្រូវការឧបករណ៍ពិតប្រាកដសម្រាប់ការងារ។",
        highlights: ["ឧបត្ថម្ភ Laptop", "Telegram @Poun_Sokha", "ជំនួយឧបករណ៍"],
      },
      "sponsor-mj-spiderhand": {
        name: "M.J Spiderhand",
        role: "អ្នកផ្ដល់ការងារ និងជំនួយថវិកា",
        contribution: "ផ្ដល់ឱកាសការងារ និងជួយឧបត្ថម្ភថវិកា",
        note: "តែងតែឈរនៅពីក្រោយជួយផ្ដល់ការងារ និងថវិកាដល់ខ្ញុំនៅពេលជួបការលំបាកបំផុត ជាមនុស្សម្នាក់ដែលខ្ញុំដឹងគុណជានិច្ច។",
        highlights: ["ផ្ដល់ការងារ", "ជំនួយថវិកា", "Telegram @m_j_spiderhand"],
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
      "I failed on my cybersecurity path more times than I succeeded, carrying those quiet losses alone while rebuilding from root causes.",
    categoryTitles: {
      Cybersecurity: "Cybersecurity",
      "UX / UI Design": "UX / UI Design",
      "Artificial Intelligence": "Artificial Intelligence",
      Development: "Development",
      "Cloud & DevOps": "Cloud & DevOps",
      "Medical Engineering": "Medical Engineering",
    } as Record<string, string>,
    disciplineNotes: {
      Cybersecurity:
        "Honestly, I failed on my cybersecurity path, especially in bug bounty and late-night testing, carrying those disappointments alone. Those losses pushed me back into deep web, API, and root-cause fundamentals.",
      "UX / UI Design":
        "Structuring editorial hierarchy, responsive grids, accessible contrast, and purposeful motion so complex systems feel intuitive and calm.",
      "Artificial Intelligence":
        "Building tool-calling AI agents, prompt & safety testing workflows, retrieval pipelines (RAG), and local LLM tools tuned for reliability.",
      Development:
        "End-to-end engineering in Python, TypeScript, FastAPI, Next.js, and React with strict typing and clean boundaries.",
      "Cloud & DevOps":
        "Shipping containerized workloads with Docker, Linux hardening, Nginx reverse proxies, PostgreSQL, Redis, and GitHub Actions.",
      "Medical Engineering":
        "Applying preventive maintenance discipline and equipment reliability habits from clinical engineering into software systems.",
    } as Record<string, string>,
  },
  km: {
    eyebrow: "IV · ជំនាញសាយប័រ និងបច្ចេកទេស",
    titleBefore: "សមត្ថភាព",
    titleAccent: "សន្តិសុខសាយប័រ និងវិស្វកម្ម",
    subtitle:
      "ចែកជាផ្នែកៗដោយគ្មានពិន្ទុបំផ្លើស។ ចុចលើផ្នែកណាមួយខាងក្រោមដើម្បីមើលព័ត៌មានលម្អិត។",
    allDisciplines: "គ្រប់ផ្នែកទាំងអស់",
    spotlightPrefix: "ផ្ដោតលើ ·",
    showAll: "បង្ហាញទាំងអស់",
    primaryBadge: "ចម្បង",
    cyberSadQuote:
      "ខ្ញុំបានបរាជ័យលើផ្លូវសន្តិសុខសាយប័រច្រើនដងជាងជោគជ័យ ហើយរែកពន់ភាពបរាជ័យទាំងនោះតែម្នាក់ឯង ដើម្បីកសាងគ្រឹះឡើងវិញ។",
    categoryTitles: {
      Cybersecurity: "សន្តិសុខសាយប័រ (Cybersecurity)",
      "UX / UI Design": "ការរចនា UX / UI",
      "Artificial Intelligence": "បញ្ញាសិប្បនិម្មិត (AI)",
      Development: "ការអភិវឌ្ឍន៍កម្មវិធី",
      "Cloud & DevOps": "ប្រព័ន្ធ Cloud & DevOps",
      "Medical Engineering": "វិស្វកម្មវេជ្ជសាស្ត្រ",
    } as Record<string, string>,
    disciplineNotes: {
      Cybersecurity:
        "និយាយដោយត្រង់ ខ្ញុំបានបរាជ័យលើវិស័យសន្តិសុខសាយប័រ ជាពិសេសលើ Bug Bounty និងការតេស្ដយប់ជ្រៅដោយឈរតែម្នាក់ឯង។ ការបរាជ័យទាំងនោះបានបង្ហាត់ខ្ញុំឱ្យត្រឡប់មកពង្រឹងគ្រឹះ Web, API និង Root-Cause វិញ។",
      "UX / UI Design":
        "រៀបចំរចនាសម្ព័ន្ធចំណងជើង ក្រឡាចត្រង្គ Responsive ពណ៌ដែលងាយអាន និងចលនាដែលមានន័យ ដើម្បីឱ្យកម្មវិធីស្មុគស្មាញមើលទៅស្ងប់ស្ងាត់ និងងាយប្រើ។",
      "Artificial Intelligence":
        "បង្កើត AI Agents ការធ្វើតេស្ដ Prompt & Safety ប្រព័ន្ធ RAG និងដំណើរការ Local LLMs ដែលគួរឱ្យទុកចិត្ត។",
      Development:
        "ការសរសេរកម្មវិធីពេញលេញជាមួយ Python, TypeScript, FastAPI, Next.js និង React ដោយរក្សាភាពត្រឹមត្រូវនៃ Type និងរចនាសម្ព័ន្ធស្អាត។",
      "Cloud & DevOps":
        "ដាក់ឱ្យដំណើរការជាមួយ Docker, Linux, Nginx, PostgreSQL, Redis និង GitHub Actions។",
      "Medical Engineering":
        "នាំយកវិន័យថែទាំបង្ការ និងសុវត្ថិភាពពីវិស្វកម្មឧបករណ៍ពេទ្យ មកអនុវត្តក្នុងប្រព័ន្ធសូហ្វវែរ។",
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
  km: {
    eyebrow: "V · ការអនុវត្តបច្ចុប្បន្ន",
    titleBefore: "អ្វីដែលខ្ញុំកំពុងរៀន និង",
    titleAccent: "កសាងឡើងវិញ",
    subtitle:
      "វិស័យដែលខ្ញុំកំពុងផ្ដោតអារម្មណ៍សិក្សា និងអនុវត្តដោយស្មោះត្រង់នៅពេលបច្ចុប្បន្ន។",
    areas: {
      security: {
        title: "សុវត្ថិភាព Web & API",
        body: "និយាយដោយត្រង់ ខ្ញុំបានបរាជ័យច្រើនក្នុងដំណើរសន្តិសុខសាយប័រដំបូង ជាពិសេសក្នុង Bug Bounty ដែលយប់ស្ងាត់ជាច្រើនបញ្ចប់ដោយគ្មានលទ្ធផល។ ការបរាជ័យទាំងនោះឈឺចាប់ ប៉ុន្តែវាបានបង្រៀនឱ្យខ្ញុំអត់ធ្មត់ និងត្រឡប់មកសិក្សាគ្រឹះ Root-Cause ឱ្យច្បាស់លាស់។",
      },
      ai: {
        title: "វិស្វកម្ម AI",
        body: "បង្កើតឧបករណ៍តូចៗដែលមានប្រយោជន៍ជាមួយ Language Models ដូចជា ការទាញយកទិន្នន័យពីឯកសារផ្ទាល់ខ្លួន (RAG) ការសាកល្បង Prompt & Safety និងការដំណើរការម៉ូដែលក្នុងម៉ាស៊ីនផ្ទាល់។",
      },
      automation: {
        title: "ស្វ័យប្រវត្តិកម្ម (Automation)",
        body: "ជំនួសការងារដែលធ្វើដោយដៃដដែលៗ ដោយបង្កើតជាស្គ្រីប Python និង GitHub Actions សម្រាប់ការ Build, Test និង Deploy ដោយស្វ័យប្រវត្តិ។",
      },
      engineering: {
        title: "ការអភិវឌ្ឍន៍ Full Stack",
        body: "ពង្រឹងសមត្ថភាពកសាងប្រព័ន្ធពីដើមដល់ចប់៖ API ដែលមាន Type ច្បាស់លាស់ រចនាសម្ព័ន្ធទិន្នន័យសមស្រប និងផ្ទាំង UI លឿនងាយប្រើលើទូរស័ព្ទ និងកុំព្យូទ័រ។",
      },
      infrastructure: {
        title: "ហេដ្ឋារចនាសម្ព័ន្ធ និងការ Deploy",
        body: "រៀនគ្រប់គ្រងអ្វីដែលខ្លួនឯងបង្កើត៖ ប្រើ Docker, រៀបចំ Nginx, Deploy លើ VPS និងយល់ពីភាពខ្លាំងរបស់ PostgreSQL និង Redis។",
      },
      clinical: {
        title: "វិស្វកម្មវេជ្ជសាស្ត្រ (Clinical)",
        body: "ផ្នែកដែលទាមទារវិន័យខ្ពស់បំផុត។ ធ្វើការជាមួយការថែទាំ និងគ្រប់គ្រងឧបករណ៍ពេទ្យ ព្រមទាំងស្វែងរកវិធីប្រើប្រាស់សូហ្វវែរដើម្បីកាត់បន្ថយកំហុសដោយដៃ។",
      },
    },
  },
} as const;

export const methodologyCopy = {
  en: {
    eyebrow: "VI · Methodology",
    titleBefore: "Principles &",
    titleAccent: "working discipline",
    subtitle:
      "How security research, interface design, and clinical reliability guide my daily work.",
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
        title: "Clinical-Grade Discipline",
        summary:
          "Habits formed around medical equipment maintenance, preventive checks, clear records, and repeatable automation guide every production release.",
        evidence: ["Preventive Checks", "Typed APIs", "Reproducible Builds"],
      },
    ],
  },
  km: {
    eyebrow: "VI · គោលការណ៍ការងារ",
    titleBefore: "គោលការណ៍ និង",
    titleAccent: "វិន័យប្រតិបត្តិ",
    subtitle:
      "របៀបដែលការស្រាវជ្រាវសុវត្ថិភាព ការរចនា UI និងវិន័យឧបករណ៍ពេទ្យបញ្ចូលគ្នាក្នុងការងារប្រចាំថ្ងៃ។",
    principleLabel: "គោលការណ៍",
    dossierHeader: "សំណុំឯកសារជីវប្រវត្តិ · វណ្ណ សុគន្ធវិសាល (Kalipto)",
    dossierBody:
      "គេហទំព័រនេះមានទម្រង់សម្រាប់បោះពុម្ពស្អាតស្រាប់ ដើម្បីឱ្យអ្នកអាចរក្សាទុកជា PDF ពីកម្មវិធីរុករកបានភ្លាម។",
    printBtn: "បោះពុម្ព / រក្សាទុកជា PDF",
    talkBtn: "ចាប់ផ្ដើមសន្ទនា",
    principles: [
      {
        code: "01",
        title: "ការវិភាគព្រំដែនសុវត្ថិភាព (Threat Modeling)",
        summary:
          "មុនពេលតេស្ដ ឬសរសេរកូដ ត្រូវគូសបញ្ជាក់ពីព្រំដែនទំនុកចិត្ត ប្រព័ន្ធផ្ទៀងផ្ទាត់សិទ្ធិ និងលំហូរទិន្នន័យឱ្យច្បាស់លាស់ ជំនួសការស្មាន។",
        evidence: ["លំហូរផ្ទៀងផ្ទាត់", "ផ្ទៃ API", "ការត្រួតពិនិត្យទិន្នន័យ"],
      },
      {
        code: "02",
        title: "ការវិភាគឫសគល់នៃភាពបរាជ័យ",
        summary:
          "គ្រប់ការបរាជ័យក្នុង Bug Bounty និងផ្លូវទាល់ទាំងអស់ក្លាយជាមេរៀនវិភាគ៖ រកមូលហេតុពិត កត់ត្រាចន្លោះខ្វះខាត និងពង្រឹងគ្រឹះឡើងវិញ។",
        evidence: ["មេរៀន Bug Bounty", "ការវិភាគក្រោយបញ្ហា", "ការផ្ទៀងផ្ទាត់"],
      },
      {
        code: "03",
        title: "ការរចនា UX / UI ស្ងប់ស្ងាត់ និងច្បាស់លាស់",
        summary:
          "ផ្ទាំងបង្ហាញត្រូវបង្ហាញលំដាប់ថ្នាក់ កម្រិតពណ៌ងាយអាន និងគោលបំណងច្បាស់ភ្លាមៗ ដោយប្រើអក្សរស្អាត និងចលនាមានន័យ។",
        evidence: ["កម្រិតពណ៌ WCAG AA", "ប្រព័ន្ធរចនា", "ក្រឡា Responsive"],
      },
      {
        code: "04",
        title: "វិន័យកម្រិតវិស្វកម្មវេជ្ជសាស្ត្រ",
        summary:
          "ទម្លាប់ពីការថែទាំឧបករណ៍ពេទ្យ ការត្រួតពិនិត្យបង្ការ កំណត់ត្រាច្បាស់លាស់ និងស្វ័យប្រវត្តិកម្ម ត្រូវបានប្រើលើរាល់ការ Deploy ពិត។",
        evidence: ["ការត្រួតពិនិត្យបង្ការ", "API មាន Type", "Build ទៀងទាត់"],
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
  km: {
    eyebrow: "VII · ប្រព័ន្ធបច្ចេកវិទ្យា",
    titleBefore: "ឧបករណ៍ជ្រើសរើសសម្រាប់",
    titleAccent: "ការងារពិត",
    subtitle:
      "បច្ចេកវិទ្យាដែលគួរឱ្យទុកចិត្តសម្រាប់កសាងផលិតផលសុវត្ថិភាព និងមានប្រយោជន៍។",
  },
} as const;

export const contactCopy = {
  en: {
    eyebrow: "VIII · Correspondence",
    titleBefore: "Get in",
    titleAccent: "touch",
    subtitle:
      "Happy to talk about security, AI, automation or clinical technology, or just to compare notes on something you're learning.",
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
  km: {
    eyebrow: "VIII · ទំនាក់ទំនង",
    titleBefore: "ទាក់ទង",
    titleAccent: "មកកាន់ខ្ញុំ",
    subtitle:
      "រីករាយនឹងពិភាក្សាអំពីសន្តិសុខសាយប័រ AI ស្វ័យប្រវត្តិកម្ម បច្ចេកវិទ្យាវេជ្ជសាស្ត្រ ឬការចែករំលែកបទពិសោធន៍សិក្សា។",
    directChannels: "បណ្ដាញទំនាក់ទំនងផ្ទាល់",
    locationHeading: "ទីតាំង",
    locationValue: "ប្រទេសកម្ពុជា",
    locationNote:
      "ធ្វើការពីចម្ងាយឆ្លងពេលវេលា។ Telegram គឺជាវិធីលឿនបំផុតក្នុងការទាក់ទងមកខ្ញុំ។",
    sendMessageHeading: "ផ្ញើសារដោយផ្ទាល់",
    form: {
      name: "ឈ្មោះ",
      namePlaceholder: "ឈ្មោះរបស់អ្នក",
      email: "អ៊ីមែល",
      emailPlaceholder: "you@example.com",
      subject: "ប្រធានបទ",
      subjectPlaceholder: "តើអ្នកចង់ទាក់ទងអំពីរឿងអ្វី?",
      message: "ខ្លឹមសារសារ",
      messagePlaceholder: "ប្រាប់ខ្ញុំពីអ្វីដែលអ្នកកំពុងធ្វើ...",
      sendBtn: "ផ្ញើសារ",
      sendingBtn: "កំពុងផ្ញើ…",
      privacyNote:
        "ព័ត៌មានរបស់អ្នកត្រូវបានប្រើសម្រាប់តែការឆ្លើយតបសារនេះប៉ុណ្ណោះ។",
      thankYou: "សូមអរគុណ",
      sendAnother: "ផ្ញើសារមួយទៀត",
      minSuffix: "យ៉ាងតិច។",
      characters: "តួអក្សរ,",
    },
  },
} as const;
