import { useCallback, useEffect, useState } from 'react';
import { AccessibilityScene } from './components/AccessibilityScene';
import { AnimationScene } from './components/AnimationScene';
import { BalloonPlaygroundScene } from './components/BalloonPlaygroundScene';
import { ContactCTAScene } from './components/ContactCTAScene';
import { ContactModal } from './components/ContactModal';
import { CustomCursor } from './components/CustomCursor';
import { Dimension4DScene } from './components/Dimension4DScene';
import { Footer } from './components/Footer';
import { FreeTimeScene } from './components/FreeTimeScene';
import { GlobalAmbientAura } from './components/GlobalAmbientAura';
import { GlobalHoverSheen } from './components/GlobalHoverSheen';
import { ActiveView, Header } from './components/Header';
import { HeroScene } from './components/HeroScene';
import { PixelScene } from './components/PixelScene';
import { ResumeView } from './components/ResumeView';
import { FinanceSuiteView } from './components/FinanceSuiteView';
import { FestivalExperience } from './components/FestivalExperience';
import { KeyboardNavigation } from './components/KeyboardNavigation';
import { WorkSection } from './components/WorkSection';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [contactOpen, setContactOpen] = useState(false);
  const [isLightSurface, setIsLightSurface] = useState(false);

  // Respect system prefers-reduced-motion initially and allow live toggling in the top Header
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleNavigateHome = useCallback(() => {
    if (activeView !== 'home') {
      setActiveView('home');
      setIsLightSurface(false);
      window.requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [activeView, reducedMotion]);

  const handleNavigateWork = useCallback(() => {
    const scrollToWork = () => {
      const target = document.getElementById('work');
      if (target) {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    };

    if (activeView !== 'home') {
      setActiveView('home');
      setIsLightSurface(false);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(scrollToWork);
      });
    } else {
      scrollToWork();
    }
  }, [activeView, reducedMotion]);

  const handleNavigateFinance = useCallback(() => {
    setActiveView('finance');
    setIsLightSurface(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNavigateResume = useCallback(() => {
    setActiveView('resume');
    setIsLightSurface(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleReducedMotion = useCallback(() => {
    setReducedMotion((prev) => !prev);
  }, []);

  return (
    <div
      data-reduced-motion={reducedMotion ? 'true' : 'false'}
      data-view={activeView}
      className="relative min-h-screen bg-[#09090B] text-white"
    >
      {/* Fixed full-viewport hover aura synced smoothly across every page & scroll position */}
      <GlobalAmbientAura reducedMotion={reducedMotion} />

      {/* Always-visible 8px solid white dot cursor across dark and light elements */}
      <CustomCursor reducedMotion={reducedMotion} />

      {/* Front-page cursor-following hover sheen across white headings, white text, and buttons */}
      <GlobalHoverSheen reducedMotion={reducedMotion} />

      {/* Site-wide directional keyboard navigation (ArrowDown / ArrowUp / Home / End) */}
      <KeyboardNavigation reducedMotion={reducedMotion} disabled={contactOpen} />

      <div className="relative z-10">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#09090B]"
        >
          Skip to content
        </a>

        <Header
          activeView={activeView}
          isLightSurface={isLightSurface}
          reducedMotion={reducedMotion}
          onToggleReducedMotion={handleToggleReducedMotion}
          onNavigateHome={handleNavigateHome}
          onNavigateWork={handleNavigateWork}
          onNavigateFinance={handleNavigateFinance}
          onNavigateResume={handleNavigateResume}
          onOpenContact={() => setContactOpen(true)}
        />

        {activeView === 'resume' ? (
          <div id="main-content">
            <ResumeView onBackHome={handleNavigateHome} />
          </div>
        ) : activeView === 'finance' ? (
          <div id="main-content">
            <FinanceSuiteView
              onBackHome={handleNavigateHome}
              onOpenContact={() => setContactOpen(true)}
            />
          </div>
        ) : (
          <main id="main-content" className="relative bg-transparent">
            <HeroScene
              reducedMotion={reducedMotion}
              onNavigateFinance={handleNavigateFinance}
              onNavigateResume={handleNavigateResume}
              onOpenContact={() => setContactOpen(true)}
            />
            <PixelScene reducedMotion={reducedMotion} />
            <AnimationScene reducedMotion={reducedMotion} />
            <BalloonPlaygroundScene reducedMotion={reducedMotion} />
            <AccessibilityScene
              reducedMotion={reducedMotion}
              onLightSurfaceChange={setIsLightSurface}
            />
            <Dimension4DScene reducedMotion={reducedMotion} />
            <FreeTimeScene reducedMotion={reducedMotion} />
            <ContactCTAScene
              reducedMotion={reducedMotion}
              onOpenContact={() => setContactOpen(true)}
              onNavigateFinance={handleNavigateFinance}
              onNavigateResume={handleNavigateResume}
            />
            <WorkSection />
            {/* Dedicated non-overlapping festival section between Education/Leadership and social footer */}
            <FestivalExperience reducedMotion={reducedMotion} />
          </main>
        )}

        <Footer />
      </div>

      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </div>
  );
}
