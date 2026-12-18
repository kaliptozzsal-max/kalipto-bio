import { cn } from "@/lib/utils";

type StatusChipProps = {
  label: string;
  /** Green pulse = "secure" telemetry, gold pulse = neutral/online. */
  tone?: "secure" | "live";
  className?: string;
};

/** Monospace telemetry chip with a pulsing status dot (tactical HUD). */
export function StatusChip({
  label,
  tone = "live",
  className,
}: StatusChipProps) {
  const dotColor =
    tone === "secure" ? "bg-emerald-400" : "bg-electric-300";
  const pingColor =
    tone === "secure" ? "bg-emerald-400/70" : "bg-electric-300/70";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-hairline-strong bg-void-900/85 px-3 py-1 font-mono text-[0.5625rem] font-medium tracking-[0.16em] text-ink-muted uppercase backdrop-blur-md",
        className,
      )}
    >
      <span aria-hidden="true" className="relative flex size-1.5 shrink-0">
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full ${pingColor}`}
        />
        <span
          className={`relative inline-flex size-1.5 rounded-full ${dotColor}`}
        />
      </span>
      {label}
    </span>
  );
}
