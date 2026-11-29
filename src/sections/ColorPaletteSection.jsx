import { useState } from 'react';
import SectionHeader from '../components/SectionHeader.jsx';
import SwatchBar from '../components/SwatchBar.jsx';
import { CARTELA_I26 } from '../data/colorPalette.js';
import { useRevealOnce } from '../hooks/useRevealOnce.js';

export default function ColorPaletteSection() {
  const { ref, revealed } = useRevealOnce();
  const [activeSwatch, setActiveSwatch] = useState(CARTELA_I26.swatches[0]);
  const [poemOpen, setPoemOpen] = useState(false);
  const [justificationOpen, setJustificationOpen] = useState(false);

  return (
    <section
      id="cartela"
      ref={ref}
      data-revealed={revealed}
      aria-label="Cartela de Cores I/26 — Clarice Lispector"
      className="reveal-band bg-obsidian text-ink-on-dark py-14 sm:py-20 md:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16">
        <SectionHeader
          index={CARTELA_I26.index}
          seasonLabel={CARTELA_I26.season}
          title={CARTELA_I26.title}
          subtitle={CARTELA_I26.subtitle}
          dark
        />

        <div className="mt-9 sm:mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-start">
          {/* Left 5 columns: Synthesis, Active Color Reading & Literary Reader */}
          <div className="lg:col-span-5 space-y-7 sm:space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-on-dark/70 mb-3">
                Síntese do Projeto · {CARTELA_I26.poem.author}
              </p>
              <p className="text-[15px] sm:text-base leading-[1.7] font-normal text-ink-on-dark/92">
                {CARTELA_I26.synthesis}
              </p>
            </div>

            {/* Active Swatch Readout */}
            <div
              aria-live="polite"
              className="border border-[var(--hairline-on-dark)] p-4 sm:p-6 bg-white/4"
            >
              <div className="flex items-start gap-4">
                <span
                  className="w-12 h-16 shrink-0 border border-[rgba(239,235,226,0.34)]"
                  style={{ backgroundColor: activeSwatch.hex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] tabular-nums text-ink-on-dark/70">
                    Cor Selecionada · {activeSwatch.number}/09
                  </p>
                  <h3 className="font-serif text-2xl sm:text-3xl text-ink-on-dark leading-tight mt-0.5 break-words">
                    {activeSwatch.name}
                  </h3>
                  <p className="text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] tabular-nums text-ink-on-dark/80 mt-1">
                    {activeSwatch.code.toUpperCase() === activeSwatch.hex.toUpperCase()
                      ? activeSwatch.code
                      : `${activeSwatch.code} · ${activeSwatch.hex}`}
                  </p>
                </div>
              </div>

              <p className="mt-4 pt-4 border-t border-[var(--hairline-on-dark)] text-[15px] sm:text-sm leading-relaxed text-ink-on-dark/92">
                {activeSwatch.note}
              </p>
              <blockquote className="mt-3 font-serif italic text-[17px] sm:text-base leading-relaxed text-ink-on-dark/85">
                “{activeSwatch.excerpt}”
              </blockquote>
            </div>

            {/* Expandable Literary Reader: Poem & Justification */}
            <div className="divide-y divide-[var(--hairline-on-dark)] border-y border-[var(--hairline-on-dark)]">
              {/* Poem */}
              <div>
                <button
                  type="button"
                  onClick={() => setPoemOpen((prev) => !prev)}
                  aria-expanded={poemOpen}
                  aria-controls="clarice-poem-panel"
                  className="w-full py-4 min-h-[48px] flex items-center justify-between gap-4 text-left hover:text-white transition-colors duration-200 cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-on-dark/70">
                      Poema · {CARTELA_I26.poem.author}
                    </span>
                    <span className="font-serif italic text-xl text-ink-on-dark leading-snug">
                      “{CARTELA_I26.poem.title}”
                    </span>
                  </div>
                  <span className="text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-ink-on-dark/80 shrink-0">
                    {poemOpen ? 'Recolher −' : 'Ler poema +'}
                  </span>
                </button>

                {poemOpen && (
                  <div id="clarice-poem-panel" className="pb-6 pr-1 space-y-2.5 font-serif italic text-[17px] sm:text-lg leading-relaxed text-ink-on-dark/92">
                    {CARTELA_I26.poem.lines.map((line, idx) => (
                      <p key={idx}>{line}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* Justification */}
              <div>
                <button
                  type="button"
                  onClick={() => setJustificationOpen((prev) => !prev)}
                  aria-expanded={justificationOpen}
                  aria-controls="clarice-justification-panel"
                  className="w-full py-4 min-h-[48px] flex items-center justify-between gap-4 text-left hover:text-white transition-colors duration-200 cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="block text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-on-dark/70">
                      Conceito Cromático · p. 4
                    </span>
                    <span className="font-serif text-xl text-ink-on-dark leading-snug">
                      {CARTELA_I26.justification.heading}
                    </span>
                  </div>
                  <span className="text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-ink-on-dark/80 shrink-0">
                    {justificationOpen ? 'Recolher −' : 'Ler justificativa +'}
                  </span>
                </button>

                {justificationOpen && (
                  <div
                    id="clarice-justification-panel"
                    className="pb-6 space-y-3.5 text-[15px] sm:text-sm leading-[1.7] font-normal text-ink-on-dark/90"
                  >
                    {CARTELA_I26.justification.paragraphs.map((paragraph, idx) => (
                      <p key={idx}>{paragraph}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right 7 columns: Interactive 9-Pantone Grid + Clarice Moodboard */}
          <div className="lg:col-span-7 space-y-8 sm:space-y-10">
            <div>
              <div className="flex items-baseline justify-between gap-4 mb-4">
                <p className="text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] text-ink-on-dark/75">
                  9 Tonalidades Pantone · Selecione uma cor
                </p>
                <span className="text-xs uppercase tracking-[0.16em] tabular-nums text-ink-on-dark/65 shrink-0">
                  I/26
                </span>
              </div>

              <SwatchBar
                swatches={CARTELA_I26.swatches}
                activeId={activeSwatch.id}
                onSelect={setActiveSwatch}
                interactive
                dark
              />
            </div>

            <figure className="border border-[var(--hairline-on-dark)] bg-white/3 p-4 sm:p-6">
              <div className="flex justify-center">
                <img
                  src={CARTELA_I26.moodboardSrc}
                  alt={CARTELA_I26.moodboardAlt}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[540px] w-auto object-contain"
                />
              </div>
              <figcaption className="mt-4 pt-3 border-t border-[var(--hairline-on-dark)] flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-[0.18em] text-ink-on-dark/70">
                <span>Moodboard · Clarice Lispector</span>
                <span className="font-serif italic normal-case tracking-normal text-sm text-ink-on-dark/85">
                  “já que sou, o jeito é ser.”
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
