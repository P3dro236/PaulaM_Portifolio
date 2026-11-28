import { IDENTITY } from '../data/identity.js';

export default function HeroSection() {
  return (
    <section
      id="hero"
      aria-label="Apresentação do Portfólio"
      className="bg-paper text-ink-primary border-b border-[var(--hairline)]"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-16 pt-10 pb-16 md:pt-16 md:pb-24">
        {/* Top editorial register bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--hairline)] pb-4 mb-10 md:mb-14">
          <p className="text-[11px] uppercase tracking-[0.24em] text-ink-muted">
            {IDENTITY.documentType} · {IDENTITY.role} · {IDENTITY.location}
          </p>
          <span
            aria-hidden="true"
            className="font-serif text-lg tracking-[0.12em] text-ink-deep"
          >
            {IDENTITY.monogram}
          </span>
        </div>

        {/* Main Asymmetric Editorial Composition */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Left 7 columns: Monumental Display + Curatorial Index */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-12 lg:pr-6">
            <div>
              <h1
                className="font-serif font-normal text-ink-deep leading-[0.88] tracking-[-0.025em]"
                style={{ fontSize: 'clamp(3.25rem, 8.6vw, 7.25rem)' }}
              >
                <span className="block">PAULA</span>
                <span className="block pl-6 sm:pl-14 md:pl-20 italic font-normal text-ink-primary">
                  M.MIOTTO
                </span>
              </h1>

              <p className="mt-8 max-w-md text-sm sm:text-base leading-relaxed font-light text-ink-primary">
                Pesquisa cromática, coleções cápsula, modelagem autoral e estudos têxteis desenvolvidos em {IDENTITY.role} — {IDENTITY.location}.
              </p>
            </div>

            {/* Interactive Curatorial Index 01-05 */}
            <div className="border-t border-[var(--hairline)] pt-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] uppercase tracking-[0.24em] text-ink-muted">
                  Sumário Curatorial
                </span>
                <span className="text-[11px] uppercase tracking-[0.22em] tabular-nums text-ink-muted">
                  01 — 05
                </span>
              </div>

              <ol className="divide-y divide-[var(--hairline)] border-b border-[var(--hairline)]">
                {IDENTITY.curatorialIndex.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      className="group flex items-baseline justify-between gap-4 py-3.5 min-h-[44px] transition-colors duration-200 hover:text-accent-biking"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span className="text-[11px] uppercase tracking-[0.2em] tabular-nums text-ink-muted group-hover:text-accent-biking transition-colors duration-200">
                          {item.number}
                        </span>
                        <span className="font-serif text-xl sm:text-2xl text-ink-deep group-hover:text-accent-biking transition-colors duration-200 truncate">
                          {item.title}
                        </span>
                        <span className="hidden sm:inline text-[11px] uppercase tracking-[0.18em] text-ink-muted">
                          {item.season}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[11px] uppercase tracking-[0.16em] tabular-nums text-ink-muted">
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
                <figcaption className="px-3 py-2.5 border-t border-[var(--hairline)] text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  {IDENTITY.heroVisuals.mannequin.caption}
                </figcaption>
              </figure>

              <figure className="col-span-5 flex flex-col items-center justify-end pb-1">
                <div className="w-full flex items-end justify-center pt-4">
                  <img
                    src={IDENTITY.heroVisuals.croqui.src}
                    alt={IDENTITY.heroVisuals.croqui.alt}
                    decoding="async"
                    className="max-h-[340px] sm:max-h-[420px] w-auto object-contain"
                  />
                </div>
                <figcaption className="mt-3 pt-2 w-full border-t border-[var(--hairline)] text-[10px] uppercase tracking-[0.18em] text-ink-muted text-right">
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
