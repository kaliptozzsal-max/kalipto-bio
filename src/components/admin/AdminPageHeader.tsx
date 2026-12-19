/**
 * Consistent page heading for the admin panel: mono kicker, serif title,
 * muted description — mirrors the login page's typographic hierarchy.
 * Server-safe (no hooks); usable from any panel page.
 */
export function AdminPageHeader({
  kicker,
  title,
  description,
}: {
  kicker: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-emerald-400/90">
        {kicker}
      </p>
      <h1 className="mt-2 font-[family-name:var(--font-serif)] text-2xl font-semibold tracking-tight text-white sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">
        {description}
      </p>
    </div>
  );
}
