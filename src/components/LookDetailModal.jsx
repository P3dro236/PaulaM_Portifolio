import { useEffect, useRef } from 'react';
import { useAccessibleDialog } from '../hooks/useAccessibleDialog.js';

export default function LookDetailModal({
  isOpen,
  looks,
  activeIndex,
  collectionTitle,
  seasonLabel,
  onClose,
  onNavigate,
}) {
  const dialogRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  useAccessibleDialog({
    isOpen,
    dialogRef,
    initialFocusRef: closeBtnRef,
    itemCount: looks?.length || 0,
    activeIndex,
    onClose,
    onNavigate,
  });

  useEffect(() => {
    if (isOpen && panelRef.current) {
      panelRef.current.scrollTop = 0;
    }
  }, [isOpen, activeIndex]);

  if (!isOpen || !looks || looks.length === 0) return null;

  const look = looks[activeIndex] || looks[0];
  const handlePrev = () => onNavigate((activeIndex - 1 + looks.length) % looks.length);
  const handleNext = () => onNavigate((activeIndex + 1) % looks.length);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="look-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-obsidian/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        ref={panelRef}
        data-dialog-panel
        className="relative w-full max-w-5xl max-h-[92dvh] sm:max-h-[92vh] overflow-y-auto bg-paper text-ink-primary border border-[var(--hairline)]"
      >
        {/* Top bar */}
        <div className="sticky top-0 z-10 bg-paper/95 backdrop-blur-xs border-b border-[var(--hairline)] px-4 sm:px-8 py-3.5 sm:py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-muted tabular-nums leading-snug">
              {collectionTitle} · {seasonLabel} · Look {look.number}
            </p>
            <h3 id="look-modal-title" className="font-serif text-xl sm:text-3xl text-ink-deep leading-snug sm:truncate">
              {look.number} — {look.title}
            </h3>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Look anterior"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-[var(--hairline)] text-ink-primary hover:border-accent-biking hover:text-accent-biking transition-colors duration-200 cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M10.5 3L5.5 8L10.5 13" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Próximo look"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-[var(--hairline)] text-ink-primary hover:border-accent-biking hover:text-accent-biking transition-colors duration-200 cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M5.5 3L10.5 8L5.5 13" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={onClose}
              aria-label="Fechar ficha do look"
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-[var(--hairline)] text-ink-deep hover:border-accent-biking hover:text-accent-biking transition-colors duration-200 cursor-pointer"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Croqui + Técnico / Miniatura */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <figure className="border border-[var(--hairline)] bg-warm/60 p-3.5 sm:p-4 flex flex-col items-center">
              <div className="h-[260px] sm:h-[380px] w-full flex items-center justify-center">
                <img
                  src={look.croquiSrc}
                  alt={look.croquiAlt}
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <figcaption className="mt-3 pt-2.5 w-full border-t border-[var(--hairline)] text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-ink-muted">
                Croqui Ilustrado · {look.number}
              </figcaption>
            </figure>

            {look.tecnicoSrc ? (
              <figure className="border border-[var(--hairline)] bg-paper p-3.5 sm:p-4 flex flex-col items-center">
                <div className="h-[260px] sm:h-[380px] w-full flex items-center justify-center">
                  <img
                    src={look.tecnicoSrc}
                    alt={look.tecnicoAlt}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <figcaption className="mt-3 pt-2.5 w-full border-t border-[var(--hairline)] text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-ink-muted">
                  Desenho Técnico · Frente
                </figcaption>
              </figure>
            ) : look.miniaturaSrc ? (
              <figure className="border border-[var(--hairline)] bg-warm/40 p-3.5 sm:p-4 flex flex-col items-center">
                <div className="h-[260px] sm:h-[380px] w-full flex items-center justify-center">
                  <img
                    src={look.miniaturaSrc}
                    alt={look.miniaturaAlt}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <figcaption className="mt-3 pt-2.5 w-full border-t border-[var(--hairline)] text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-ink-muted">
                  Miniatura Confeccionada
                </figcaption>
              </figure>
            ) : null}
          </div>

          {/* Ficha Editorial & Amostras */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-muted mb-2.5">
                Descrição Editorial
              </p>
              <p className="text-[15px] sm:text-base leading-[1.7] text-ink-primary font-normal">
                {look.description}
              </p>
              {look.miniaturaNote && (
                <p className="mt-3 text-xs leading-relaxed text-ink-muted border-l-2 border-accent-biking pl-3">
                  {look.miniaturaNote}
                </p>
              )}
            </div>

            <div className="border-t border-[var(--hairline)] pt-5">
              <p className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-muted mb-3">
                Composição Têxtil &amp; Materiais
              </p>
              <ul className="space-y-1.5 text-sm sm:text-[15px] tabular-nums text-ink-deep">
                {look.composition.map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <span className="w-1.5 h-px bg-accent-biking inline-block shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-t border-[var(--hairline)] pt-5">
              <p className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-muted mb-3">
                Amostras de Tecidos
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {look.swatches.map((sw, idx) => (
                  <figure key={`${look.id}-sw-${idx}`} className="border border-[var(--hairline)] bg-warm/40">
                    <div className="aspect-square overflow-hidden">
                      <img
                        src={sw.src}
                        alt={`Amostra têxtil — ${sw.label}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <figcaption className="p-2 text-xs leading-snug text-ink-muted tabular-nums">
                      {sw.label}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
