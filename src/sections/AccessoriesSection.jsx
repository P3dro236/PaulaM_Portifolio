import SectionHeader from '../components/SectionHeader.jsx';
import { ACCESSORIES } from '../data/accessories.js';
import { useRevealOnce } from '../hooks/useRevealOnce.js';

export default function AccessoriesSection({ onOpenLightbox }) {
  const { ref, revealed } = useRevealOnce();

  return (
    <section
      id="acessorios"
      ref={ref}
      data-revealed={revealed}
      aria-label="Acessórios de Moda / 25–26"
      className="reveal-band bg-paper text-ink-primary border-b border-[var(--hairline)] py-14 sm:py-20 md:py-32"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16">
        <SectionHeader
          index={ACCESSORIES.index}
          seasonLabel={ACCESSORIES.season}
          title={ACCESSORIES.title}
          subtitle={ACCESSORIES.subtitle}
        />

        <div className="mt-10 sm:mt-14 divide-y divide-[var(--hairline)]">
          {ACCESSORIES.items.map((item, idx) => {
            const isEven = idx % 2 === 1;
            const galleryItems = [
              ...item.productImages.map((img, pIdx) => ({
                src: img.src,
                alt: img.alt,
                caption: `${item.title} · Produto ${pIdx + 1}`,
              })),
              {
                src: item.editorialImage.src,
                alt: item.editorialImage.alt,
                caption: `${item.title} · Registro editorial`,
              },
            ].map((entry, gIdx, arr) => ({
              ...entry,
              indexLabel: `${String(gIdx + 1).padStart(2, '0')} / ${String(arr.length).padStart(2, '0')}`,
            }));

            return (
              <article
                key={item.id}
                className="py-10 sm:py-12 md:py-16 first:pt-2 sm:first:pt-4 grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-8 lg:gap-10 items-start"
              >
                {/* Textual Specification */}
                <div className={`lg:col-span-5 space-y-5 sm:space-y-6 ${isEven ? 'lg:order-2' : ''}`}>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs uppercase tracking-[0.14em] sm:tracking-[0.2em] text-ink-muted tabular-nums">
                    <span>{item.yearLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.subtitle}</span>
                  </div>

                  <h3 className="font-serif font-normal text-3xl sm:text-4xl text-ink-deep leading-tight">
                    {item.prefix && (
                      <span className="font-sans text-base tracking-[0.12em] text-accent-biking mr-2.5 align-middle">
                        {item.prefix}
                      </span>
                    )}
                    <span>{item.title}</span>
                  </h3>

                  <p className="text-[15px] sm:text-base leading-[1.7] font-normal text-ink-primary">
                    {item.description}
                  </p>

                  <div className="border-t border-[var(--hairline)] pt-5 flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-ink-muted mb-1">
                        Composição
                      </p>
                      <p className="text-sm sm:text-base font-medium tabular-nums text-ink-deep">
                        {item.composition}
                      </p>
                    </div>

                    {/* Tactile Fabric Swatches */}
                    <div className="flex items-center gap-2">
                      {item.swatches.map((sw, sIdx) => (
                        <figure
                          key={`${item.id}-sw-${sIdx}`}
                          className={`border border-[var(--hairline)] bg-warm overflow-hidden ${
                            sIdx > 0 ? '-ml-3' : ''
                          }`}
                          title={sw.label}
                        >
                          <img
                            src={sw.src}
                            alt={sw.label}
                            loading="lazy"
                            decoding="async"
                            className="w-12 h-12 sm:w-14 sm:h-14 object-cover"
                          />
                        </figure>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Product + Editorial Photography */}
                <div className={`lg:col-span-7 grid grid-cols-12 gap-4 items-start ${isEven ? 'lg:order-1' : ''}`}>
                  {/* Product visual(s) */}
                  <div className="col-span-12 sm:col-span-6 space-y-4">
                    {item.productImages.map((prod, pIdx) => {
                      const isPng = prod.src.endsWith('.png');
                      return (
                        <figure key={`${item.id}-prod-${pIdx}`} className="border border-[var(--hairline)] bg-warm/40">
                          <button
                            type="button"
                            onClick={() =>
                              onOpenLightbox({
                                title: `${item.title} (${item.yearLabel})`,
                                items: galleryItems,
                                activeIndex: pIdx,
                              })
                            }
                            aria-label={`Ampliar foto de produto — ${item.title}`}
                            className="group w-full block text-left cursor-pointer"
                          >
                            <span
                              className={`flex items-center justify-center overflow-hidden ${
                                isPng ? 'p-5 min-h-[200px] sm:min-h-[220px]' : 'aspect-[3/4]'
                              }`}
                            >
                              <img
                                src={prod.src}
                                alt={prod.alt}
                                loading="lazy"
                                decoding="async"
                                className={
                                  isPng
                                    ? 'max-h-[220px] w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]'
                                    : 'w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]'
                                }
                              />
                            </span>
                            <span className="px-3 py-2.5 border-t border-[var(--hairline)] flex items-center justify-between text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-ink-muted group-hover:text-accent-biking transition-colors duration-200">
                              <span>Estudo de Produto</span>
                              <span aria-hidden="true">+</span>
                            </span>
                          </button>
                        </figure>
                      );
                    })}
                  </div>

                  {/* Editorial / Real-Use Photo */}
                  <div className="col-span-12 sm:col-span-6">
                    <figure className="border border-[var(--hairline)] bg-warm/40">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLightbox({
                            title: `${item.title} (${item.yearLabel})`,
                            items: galleryItems,
                            activeIndex: item.productImages.length,
                          })
                        }
                        aria-label={`Ampliar foto editorial — ${item.title}`}
                        className="group w-full block text-left cursor-pointer"
                      >
                        <span className="aspect-[3/4] overflow-hidden block">
                          <img
                            src={item.editorialImage.src}
                            alt={item.editorialImage.alt}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </span>
                        <span className="px-3 py-2.5 border-t border-[var(--hairline)] flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.18em] text-ink-muted group-hover:text-accent-biking transition-colors duration-200">
                          <span className="leading-snug">
                            {item.editorialImage.privacyProtected
                              ? 'Registro na creche · Identidade preservada'
                              : 'Registro Editorial'}
                          </span>
                          <span aria-hidden="true" className="shrink-0">+</span>
                        </span>
                      </button>
                    </figure>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
