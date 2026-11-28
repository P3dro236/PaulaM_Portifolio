import { useEffect, useRef } from 'react';

function getFocusableElements(container) {
  if (!container) return [];
  return Array.from(
    container.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);
}

/**
 * Shared accessible dialog hook separating open/close lifecycle (focus capture,
 * scroll lock, initial focus, focus restoration) from keyboard navigation so
 * changing `activeIndex` never steals focus or toggles body scroll lock.
 */
export function useAccessibleDialog({
  isOpen,
  dialogRef,
  initialFocusRef,
  itemCount,
  activeIndex,
  onClose,
  onNavigate,
}) {
  const previousFocusRef = useRef(null);

  // Lifecycle effect: runs ONLY on open/close transitions
  useEffect(() => {
    if (!isOpen) return undefined;

    previousFocusRef.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      initialFocusRef.current?.focus();
    }, 10);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      const prevEl = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prevEl && typeof prevEl.focus === 'function') {
        prevEl.focus();
      }
    };
  }, [isOpen, initialFocusRef]);

  // Keyboard navigation & focus-trap effect: updates safely when activeIndex changes
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === 'ArrowRight' && itemCount > 1) {
        event.preventDefault();
        onNavigate((activeIndex + 1) % itemCount);
        return;
      }
      if (event.key === 'ArrowLeft' && itemCount > 1) {
        event.preventDefault();
        onNavigate((activeIndex - 1 + itemCount) % itemCount);
        return;
      }
      if (event.key === 'Tab') {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current?.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current?.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, dialogRef, itemCount, activeIndex, onClose, onNavigate]);
}
