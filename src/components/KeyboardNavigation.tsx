import { useEffect } from 'react';

interface KeyboardNavigationProps {
  reducedMotion: boolean;
  disabled?: boolean;
}

/**
 * Enables smooth keyboard ArrowDown / ArrowUp / Home / End navigation between
 * major sections across the entire portfolio without hijacking inputs, sliders, or open dialogs.
 */
export function KeyboardNavigation({ reducedMotion, disabled = false }: KeyboardNavigationProps) {
  useEffect(() => {
    if (disabled) return;

    const getSections = (): HTMLElement[] => {
      return Array.from(
        document.querySelectorAll<HTMLElement>('main section, footer')
      ).filter((el) => el.getBoundingClientRect().height > 40);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      // Let open unified dialog boxes handle arrow keys themselves
      if (document.querySelector('[data-unified-box-nav="true"]')) {
        return;
      }

      // Avoid hijacking when mobile menu or contact modal is open
      if (document.querySelector('[role="dialog"][aria-modal="true"][aria-hidden="false"]')) {
        return;
      }

      const behavior: ScrollBehavior = reducedMotion ? 'auto' : 'smooth';

      if (e.key === 'Home') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior });
        return;
      }

      if (e.key === 'End') {
        e.preventDefault();
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const sections = getSections();
        if (sections.length === 0) return;

        const currentY = window.scrollY;
        const headerOffset = 68;

        if (e.key === 'ArrowDown') {
          const next = sections.find((s) => s.getBoundingClientRect().top > headerOffset + 24);
          if (next) {
            e.preventDefault();
            const top = Math.max(0, next.getBoundingClientRect().top + currentY - headerOffset);
            window.scrollTo({ top, behavior });
          }
        } else {
          const prevCandidates = sections.filter(
            (s) => s.getBoundingClientRect().top < headerOffset - 24
          );
          const prev = prevCandidates[prevCandidates.length - 1];
          if (prev) {
            e.preventDefault();
            const top = Math.max(0, prev.getBoundingClientRect().top + currentY - headerOffset);
            window.scrollTo({ top, behavior });
          } else if (currentY > 10) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior });
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [reducedMotion, disabled]);

  return null;
}
