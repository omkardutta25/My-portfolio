import { useEffect, useRef, useState } from 'react';
import { Activity, Check, Gauge, Radio, SlidersHorizontal } from 'lucide-react';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { clamp, easeInOutCubic, easeOutCubic, inverseLerp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface AccessibilitySceneProps {
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onLightSurfaceChange: (isLight: boolean) => void;
}

export function AccessibilityScene({
  reducedMotion,
  onToggleReducedMotion,
  onLightSurfaceChange,
}: AccessibilitySceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const irisLayerRef = useRef<HTMLDivElement>(null);
  const darkReturnRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const contrastBarRef = useRef<HTMLDivElement>(null);

  const [demoTabIndex, setDemoTabIndex] = useState(0);
  const [ga4Enabled, setGa4Enabled] = useState(true);
  const [metaCapiEnabled, setMetaCapiEnabled] = useState(true);

  const smoothProgressRef = useRef(0);
  const lastLightRef = useRef(false);
  const onLightChangeRef = useRef(onLightSurfaceChange);
  onLightChangeRef.current = onLightSurfaceChange;

  const { targetProgressRef, isVisible, isVisibleRef } = useScrollProgress(containerRef, {
    disabled: reducedMotion,
  });

  // Auto-cycle live keyboard Tab focus halo preview when visible and motion is enabled
  useEffect(() => {
    if (reducedMotion || !isVisible) return;
    const interval = window.setInterval(() => {
      setDemoTabIndex((prev) => (prev + 1) % 3);
    }, 1700);
    return () => window.clearInterval(interval);
  }, [reducedMotion, isVisible]);

  // In reduced motion mode, report light header if this section sits under the top bar
  useEffect(() => {
    if (!reducedMotion) return;
    const el = containerRef.current;
    if (!el) return;

    const checkHeaderOverlap = () => {
      const rect = el.getBoundingClientRect();
      const overlapsHeader = rect.top <= 48 && rect.bottom >= 48;
      if (overlapsHeader !== lastLightRef.current) {
        lastLightRef.current = overlapsHeader;
        onLightChangeRef.current(overlapsHeader);
      }
    };

    checkHeaderOverlap();
    window.addEventListener('scroll', checkHeaderOverlap, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkHeaderOverlap);
      if (lastLightRef.current) {
        lastLightRef.current = false;
        onLightChangeRef.current(false);
      }
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) return;

    let hasDrawnOnce = false;
    let lastDrawnP = -1;

    if (irisLayerRef.current) {
      irisLayerRef.current.style.clipPath = 'circle(0% at 50% 50%)';
    }
    if (darkReturnRef.current) {
      darkReturnRef.current.style.visibility = 'hidden';
      darkReturnRef.current.style.clipPath = 'none';
    }

    const drawFrame = (_time: number, dt: number) => {
      const targetP = targetProgressRef.current;
      smoothProgressRef.current = lerp(
        smoothProgressRef.current,
        targetP,
        Math.min(1, dt * 11)
      );
      const p = smoothProgressRef.current;

      if (hasDrawnOnce && Math.abs(p - lastDrawnP) < 0.0003) {
        return;
      }
      hasDrawnOnce = true;
      lastDrawnP = p;

      // Circular iris wipe in: 0.02 -> 0.34
      const irisT = easeInOutCubic(inverseLerp(0.02, 0.34, p));
      if (irisLayerRef.current) {
        if (irisT >= 0.995) {
          irisLayerRef.current.style.clipPath = 'none';
        } else {
          const irisRadius = lerp(0, 118, irisT);
          irisLayerRef.current.style.clipPath = `circle(${irisRadius.toFixed(2)}% at 50% 50%)`;
        }
      }

      // Dark geometric frame expansion returning seamlessly to #09090B: 0.78 -> 0.99
      const darkT = easeInOutCubic(inverseLerp(0.78, 0.99, p));
      if (darkReturnRef.current) {
        if (darkT <= 0.005) {
          darkReturnRef.current.style.visibility = 'hidden';
          darkReturnRef.current.style.clipPath = 'none';
        } else if (darkT >= 0.995) {
          darkReturnRef.current.style.visibility = 'visible';
          darkReturnRef.current.style.clipPath = 'none';
        } else {
          const insetPct = lerp(50, 0, darkT);
          const radiusPx = lerp(24, 0, darkT);
          darkReturnRef.current.style.visibility = 'visible';
          darkReturnRef.current.style.clipPath = `inset(${insetPct.toFixed(2)}% ${insetPct.toFixed(
            2
          )}% ${insetPct.toFixed(2)}% ${insetPct.toFixed(2)}% round ${radiusPx.toFixed(0)}px)`;
        }
      }

      // Notify header when light iris covers top navigation bar
      const shouldBeLight = isVisibleRef.current && irisT > 0.58 && darkT < 0.75;
      if (shouldBeLight !== lastLightRef.current) {
        lastLightRef.current = shouldBeLight;
        onLightChangeRef.current(shouldBeLight);
      }

      // Content entrance and subtle exit
      if (contentRef.current) {
        const enter = easeOutCubic(inverseLerp(0.14, 0.38, p));
        const exit = 1 - inverseLerp(0.74, 0.88, p);
        const opacity = clamp(enter * exit, 0, 1);
        const ty = lerp(24, 0, enter);
        contentRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        contentRef.current.style.opacity = opacity.toFixed(3);
      }

      // Animate Core Web Vitals & contrast meter bar fill
      if (contrastBarRef.current) {
        const fillT = easeOutCubic(inverseLerp(0.22, 0.54, p));
        contrastBarRef.current.style.transform = `scaleX(${fillT.toFixed(4)})`;
      }
    };

    const unsubscribe = rafLoop.subscribe('accessibility-scene', drawFrame, isVisibleRef.current);

    return () => {
      unsubscribe();
      if (lastLightRef.current) {
        lastLightRef.current = false;
        onLightChangeRef.current(false);
      }
    };
  }, [reducedMotion, targetProgressRef, isVisibleRef]);

  useEffect(() => {
    if (!reducedMotion) {
      rafLoop.setActive('accessibility-scene', isVisible);
      if (!isVisible && lastLightRef.current) {
        lastLightRef.current = false;
        onLightChangeRef.current(false);
      }
    }
  }, [isVisible, reducedMotion]);

  const innerContent = (
    <div
      ref={contentRef}
      className="light-surface relative z-10 mx-auto flex w-full max-w-[1040px] flex-col items-center px-4 pt-12 text-center sm:px-6 sm:pt-0 will-change-transform"
    >
      <h2 className="narrative-headline text-[#09090B]">
        <span className="block">with crystal-clear</span>
        <span className="block">tracking &amp; speed.</span>
      </h2>

      <p className="mt-3.5 max-w-[56ch] text-sm leading-relaxed text-[#52525B] sm:mt-5 sm:text-[17px]">
        Server-side conversion APIs, 100/100 Core Web Vitals, AAA legibility, and first-class
        mobile accessibility engineered into every funnel.
      </p>

      {/* Interactive Attribution, Speed & Accessibility Showcase Panel */}
      <div className="mt-6 grid w-full max-w-[840px] grid-cols-1 gap-3.5 text-left sm:mt-10 sm:gap-4 md:grid-cols-2">
        {/* Live Attribution & Keyboard Focus Primitives */}
        <div className="rounded-2xl border border-black/10 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#09090B]">
              <Radio className="h-4 w-4 text-[#059669]" aria-hidden="true" />
              <span>Server-Side Attribution Stack</span>
            </span>
            <span className="font-mono text-[11px] text-[#52525B]">Tab ⇥</span>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:mt-5 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setDemoTabIndex(0);
                setGa4Enabled((v) => !v);
              }}
              aria-pressed={ga4Enabled}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer ${
                ga4Enabled
                  ? 'border-[#09090B] bg-[#09090B] text-white'
                  : 'border-black/15 bg-[#FAFAFA] text-[#09090B]'
              } ${
                demoTabIndex === 0
                  ? 'ring-2 ring-[#4F46E5] ring-offset-2 ring-offset-white'
                  : ''
              }`}
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GA4 + GTM {ga4Enabled ? 'Live' : 'Paused'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDemoTabIndex(1);
                setMetaCapiEnabled((v) => !v);
              }}
              aria-pressed={metaCapiEnabled}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-black/15 bg-[#FAFAFA] px-3.5 py-2 text-xs font-semibold text-[#09090B] transition-all duration-200 hover:bg-black/[0.04] cursor-pointer ${
                demoTabIndex === 1
                  ? 'ring-2 ring-[#4F46E5] ring-offset-2 ring-offset-white'
                  : ''
              }`}
            >
              <Gauge className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>Meta CAPI {metaCapiEnabled ? '9.4/10' : 'Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => setDemoTabIndex(2)}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-black/15 bg-[#FAFAFA] px-3.5 py-2 text-xs font-semibold text-[#09090B] transition-all duration-200 hover:bg-black/[0.04] cursor-pointer ${
                demoTabIndex === 2
                  ? 'ring-2 ring-[#4F46E5] ring-offset-2 ring-offset-white'
                  : ''
              }`}
            >
              <Check className="h-3.5 w-3.5 text-[#059669]" aria-hidden="true" />
              <span>Google Ads Tag</span>
            </button>
          </div>
        </div>

        {/* Core Web Vitals & WCAG AAA Meter + Live Reduced Motion Toggle */}
        <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-4 shadow-sm sm:p-6">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs font-semibold text-[#09090B]">Core Web Vitals &amp; Contrast</span>
              <span className="font-mono text-xs font-semibold tabular-nums text-[#059669]">
                100/100 · AAA 21:1
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-black/[0.08]">
              <div
                ref={contrastBarRef}
                className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#4F46E5] via-[#0284C7] to-[#059669]"
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[11px] tabular-nums text-[#52525B]">
              <span>LCP 0.8s · CLS 0.00</span>
              <span>iOS &amp; Android Ready</span>
            </div>
          </div>

          <div className="mt-4 flex min-h-[44px] items-center justify-between gap-3 border-t border-black/[0.08] pt-3 sm:mt-5 sm:pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#09090B]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#4F46E5]" aria-hidden="true" />
              <span>Reduced Motion Mode</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              aria-label="Toggle Reduced Motion Mode"
              onClick={onToggleReducedMotion}
              className="inline-flex min-h-[44px] min-w-[48px] items-center justify-end cursor-pointer"
            >
              <span
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 ${
                  reducedMotion
                    ? 'border-[#4F46E5] bg-[#4F46E5]'
                    : 'border-black/15 bg-black/10'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    reducedMotion ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (reducedMotion) {
    return (
      <section
        ref={containerRef}
        aria-label="Tracking, Core Web Vitals, and Accessibility"
        data-testid="accessibility-scene"
        className="relative w-full bg-[#FAFAFA] py-20 text-[#09090B] sm:py-28"
      >
        {innerContent}
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      aria-label="Tracking, Core Web Vitals, and Accessibility"
      data-testid="accessibility-scene"
      className="relative h-[220vh] w-full bg-[#09090B] sm:h-[280vh]"
    >
      <div className="sticky-stage flex w-full items-center justify-center overflow-hidden bg-[#09090B]">
        {/* Circular Iris Wipe Light Surface */}
        <div
          ref={irisLayerRef}
          className="absolute inset-0 flex items-center justify-center bg-[#FAFAFA]"
        >
          {innerContent}
        </div>

        {/* Geometric Dark Return Wipe into Scene 6 */}
        <div
          ref={darkReturnRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 bg-[#09090B]"
        />
      </div>
    </section>
  );
}
