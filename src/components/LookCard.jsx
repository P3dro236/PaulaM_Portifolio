export default function LookCard({ look, seasonLabel, onOpen, offsetClass = '' }) {
  return (
    <article className={`group ${offsetClass}`.trim()}>
      <button
        type="button"
        onClick={() => onOpen(look)}
        aria-label={`Inspecionar Look ${look.number} — ${look.title} (${seasonLabel})`}
        className="w-full text-left block border-t border-[var(--hairline)] pt-5 pb-4 transition-colors duration-200 hover:border-accent-biking cursor-pointer"
      >
        <span className="flex items-baseline justify-between gap-3 mb-4">
          <span className="font-serif text-3xl md:text-4xl leading-none tabular-nums text-ink-deep group-hover:text-accent-biking transition-colors duration-200">
            {look.number}
          </span>
          <span className="text-[11px] uppercase tracking-[0.2em] text-ink-muted group-hover:text-accent-biking transition-colors duration-200">
            Ficha Técnica →
          </span>
        </span>

        <span className="relative flex items-center justify-center py-4 md:py-6 min-h-[320px] md:min-h-[380px]">
          <img
            src={look.croquiSrc}
            alt={look.croquiAlt}
            loading="lazy"
            decoding="async"
            className="max-h-[340px] md:max-h-[400px] w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </span>

        <span className="mt-4 pt-4 border-t border-[var(--hairline)] block space-y-2">
          <span className="block font-serif text-xl md:text-2xl text-ink-deep leading-snug">
            {look.title}
          </span>
          <span className="block text-xs leading-relaxed text-ink-muted line-clamp-2">
            {look.description}
          </span>
          <span className="pt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] uppercase tracking-[0.14em] tabular-nums text-ink-primary">
            {look.composition.map((comp) => (
              <span key={comp}>{comp}</span>
            ))}
          </span>
        </span>
      </button>
    </article>
  );
}
