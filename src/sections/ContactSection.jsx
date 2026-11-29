import { useEffect, useRef, useState } from 'react';
import { IDENTITY } from '../data/identity.js';
import { useRevealOnce } from '../hooks/useRevealOnce.js';

function copyWithTextareaFallback(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  try {
    textarea.select();
    return Boolean(document.execCommand('copy'));
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export default function ContactSection() {
  const { ref, revealed } = useRevealOnce();
  const [copyStatus, setCopyStatus] = useState('idle');
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    let succeeded = false;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(IDENTITY.email);
        succeeded = true;
      } catch {
        succeeded = copyWithTextareaFallback(IDENTITY.email);
      }
    } else {
      succeeded = copyWithTextareaFallback(IDENTITY.email);
    }

    setCopyStatus(succeeded ? 'copied' : 'error');

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopyStatus('idle');
    }, 3000);
  };

  const copyLabel =
    copyStatus === 'copied'
      ? 'Copiado'
      : copyStatus === 'error'
        ? 'Selecione o e-mail'
        : 'Copiar e-mail';

  return (
    <section
      id="contato"
      ref={ref}
      data-revealed={revealed}
      aria-labelledby="contato-heading"
      className="reveal-band bg-warm text-ink-primary py-20 md:py-28"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left editorial headline */}
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-ink-muted mb-4">
              Contato · {IDENTITY.location}
            </p>
            <h2
              id="contato-heading"
              className="font-serif font-normal text-ink-deep leading-[0.98]"
              style={{ fontSize: 'clamp(2.25rem, 4.8vw, 4rem)' }}
            >
              Conversas, projetos &amp; curadoria
            </h2>
            <p className="mt-5 text-sm sm:text-base leading-relaxed font-light text-ink-primary max-w-md">
              Para oportunidades em Design de Moda, colaborações criativas ou informações sobre as coleções apresentadas.
            </p>
          </div>

          {/* Right direct channels (Email + Instagram only; no fake form, no PDF download) */}
          <div className="lg:col-span-7 divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
            {/* Email */}
            <div className="py-6 sm:py-7 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.22em] text-ink-muted mb-1.5">
                    E-mail
                  </span>
                  <a
                    href={`mailto:${IDENTITY.email}`}
                    className="font-serif text-2xl sm:text-3xl text-ink-deep hover:text-accent-biking transition-colors duration-200 break-all"
                  >
                    {IDENTITY.email}
                  </a>
                </div>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copiar endereço de e-mail"
                  className="inline-flex items-center gap-2 min-h-[44px] px-4 border border-[var(--hairline)] bg-paper text-[11px] uppercase tracking-[0.2em] text-ink-deep hover:border-accent-biking hover:text-accent-biking transition-colors duration-200 cursor-pointer shrink-0"
                >
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <rect x="5" y="5" width="9" height="9" stroke="currentColor" strokeWidth="1.25" />
                    <path d="M11 5V2H2V11H5" stroke="currentColor" strokeWidth="1.25" />
                  </svg>
                  <span aria-live="polite">{copyLabel}</span>
                </button>
              </div>

              {IDENTITY.emailVerificationNotice && (
                <p className="text-xs leading-relaxed text-ink-muted border-l border-[var(--hairline)] pl-3">
                  {IDENTITY.emailVerificationNotice}
                </p>
              )}
            </div>

            {/* Instagram */}
            <div className="py-6 sm:py-7 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="block text-[11px] uppercase tracking-[0.22em] text-ink-muted mb-1.5">
                  Instagram
                </span>
                <a
                  href={IDENTITY.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 font-serif text-2xl sm:text-3xl text-ink-deep hover:text-accent-biking transition-colors duration-200"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.4" />
                    <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                  </svg>
                  <span>{IDENTITY.instagram.handle}</span>
                </a>
              </div>

              <span className="text-[11px] uppercase tracking-[0.22em] text-ink-muted">
                {IDENTITY.location}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
