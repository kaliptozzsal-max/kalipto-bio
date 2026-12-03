"use client";

import { useLocale, type Locale } from "@/components/i18n/LocaleProvider";
import { cn } from "@/lib/utils";

const OPTIONS: readonly { id: Locale; label: string; ariaLabel: string }[] = [
  { id: "en", label: "EN", ariaLabel: "Switch language to English" },
  { id: "km", label: "ខ្មែរ", ariaLabel: "ប្តូរភាសាទៅជាភាសាខ្មែរ" },
];

/**
 * Compact `EN | ខ្មែរ` language toggle placed in the header bar and mobile drawer.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();

  return (
    <div
      role="group"
      aria-label="Language"
      className={cn(
        "inline-flex shrink-0 items-center gap-0.5 rounded-full border border-hairline bg-void-900/75 p-0.5",
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const active = locale === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-label={option.ariaLabel}
            aria-pressed={active}
            onClick={() => setLocale(option.id)}
            className={cn(
              "inline-flex h-7 items-center justify-center rounded-full px-2.5 text-[0.6875rem] font-medium whitespace-nowrap transition-all duration-200",
              active
                ? "bg-electric-500/25 text-ink ring-1 ring-electric-300/60"
                : "text-ink-muted hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
