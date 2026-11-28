export default function PendingNotice({
  label,
  note,
  dark = false,
  className = '',
}) {
  const borderClass = dark ? 'border-[var(--hairline-on-dark)]' : 'border-[var(--hairline)]';
  const bgClass = dark ? 'bg-white/4' : 'bg-paper';
  const labelClass = dark ? 'text-ink-on-dark' : 'text-ink-deep';
  const noteClass = dark ? 'text-ink-on-dark/75' : 'text-ink-muted';

  return (
    <div
      className={`border border-dashed ${borderClass} ${bgClass} p-6 md:p-8 ${className}`.trim()}
    >
      <p className={`text-[11px] uppercase tracking-[0.22em] font-medium mb-3 ${labelClass}`}>
        {label}
      </p>
      {note && (
        <p className={`text-sm leading-relaxed font-light ${noteClass}`}>
          {note}
        </p>
      )}
    </div>
  );
}
