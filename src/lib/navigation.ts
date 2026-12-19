import { hasPublishedNotes } from "@/lib/notes";

/**
 * Focused executive navigation for the primary header.
 * Secondary utilities (Open Source, Tools) live quietly in the Footer so the
 * header keeps clean editorial breathing room.
 */
export type NavLink = {
  label: string;
  href: string;
  kind: "anchor" | "route";
};

export function getNavLinks(options?: { notes?: boolean }): NavLink[] {
  const links: NavLink[] = [
    { label: "About", href: "#about", kind: "anchor" },
    { label: "Archive", href: "#memories", kind: "anchor" },
    { label: "Patrons", href: "#sponsors", kind: "anchor" },
    { label: "Skills", href: "#skills", kind: "anchor" },
    { label: "Practice", href: "#focus", kind: "anchor" },
    { label: "Methodology", href: "#methodology", kind: "anchor" },
    { label: "Stack", href: "#stack", kind: "anchor" },
  ];

  // The admin dashboard can take Notes offline (routes.notes=false); the
  // link then disappears everywhere it is derived — navbar, footer, palette.
  const notesEnabled = options?.notes ?? true;
  if (notesEnabled && hasPublishedNotes()) {
    links.push({ label: "Notes", href: "/notes", kind: "route" });
  }

  links.push({ label: "Contact", href: "#contact", kind: "anchor" });

  return links;
}
