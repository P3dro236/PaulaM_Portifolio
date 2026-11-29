import LookCard from '../components/LookCard.jsx';
import SectionHeader from '../components/SectionHeader.jsx';
import SwatchBar from '../components/SwatchBar.jsx';
import { CAPSULE_OI27 } from '../data/capsuleOI27.js';
import { useRevealOnce } from '../hooks/useRevealOnce.js';

export default function CapsuleOI27Section({ onOpenLook }) {
  const { ref, revealed } = useRevealOnce();

  return (
    <section
      id="colecao-oi27"
      ref={ref}
      data-revealed={revealed}
      aria-label="Coleção Cápsula O-I 27 — Anos 1970 e Diesel"
      className="reveal-band bg-paper text-ink-primary border-b border-[var(--hairline)] py-14 sm:py-20 md:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16">
        <SectionHeader
          index={CAPSULE_OI27.index}
          seasonLabel={CAPSULE_OI27.season}
          title={CAPSULE_OI27.title}
          subtitle={CAPSULE_OI27.inspiration}
        />

        {/* Concept, Swatches & Visual References */}
        <div className="mt-9 sm:mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 items-start">
          <div className="lg:col-span-5 space-y-7 sm:space-y-8">
            <div className="space-y-4 text-[15px] sm:text-base leading-[1.7] font-normal text-ink-primary">
              {CAPSULE_OI27.conceptParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="border-t border-[var(--hairline)] pt-6">
              <p className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-muted mb-4">
                Paleta da Coleção · 8 Tons
              </p>
              <SwatchBar swatches={CAPSULE_OI27.swatches} showLabels />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-12 gap-4 items-end">
            <figure className="col-span-12 sm:col-span-7 border border-[var(--hairline)] bg-warm/40">
              <img
                src={CAPSULE_OI27.references[0].src}
                alt={CAPSULE_OI27.references[0].alt}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[16/10] object-cover"
              />
              <figcaption className="px-3.5 py-2.5 border-t border-[var(--hairline)] text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink-muted">
                {CAPSULE_OI27.references[0].caption}
              </figcaption>
            </figure>

            <figure className="col-span-12 sm:col-span-5 border border-[var(--hairline)] bg-warm/40">
              <img
                src={CAPSULE_OI27.references[1].src}
                alt={CAPSULE_OI27.references[1].alt}
                loading="lazy"
                decoding="async"
                className="w-full aspect-[4/5] object-cover"
              />
              <figcaption className="px-3.5 py-2.5 border-t border-[var(--hairline)] text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink-muted">
                {CAPSULE_OI27.references[1].caption}
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Asymmetric 4-Look Runway Grid */}
        <div className="mt-12 sm:mt-16 md:mt-24">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6 sm:mb-8">
            <p className="text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] text-ink-muted leading-snug">
              Looks da Coleção · Toque para ficha técnica completa
            </p>
            <span className="text-xs uppercase tracking-[0.18em] tabular-nums text-ink-muted">
              /01 — /04
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 items-start">
            {CAPSULE_OI27.looks.map((look, index) => (
              <LookCard
                key={look.id}
                look={look}
                seasonLabel={CAPSULE_OI27.season}
                offsetClass={index % 2 === 1 ? 'lg:mt-12' : ''}
                onOpen={() => onOpenLook(CAPSULE_OI27, index)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
