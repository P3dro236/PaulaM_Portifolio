import LookCard from '../components/LookCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import SwatchBar from '../components/SwatchBar.jsx';
import { FIORE_ESTATE } from '../data/fioreEstate.js';
import { useRevealOnce } from '../hooks/useRevealOnce.js';

export default function FioreEstateSection({ onOpenLook, onOpenLightbox }) {
  const { ref, revealed } = useRevealOnce();
  const [moodboardRef, textureRef, botanicalRef] = FIORE_ESTATE.references;

  return (
    <section
      id="fiore-destate"
      ref={ref}
      data-revealed={revealed}
      aria-label="Coleção Cápsula P-V 27 Fiore D' Estate e Lookbook"
      className="reveal-band bg-warm text-ink-primary border-b border-[var(--hairline)] py-14 sm:py-20 md:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16">
        {/* Part A — Collection */}
        <SectionHeader
          index={FIORE_ESTATE.index}
          seasonLabel={FIORE_ESTATE.season}
          prefix={FIORE_ESTATE.prefix}
          title={FIORE_ESTATE.title}
          subtitle={FIORE_ESTATE.subtitle}
        />

        <div className="mt-9 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 items-start">
          {/* Concept & Swatches */}
          <div className="lg:col-span-5 space-y-7 sm:space-y-8">
            <div className="space-y-4 text-[15px] sm:text-base leading-[1.7] font-normal text-ink-primary">
              {FIORE_ESTATE.conceptParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="border-t border-[var(--hairline)] pt-6">
              <p className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-muted mb-4">
                Paleta da Coleção · 8 Tons
              </p>
              <SwatchBar swatches={FIORE_ESTATE.swatches} showLabels />
            </div>
          </div>

          {/* Mediterranean Moodboard + Satin Texture + Botanical Blue Flower */}
          <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-end">
            <figure className="col-span-12 sm:col-span-7 border border-[var(--hairline)] bg-paper">
              <img
                src={moodboardRef.src}
                alt={moodboardRef.alt}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[16/10] object-cover"
              />
              <figcaption className="px-3.5 py-2.5 border-t border-[var(--hairline)] text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink-muted">
                {moodboardRef.caption}
              </figcaption>
            </figure>

            <div className="col-span-12 sm:col-span-5 grid grid-cols-2 sm:grid-cols-1 gap-3 sm:gap-4">
              <figure className="flex flex-col items-center justify-center py-2">
                <img
                  src={botanicalRef.src}
                  alt={botanicalRef.alt}
                  loading="lazy"
                  decoding="async"
                  className="max-h-32 sm:max-h-36 w-auto object-contain"
                />
                <figcaption className="mt-2 text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-ink-muted text-center">
                  {botanicalRef.caption}
                </figcaption>
              </figure>

              <figure className="border border-[var(--hairline)] bg-paper">
                <img
                  src={textureRef.src}
                  alt={textureRef.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[16/9] object-cover"
                />
                <figcaption className="px-2.5 sm:px-3 py-2 border-t border-[var(--hairline)] text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-ink-muted">
                  {textureRef.caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>

        {/* 4 Looks */}
        <div className="mt-12 sm:mt-16 md:mt-24">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6 sm:mb-8">
            <p className="text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] text-ink-muted leading-snug">
              Looks da Coleção · Toque para croqui, desenho técnico e tecidos
            </p>
            <span className="text-xs uppercase tracking-[0.18em] tabular-nums text-ink-muted">
              /01 — /04
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 items-start">
            {FIORE_ESTATE.looks.map((look, index) => (
              <LookCard
                key={look.id}
                look={look}
                seasonLabel={FIORE_ESTATE.season}
                offsetClass={index % 2 === 1 ? 'lg:mt-12' : ''}
                onOpen={() => onOpenLook(FIORE_ESTATE, index)}
              />
            ))}
          </div>
        </div>

        {/* Part B — Lookbook */}
        <div className="mt-16 sm:mt-24 md:mt-32 pt-12 sm:pt-14 md:pt-20 border-t border-[var(--hairline)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center mb-10 sm:mb-14">
            <div className="lg:col-span-5">
              <p className="text-xs uppercase tracking-[0.18em] sm:tracking-[0.24em] text-accent-biking mb-3">
                {FIORE_ESTATE.lookbook.title}
              </p>
              <h3
                className="font-serif font-normal text-ink-deep leading-[1.02]"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
              >
                Lookbook Editorial
              </h3>
              <p className="mt-4 sm:mt-5 text-[15px] sm:text-base leading-[1.7] font-normal text-ink-primary">
                {FIORE_ESTATE.lookbook.intro}
              </p>
              <p className="mt-4 text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] tabular-nums text-ink-muted leading-snug">
                11 fotografias editoriais · 01/11 — 11/11 · Toque para ampliar
              </p>
            </div>

            <div className="lg:col-span-7 flex justify-center lg:justify-end">
              <figure className="border border-[var(--hairline)] bg-paper p-4 sm:p-7 max-w-sm w-full">
                <img
                  src={FIORE_ESTATE.lookbook.coverSrc}
                  alt={FIORE_ESTATE.lookbook.coverAlt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-contain"
                />
                <figcaption className="mt-4 pt-3 border-t border-[var(--hairline)] text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-ink-muted text-center">
                  {FIORE_ESTATE.lookbook.coverSubtitle}
                </figcaption>
              </figure>
            </div>
          </div>

          {/* Asymmetric 11-Photo Lookbook Mosaic */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 items-start">
            {FIORE_ESTATE.lookbook.items.map((item, idx) => (
              <figure
                key={item.id}
                className={idx % 4 === 1 || idx % 4 === 3 ? 'sm:mt-6' : ''}
              >
                <button
                  type="button"
                  onClick={() =>
                    onOpenLightbox({
                      title: FIORE_ESTATE.lookbook.title,
                      items: FIORE_ESTATE.lookbook.items,
                      activeIndex: idx,
                    })
                  }
                  aria-label={`Ampliar foto editorial ${item.indexLabel} do Lookbook Fiore D' Estate`}
                  className="group w-full block text-left border border-[var(--hairline)] bg-paper p-2 sm:p-2.5 transition-colors duration-200 hover:border-accent-biking cursor-pointer"
                >
                  <span className="aspect-[2/3] overflow-hidden bg-warm/40 flex items-center justify-center">
                    <img
                      src={item.src}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </span>
                  <span className="mt-2 flex items-center justify-between text-xs uppercase tracking-[0.16em] tabular-nums text-ink-muted group-hover:text-accent-biking transition-colors duration-200">
                    <span>{item.indexLabel}</span>
                    <span aria-hidden="true">+</span>
                  </span>
                </button>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
