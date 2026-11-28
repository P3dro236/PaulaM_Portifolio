import PendingNotice from '../components/PendingNotice.jsx';
import { IDENTITY } from '../data/identity.js';
import { useRevealOnce } from '../hooks/useRevealOnce.js';

export default function AboutSection() {
  const { ref, revealed } = useRevealOnce();

  return (
    <section
      id="sobre"
      ref={ref}
      data-revealed={revealed}
      aria-labelledby="sobre-heading"
      className="reveal-band bg-warm text-ink-primary border-b border-[var(--hairline)] py-20 md:py-28"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Editorial Index & Heading */}
          <div className="lg:col-span-4 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.24em] text-ink-muted">
              Sobre a Autora
            </p>
            <h2
              id="sobre-heading"
              className="font-serif font-normal text-ink-deep leading-none"
              style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.6rem)' }}
            >
              {IDENTITY.name}
            </h2>
            <p className="text-xs uppercase tracking-[0.2em] text-ink-muted">
              {IDENTITY.role} · {IDENTITY.location}
            </p>
            <div className="pt-4">
              <span
                aria-hidden="true"
                className="inline-block font-serif text-5xl tracking-[0.06em] text-ink-deep/20 leading-none select-none"
              >
                {IDENTITY.monogram}
              </span>
            </div>
          </div>

          {/* Bio Content or Explicit [PENDENTE] Block */}
          <div className={IDENTITY.portrait.showFrame ? 'lg:col-span-5' : 'lg:col-span-8'}>
            {IDENTITY.bio.pending || IDENTITY.bio.paragraphs.length === 0 ? (
              <PendingNotice label={IDENTITY.bio.label} note={IDENTITY.bio.note} />
            ) : (
              <div className="space-y-4 text-base leading-relaxed font-light text-ink-primary">
                {IDENTITY.bio.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            )}
          </div>

          {/* Optional Configurable Portrait Frame */}
          {IDENTITY.portrait.showFrame && (
            <div className="lg:col-span-3">
              {IDENTITY.portrait.src ? (
                <figure className="border border-[var(--hairline)] bg-paper">
                  <img
                    src={IDENTITY.portrait.src}
                    alt={`Retrato de ${IDENTITY.name}`}
                    loading="lazy"
                    decoding="async"
                    className="w-full aspect-[3/4] object-cover"
                  />
                </figure>
              ) : (
                <div className="border border-dashed border-[var(--hairline)] bg-paper aspect-[3/4] p-6 flex flex-col justify-between">
                  <span className="font-serif text-3xl text-ink-deep/25 leading-none select-none" aria-hidden="true">
                    {IDENTITY.monogram}
                  </span>
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.2em] text-ink-deep font-medium mb-2">
                      {IDENTITY.portrait.label}
                    </p>
                    <p className="text-xs leading-relaxed text-ink-muted font-light">
                      {IDENTITY.portrait.note}
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
