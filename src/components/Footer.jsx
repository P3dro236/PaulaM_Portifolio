import { IDENTITY } from '../data/identity.js';

export default function Footer() {
  return (
    <footer className="bg-paper text-ink-primary border-t border-[var(--hairline)]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-16 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="font-serif text-2xl font-semibold tracking-[0.06em] text-ink-deep leading-none">
            {IDENTITY.monogram}
          </span>
          <span className="h-4 w-px bg-[var(--hairline)]" aria-hidden="true" />
          <span className="text-xs uppercase tracking-[0.2em] text-ink-primary">
            {IDENTITY.name} · {IDENTITY.role}
          </span>
        </div>

        <a
          href={IDENTITY.footerCredit.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs tracking-[0.14em] text-ink-muted hover:text-ink-primary transition-colors duration-200"
        >
          {IDENTITY.footerCredit.label}
        </a>
      </div>
    </footer>
  );
}
