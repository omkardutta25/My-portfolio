import { RefObject, useEffect, useRef, useState } from 'react';
import { computeScrollProgress } from '../utils/math';

export interface ScrollProgressResult {
  /** Direct ref to latest target progress [0, 1] for 60fps canvas reading without React re-renders */
  targetProgressRef: RefObject<number>;
  /** Direct ref to scroll velocity for squash-and-stretch / kinetic dynamics */
  velocityRef: RefObject<number>;
  /** Whether the runway container is currently intersecting the viewport */
  isVisible: boolean;
  /** Direct ref mirror of isVisible */
  isVisibleRef: RefObject<boolean>;
}

/**
 * Tracks normalized scroll progress [0, 1] of a sticky runway container and
 * observes visibility via IntersectionObserver so off-screen canvases pause cleanly.
 */
export function useScrollProgress(
  containerRef: RefObject<HTMLElement | null>,
  options?: {
    disabled?: boolean;
    onProgress?: (progress: number) => void;
  }
): ScrollProgressResult {
  const targetProgressRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const isVisibleRef = useRef<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const onProgressRef = useRef(options?.onProgress);
  onProgressRef.current = options?.onProgress;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const inView = rect.bottom >= -120 && rect.top <= vh + 120;
      if (inView !== isVisibleRef.current) {
        isVisibleRef.current = inView;
        setIsVisible(inView);
      }
      const next = computeScrollProgress(rect.top, rect.height, vh);
      const delta = next - targetProgressRef.current;
      velocityRef.current = delta;
      targetProgressRef.current = next;
      if (onProgressRef.current) {
        onProgressRef.current(next);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisibleRef.current = entry.isIntersecting;
        setIsVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          measure();
        }
      },
      { rootMargin: '120px 0px 120px 0px', threshold: 0 }
    );

    observer.observe(el);
    measure();

    if (options?.disabled) {
      return () => {
        observer.disconnect();
      };
    }

    const handleScroll = () => {
      measure();
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [containerRef, options?.disabled]);

  return {
    targetProgressRef,
    velocityRef,
    isVisible,
    isVisibleRef,
  };
}
