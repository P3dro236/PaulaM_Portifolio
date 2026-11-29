import { useEffect, useRef, useState } from 'react';
import { IDENTITY } from '../data/identity.js';

export default function TopNav() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  const handleScrollTop = (event) => {
    event.preventDefault();
    setMobileOpen(false);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  };

  // Mobile drawer jump uses instant scroll so closing the drawer never conflicts
  // with lingering smooth-scroll momentum during immediate follow-up taps.
  const handleMobileLinkClick = (event, href) => {
    event.preventDefault();
    setMobileOpen(false);
    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      window.history.replaceState(null, '', href);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-paper/95 backdrop-blur-xs border-b border-[var(--hairline)]">
      <nav
        aria-label="Navegação principal"
        className="relative max-w-[1440px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16"
      >
        <div className="h-14 flex items-center justify-between gap-6">
          <a
            href="#hero"
            onClick={handleScrollTop}
            aria-label="Voltar ao topo — PAULA M.MIOTTO"
            className="inline-flex items-center gap-3 min-h-[44px] pr-2 text-ink-deep hover:text-accent-biking transition-colors duration-200"
          >
            <span className="font-serif text-2xl font-semibold tracking-[0.06em] leading-none">
              {IDENTITY.monogram}
            </span>
            <span className="hidden sm:inline-block h-3.5 w-px bg-[var(--hairline)]" aria-hidden="true" />
            <span className="hidden sm:inline-block text-[11px] uppercase tracking-[0.22em] text-ink-muted">
              {IDENTITY.name}
            </span>
          </a>

          <ul className="hidden md:flex items-center gap-6 lg:gap-8">
            {IDENTITY.navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="text-[11px] uppercase tracking-[0.22em] text-ink-primary hover:text-accent-biking transition-colors duration-200 py-2"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-ink-deep hover:text-accent-biking transition-colors duration-200"
          >
            {mobileOpen ? (
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 4L16 16M16 4L4 16" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            ) : (
              <svg width="22" height="20" viewBox="0 0 22 20" fill="none" aria-hidden="true">
                <path d="M2 5H20M2 10H20M2 15H14" stroke="currentColor" strokeWidth="1.25" />
              </svg>
            )}
          </button>
        </div>

        {mobileOpen && (
          <div
            id="mobile-nav-drawer"
            className="md:hidden absolute inset-x-0 top-full border-y border-[var(--hairline)] px-4 sm:px-6 py-3 pb-5 bg-paper z-50"
          >
            <ul className="flex flex-col divide-y divide-[var(--hairline)]">
              {IDENTITY.navLinks.map((link, index) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(event) => handleMobileLinkClick(event, link.href)}
                    className="flex items-center justify-between min-h-[48px] py-3 text-xs uppercase tracking-[0.2em] text-ink-primary hover:text-accent-biking transition-colors duration-200"
                  >
                    <span>{link.label}</span>
                    <span className="tabular-nums text-xs text-ink-muted">
                      /{String(index + 1).padStart(2, '0')}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </nav>
    </header>
  );
}
