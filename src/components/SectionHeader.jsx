export default function SectionHeader({
  index,
  seasonLabel,
  prefix = null,
  title,
  subtitle = null,
  dark = false,
}) {
  const borderClass = dark ? 'border-[var(--hairline-on-dark)]' : 'border-[var(--hairline)]';
  const metaClass = dark ? 'text-ink-on-dark/70' : 'text-ink-muted';
  const titleClass = dark ? 'text-ink-on-dark' : 'text-ink-deep';
  const accentClass = dark ? 'text-ink-on-dark/60' : 'text-accent-biking';

  return (
    <div className={`border-b ${borderClass} pb-8 md:pb-10`}>
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-5">
        <div className={`flex items-center gap-3 text-[11px] uppercase tracking-[0.24em] tabular-nums ${metaClass}`}>
          {index && <span>{index}</span>}
          {index && seasonLabel && (
            <span aria-hidden="true">{seasonLabel.trim().startsWith('/') ? '·' : '/'}</span>
          )}
          {seasonLabel && <span>{seasonLabel}</span>}
        </div>
        {subtitle && (
          <p className={`text-[11px] uppercase tracking-[0.2em] ${metaClass}`}>
            {subtitle}
          </p>
        )}
      </div>

      <h2
        className={`font-serif font-normal leading-[0.98] tracking-[-0.015em] ${titleClass}`}
        style={{ fontSize: 'clamp(2.35rem, 5.4vw, 4.75rem)' }}
      >
        {prefix && (
          <span className={`font-sans text-lg md:text-2xl tracking-[0.12em] mr-3 align-middle ${accentClass}`}>
            {prefix}
          </span>
        )}
        <span>{title}</span>
      </h2>
    </div>
  );
}
