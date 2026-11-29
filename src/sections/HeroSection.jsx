import { IDENTITY } from '../data/identity.js';

export default function HeroSection() {
  return (
    <section
      id="hero"
      aria-label="Apresentação do Portfólio"
      className="bg-paper text-ink-primary border-b border-[var(--hairline)]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 pt-6 pb-14 sm:pt-10 sm:pb-16 md:pt-16 md:pb-24">
        {/* Top editorial register bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--hairline)] pb-3.5 mb-7 sm:mb-10 md:mb-14">
          <p className="text-[11px] sm:text-xs uppercase tracking-[0.16em] sm:tracking-[0.22em] text-ink-muted leading-relaxed">
            {IDENTITY.documentType} · {IDENTITY.role} · {IDENTITY.location}
          </p>
          <span
            aria-hidden="true"
            className="hidden sm:inline font-serif text-lg tracking-[0.12em] text-ink-deep"
          >
            {IDENTITY.monogram}
          </span>
        </div>

        {/* Main Asymmetric Editorial Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-9 lg:gap-8 items-start">
          {/* Left 7 columns: Monumental Display + Curatorial Index */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-9 sm:gap-12 lg:pr-6">
            <div>
              <h1
                className="font-serif font-normal text-ink-deep leading-[0.9] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(2.85rem, 8.6vw, 7.25rem)' }}
              >
                <span className="block">PAULA</span>
                <span className="block pl-4 sm:pl-14 md:pl-20 italic font-normal text-ink-primary">
                  M.MIOTTO
                </span>
              </h1>

              <p className="mt-6 sm:mt-8 max-w-md text-[15px] sm:text-base leading-[1.68] font-normal text-ink-primary">
                Pesquisa cromática, coleções cápsula, modelagem autoral e estudos têxteis desenvolvidos em {IDENTITY.role} — {IDENTITY.location}.
              </p>
            </div>

            {/* Interactive Curatorial Index 01-05 */}
            <div className="border-t border-[var(--hairline)] pt-5 sm:pt-6">
              <div className="flex items-center justify-between mb-3 sm:mb-4">
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.22em] text-ink-muted">
                  Sumário Curatorial
                </span>
                <span className="text-[11px] sm:text-xs uppercase tracking-[0.18em] tabular-nums text-ink-muted">
                  01 — 05
                </span>
              </div>

              <ol className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
                {IDENTITY.curatorialIndex.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className="group flex flex-wrap sm:flex-nowrap items-baseline justify-between gap-x-3 gap-y-1 py-3.5 min-h-[48px] transition-colors duration-200 hover:text-accent-biking"
                    >
                      <div className="flex items-baseline gap-3 sm:gap-4 min-w-0">
                        <span className="text-xs uppercase tracking-[0.16em] tabular-nums text-ink-muted group-hover:text-accent-biking transition-colors duration-200 shrink-0">
                          {item.number}
                        </span>
                        <span className="font-serif text-[21px] sm:text-2xl text-ink-deep group-hover:text-accent-biking transition-colors duration-200 leading-snug">
                          {item.title}
                        </span>
                        <span className="hidden sm:inline text-[11px] uppercase tracking-[0.18em] text-ink-muted shrink-0">
                          {item.season}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0 pl-7 sm:pl-0">
                        <span className="text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.16em] tabular-nums text-ink-muted">
                          {item.countLabel}
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-xs text-ink-muted group-hover:text-accent-biking transition-transform duration-200 group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </div>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Right 5 columns: Contrasting Visual Duo (Real Kaftan on Mannequin + Cut-out Croqui) */}
          <div className="lg:col-span-5">
            <div className="relative grid grid-cols-12 gap-3 sm:gap-4 items-end">
              <figure className="col-span-7 border border-[var(--hairline)] bg-warm">
                <div className="aspect-[3/4] overflow-hidden">
                  <img
                    src={IDENTITY.heroVisuals.mannequin.src}
                    alt={IDENTITY.heroVisuals.mannequin.alt}
                    decoding="async"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <figcaption className="px-2.5 sm:px-3 py-2 border-t border-[var(--hairline)] text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-ink-muted leading-snug">
                  {IDENTITY.heroVisuals.mannequin.caption}
                </figcaption>
              </figure>

              <figure className="col-span-5 flex flex-col items-center justify-end pb-1">
                <div className="w-full flex items-end justify-center pt-3">
                  <img
                    src={IDENTITY.heroVisuals.croqui.src}
                    alt={IDENTITY.heroVisuals.croqui.alt}
                    decoding="async"
                    className="max-h-[280px] sm:max-h-[420px] w-auto object-contain"
                  />
                </div>
                <figcaption className="mt-3 pt-2 w-full border-t border-[var(--hairline)] text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] text-ink-muted text-right leading-snug">
                  {IDENTITY.heroVisuals.croqui.caption}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
