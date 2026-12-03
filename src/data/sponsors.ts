/**
 * Patrons and supporters who stood by Van Sokunvisal (Kalipto) with
 * desktop hardware, an All-in-One PC, a laptop, study support, and work.
 */

/**
 * Total patron support, masked to order of magnitude. The exact figure stays
 * private; every copy on the site quotes this one constant so the mask and
 * the text can never drift apart.
 */
export const SPONSOR_AMOUNT_MASKED = "$1,***";

export type SponsorMedia =
  | { kind: "image"; src: string; alt: string }
  | { kind: "video"; src: string; label: string }
  | { kind: "anonymous"; label: string }
  | { kind: "anonymousAio"; label: string };

export type SponsorEntry = {
  id: string;
  index: string;
  name: string;
  handle: string;
  telegramUrl: string | null;
  role: string;
  contribution: string;
  note: string;
  highlights: readonly string[];
  media: SponsorMedia;
};

export const sponsorEntries: readonly SponsorEntry[] = [
  {
    id: "sponsor-the-dark-user",
    index: "PATRON 01",
    name: "The Dark User",
    handle: "@kingu7",
    telegramUrl: "https://t.me/kingu7",
    role: "Desktop Patron · Friend from Japan",
    contribution: `Sponsored ${SPONSOR_AMOUNT_MASKED} to help me buy a Desktop PC`,
    note: `My friend from Japan who sent ${SPONSOR_AMOUNT_MASKED} so I could buy a proper desktop computer and study beyond the limits of an old phone.`,
    highlights: [`${SPONSOR_AMOUNT_MASKED} Desktop Support`, "From Japan", "Telegram @kingu7"],
    media: {
      kind: "anonymous",
      label:
        "Dark anonymous hooded portrait representing The Dark User (@kingu7)",
    },
  },
  {
    id: "sponsor-anonymous-aio",
    index: "PATRON 02",
    name: "Anonymous Patron",
    handle: "Account Forgotten",
    telegramUrl: null,
    role: "All-in-One PC Patron · Account Lost",
    contribution: "Sponsored my All-in-One PC",
    note: "A second anonymous friend whose account I later lost access to. He gifted me an All-in-One Desktop PC and remains one of the kindest people who helped me.",
    highlights: ["All-in-One PC", "Anonymous", "Account Forgotten"],
    media: {
      kind: "anonymousAio",
      label:
        "Dark anonymous All-in-One PC silhouette representing the forgotten-account patron",
    },
  },
  {
    id: "sponsor-poun-sokha",
    index: "PATRON 03",
    name: "Poun Sokha",
    handle: "@Poun_Sokha",
    telegramUrl: "https://t.me/Poun_Sokha",
    role: "Laptop Sponsor & Supporter",
    contribution: "Sponsored my laptop and supported my growth",
    note: "Gave me the laptop I needed to move forward beyond mobile limitations and consistently stood by me when I needed real tools to build and study.",
    highlights: ["Laptop Sponsor", "Telegram @Poun_Sokha", "Hardware Support"],
    media: {
      kind: "image",
      src: "/images/sponsor-poun-sokha.jpg",
      alt: "Poun Sokha working on a laptop, sponsor and supporter",
    },
  },
  {
    id: "sponsor-mj-spiderhand",
    index: "PATRON 04",
    name: "M.J Spiderhand",
    handle: "@m_j_spiderhand",
    telegramUrl: "https://t.me/m_j_spiderhand",
    role: "Work & Financial Supporter",
    contribution: "Provided work opportunities and financial support",
    note: "Stood behind me with real work and money when things were hardest. I remain grateful to him for helping me keep going.",
    highlights: [
      "Work Opportunities",
      "Financial Support",
      "Telegram @m_j_spiderhand",
    ],
    media: {
      kind: "video",
      src: "/media/sponsor-mj-spiderhand.mp4",
      label: "M.J Spiderhand Cambodia emblem animation",
    },
  },
] as const;
