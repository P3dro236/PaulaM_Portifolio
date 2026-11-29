export default function SwatchBar({
  swatches,
  activeId = null,
  onSelect = null,
  interactive = false,
  dark = false,
  showLabels = false,
}) {
  const swatchBorder = dark
    ? 'border border-[rgba(239,235,226,0.34)]'
    : 'border border-[rgba(77,64,58,0.28)]';

  if (interactive) {
    return (
      <div
        className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4"
        role="group"
        aria-label="Grade interativa de cores Pantone"
      >
        {swatches.map((swatch) => {
          const isActive = activeId === swatch.id;
          const showDistinctHex = swatch.code.toUpperCase() !== swatch.hex.toUpperCase();
          return (
            <button
              key={swatch.id}
              type="button"
              onClick={() => onSelect?.(swatch)}
              aria-pressed={isActive}
              aria-label={
                showDistinctHex
                  ? `${swatch.name} — ${swatch.code} (${swatch.hex})`
                  : `${swatch.name} — ${swatch.code}`
              }
              data-hex={swatch.hex}
              className={`group text-left p-3 transition-colors duration-200 min-h-[44px] min-w-0 border cursor-pointer ${
                isActive
                  ? 'border-ink-on-dark bg-white/8'
                  : 'border-[var(--hairline-on-dark)] hover:border-ink-on-dark/50 bg-transparent'
              }`}
            >
              <span
                className={`block w-full h-14 sm:h-16 mb-2.5 ${swatchBorder}`}
                style={{ backgroundColor: swatch.hex }}
                data-hex={swatch.hex}
                aria-hidden="true"
              />
              <span className="block font-serif text-lg leading-tight text-ink-on-dark break-words">
                {swatch.name}
              </span>
              <span className="mt-1 flex items-center justify-between gap-1 text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] tabular-nums text-ink-on-dark/75">
                <span>{swatch.code}</span>
                {showDistinctHex && <span className="hidden sm:inline">{swatch.hex}</span>}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className="grid grid-cols-4 sm:flex sm:flex-wrap items-end gap-x-2.5 gap-y-4 sm:gap-3"
      role="list"
      aria-label="Paleta de cores da coleção"
    >
      {swatches.map((swatch, idx) => (
        <div
          key={swatch.id || swatch.hex}
          role="listitem"
          className="flex flex-col items-start gap-1.5 min-w-0"
        >
          <span
            role="img"
            title={`${swatch.name} (${swatch.hex})`}
            aria-label={`${swatch.name} ${swatch.hex}`}
            data-hex={swatch.hex}
            className={`block ${swatchBorder} ${
              idx % 2 === 0 ? 'w-full sm:w-10 h-12 sm:h-14' : 'w-full sm:w-10 h-9 sm:h-10'
            }`}
            style={{ backgroundColor: swatch.hex }}
          />
          {showLabels && (
            <span
              className={`text-[11px] uppercase tracking-[0.06em] sm:tracking-[0.12em] tabular-nums ${
                dark ? 'text-ink-on-dark/75' : 'text-ink-muted'
              }`}
            >
              {swatch.hex}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
