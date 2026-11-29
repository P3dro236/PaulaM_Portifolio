import SectionHeader from '../components/SectionHeader.jsx';
import SwatchBar from '../components/SwatchBar.jsx';
import { RAIZES_VIVAS } from '../data/raizesVivas.js';
import { useRevealOnce } from '../hooks/useRevealOnce.js';

export default function RaizesVivasSection({ onOpenLightbox }) {
  const { ref, revealed } = useRevealOnce();

  const duelGallery = [
    {
      src: RAIZES_VIVAS.croqui.src,
      alt: RAIZES_VIVAS.croqui.alt,
      caption: RAIZES_VIVAS.croqui.label,
      indexLabel: '01 / 02',
    },
    {
      src: RAIZES_VIVAS.mannequin.src,
      alt: RAIZES_VIVAS.mannequin.alt,
      caption: RAIZES_VIVAS.mannequin.label,
      indexLabel: '02 / 02',
    },
  ];

  const graphicGallery = RAIZES_VIVAS.graphicAssets.map((asset, idx) => ({
    src: asset.src,
    alt: asset.alt,
    caption: asset.caption,
    indexLabel: `${String(idx + 1).padStart(2, '0')} / ${String(RAIZES_VIVAS.graphicAssets.length).padStart(2, '0')}`,
  }));

  return (
    <section
      id="raizes-vivas"
      ref={ref}
      data-revealed={revealed}
      aria-label="Look Conceitual / 26 — Raízes Vivas"
      className="reveal-band bg-earth text-ink-on-dark py-14 sm:py-20 md:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16">
        <SectionHeader
          index={RAIZES_VIVAS.index}
          seasonLabel={RAIZES_VIVAS.season}
          prefix={RAIZES_VIVAS.prefix}
          title={RAIZES_VIVAS.title}
          subtitle={RAIZES_VIVAS.subtitle}
          dark
        />

        {/* Concept + Swatches + Croqui × Mannequin Duel */}
        <div className="mt-9 sm:mt-12 md:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-8 items-start">
          {/* Concept & Technical Metadata */}
          <div className="lg:col-span-4 space-y-7 sm:space-y-8">
            <div className="space-y-4 text-[15px] sm:text-base leading-[1.7] font-normal text-ink-on-dark/92">
              <p className="font-serif italic text-xl text-ink-on-dark">
                Look Conceitual · {RAIZES_VIVAS.season}
              </p>
              {RAIZES_VIVAS.conceptParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="border-t border-[var(--hairline-on-dark)] pt-6">
              <p className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-on-dark/70 mb-4">
                Paleta Terrosa · 4 Tons
              </p>
              <SwatchBar swatches={RAIZES_VIVAS.swatches} dark showLabels />
            </div>

            <div className="border-t border-[var(--hairline-on-dark)] pt-6">
              <p className="text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-on-dark/70 mb-2">
                Ficha do Look /01 · Composição Têxtil
              </p>
              <p className="font-serif text-2xl text-ink-on-dark tabular-nums">
                {RAIZES_VIVAS.composition}
              </p>
            </div>
          </div>

          {/* Visual Duel: Croqui Ilustrado × Peça Real no Manequim */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 items-stretch">
            <figure className="flex flex-col border border-[var(--hairline-on-dark)]">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    title: 'Look Conceitual / 26 /// Raízes Vivas',
                    items: duelGallery,
                    activeIndex: 0,
                  })
                }
                aria-label="Ampliar Croqui Ilustrado do Kaftan Raízes Vivas"
                className="group flex-1 flex flex-col text-left cursor-pointer"
              >
                <span className="flex-1 w-full bg-warm p-5 sm:p-6 flex items-center justify-center min-h-[320px] sm:min-h-[460px]">
                  <img
                    src={RAIZES_VIVAS.croqui.src}
                    alt={RAIZES_VIVAS.croqui.alt}
                    loading="lazy"
                    decoding="async"
                    className="max-h-[340px] sm:max-h-[430px] w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </span>
              </button>
              <figcaption className="px-4 py-3 border-t border-[var(--hairline-on-dark)] flex items-center justify-between text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink-on-dark/85">
                <span>{RAIZES_VIVAS.croqui.label}</span>
                <span aria-hidden="true">Zoom +</span>
              </figcaption>
            </figure>

            <figure className="flex flex-col border border-[var(--hairline-on-dark)]">
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    title: 'Look Conceitual / 26 /// Raízes Vivas',
                    items: duelGallery,
                    activeIndex: 1,
                  })
                }
                aria-label="Ampliar Peça Real do Kaftan Raízes Vivas no Manequim"
                className="group flex-1 flex flex-col text-left cursor-pointer"
              >
                <span className="flex-1 w-full bg-white/5 overflow-hidden aspect-[3/4] sm:aspect-auto sm:min-h-[460px] block">
                  <img
                    src={RAIZES_VIVAS.mannequin.src}
                    alt={RAIZES_VIVAS.mannequin.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                </span>
              </button>
              <figcaption className="px-4 py-3 border-t border-[var(--hairline-on-dark)] flex items-center justify-between text-xs uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink-on-dark/85">
                <span>{RAIZES_VIVAS.mannequin.label}</span>
                <span aria-hidden="true">Zoom +</span>
              </figcaption>
            </figure>
          </div>
        </div>

        {/* Cultural & Graphic Research Strip (All 6 remaining assets) */}
        <div className="mt-12 sm:mt-16 pt-8 sm:pt-10 border-t border-[var(--hairline-on-dark)]">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-5 sm:mb-6">
            <p className="text-xs uppercase tracking-[0.14em] sm:tracking-[0.22em] text-ink-on-dark/75 leading-snug">
              Pesquisa Iconográfica, Símbolos Adinkra &amp; Matéria-Prima
            </p>
            <span className="text-xs uppercase tracking-[0.18em] tabular-nums text-ink-on-dark/65">
              06 Estudos
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {RAIZES_VIVAS.graphicAssets.map((asset, idx) => {
              const isCutout = asset.src.endsWith('.png');
              return (
                <figure key={asset.id} className="flex flex-col border border-[var(--hairline-on-dark)]">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenLightbox({
                        title: 'Pesquisa Visual /// Raízes Vivas',
                        items: graphicGallery,
                        activeIndex: idx,
                      })
                    }
                    aria-label={`Ampliar ${asset.caption} — Raízes Vivas`}
                    className="group w-full text-left block cursor-pointer"
                  >
                    <span
                      className={`aspect-square overflow-hidden flex items-center justify-center ${
                        isCutout ? 'bg-ink-on-dark p-3' : 'bg-white/5'
                      }`}
                    >
                      <img
                        src={asset.src}
                        alt={asset.alt}
                        loading="lazy"
                        decoding="async"
                        className={
                          isCutout
                            ? 'max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]'
                            : 'w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]'
                        }
                      />
                    </span>
                  </button>
                  <figcaption className="px-2.5 py-2 border-t border-[var(--hairline-on-dark)] text-[11px] uppercase tracking-[0.08em] sm:tracking-[0.12em] leading-snug text-ink-on-dark/80 break-words">
                    {asset.caption}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
