import { useRef } from 'react';
import { useAccessibleDialog } from '../hooks/useAccessibleDialog.js';

export default function EditorialLightbox({
  isOpen,
  items,
  activeIndex,
  title,
  onClose,
  onNavigate,
}) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  useAccessibleDialog({
    isOpen,
    dialogRef,
    initialFocusRef: closeBtnRef,
    itemCount: items?.length || 0,
    activeIndex,
    onClose,
    onNavigate,
  });

  if (!isOpen || !items || items.length === 0) return null;

  const current = items[activeIndex] || items[0];
  const counterLabel =
    current.indexLabel ||
    `${String(activeIndex + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  const formattedCounter = counterLabel.includes(' / ')
    ? counterLabel
    : counterLabel.replace('/', ' / ');

  const handlePrev = () => onNavigate((activeIndex - 1 + items.length) % items.length);
  const handleNext = () => onNavigate((activeIndex + 1) % items.length);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightbox-title"
      data-surface="dark"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-obsidian/92 backdrop-blur-xs text-ink-on-dark flex flex-col justify-between p-4 sm:p-6 md:p-8"
    >
      {/* Header */}
      <div
        data-dialog-panel
        className="w-full max-w-6xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4 border-b border-[var(--hairline-on-dark)] pb-3"
      >
        <div className="min-w-0 flex-1">
          <p id="lightbox-title" className="text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.22em] leading-snug text-ink-on-dark/75 sm:truncate">
            {title}
          </p>
          <p className="text-xs uppercase tracking-[0.2em] tabular-nums text-ink-on-dark mt-0.5">
            {formattedCounter}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {items.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Imagem anterior"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-[var(--hairline-on-dark)] text-ink-on-dark hover:border-ink-on-dark transition-colors duration-200 cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M10.5 3L5.5 8L10.5 13" stroke="currentColor" strokeWidth="1.25" />
                </svg>
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Próxima imagem"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-[var(--hairline-on-dark)] text-ink-on-dark hover:border-ink-on-dark transition-colors duration-200 cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M5.5 3L10.5 8L5.5 13" stroke="currentColor" strokeWidth="1.25" />
                </svg>
              </button>
            </>
          )}
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar visualização"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-[var(--hairline-on-dark)] text-ink-on-dark hover:border-ink-on-dark transition-colors duration-200 cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke="currentColor" strokeWidth="1.25" />
            </svg>
          </button>
        </div>
      </div>

      {/* Stage */}
      <div
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            onClose();
          }
        }}
        className="flex-1 min-h-0 flex items-center justify-center py-3 sm:py-6"
      >
        <img
          src={current.src}
          alt={current.alt}
          className="max-h-[70dvh] sm:max-h-[76vh] max-w-full w-auto h-auto object-contain"
        />
      </div>

      {/* Footer caption */}
      <div className="w-full max-w-6xl mx-auto border-t border-[var(--hairline-on-dark)] pt-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-ink-on-dark/85">
        <span className="leading-snug">{current.caption || current.alt}</span>
        {items.length > 1 && (
          <span className="hidden sm:inline text-[11px] uppercase tracking-[0.2em] text-ink-on-dark/65">
            Use ← / → ou Esc
          </span>
        )}
      </div>
    </div>
  );
}
