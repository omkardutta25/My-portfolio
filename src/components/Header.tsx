import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronLeft, PauseCircle, Sparkles } from 'lucide-react';
import { COMPANY_CONFIG, EXECUTIVE_PROFILE, SOCIAL_LINKS } from '../data/portfolioData';

export type ActiveView = 'home' | 'finance' | 'resume';

interface HeaderProps {
  activeView: ActiveView;
  isLightSurface: boolean;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onNavigateHome: () => void;
  onNavigateWork: () => void;
  onNavigateFinance: () => void;
  onNavigateResume: () => void;
  onOpenContact: () => void;
}

export function Header({
  activeView,
  isLightSurface,
  reducedMotion,
  onToggleReducedMotion,
  onNavigateHome,
  onNavigateWork,
  onNavigateFinance,
  onNavigateResume,
  onOpenContact,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressPlaneRef = useRef<HTMLDivElement>(null);
  const progressTrackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    let targetRatio = 0;
    let currentRatio = 0;
    let rafId: number | null = null;
    let lastTime = 0;

    const getScrollRatio = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const paint = (ratio: number) => {
      const clamped = Math.min(1, Math.max(0, ratio));
      const bar = progressBarRef.current;
      const plane = progressPlaneRef.current;
      const track = progressTrackRef.current;
      const trackWidth = track ? track.clientWidth : 1000;
      // Keep the entire fighter jet nose-to-nozzle cleanly visible from 0% to 100% scroll
      const padLeft = trackWidth >= 640 ? 54 : 42;
      const padRight = 10;
      const usableWidth = Math.max(80, trackWidth - padLeft - padRight);
      const jetNoseX = padLeft + clamped * usableWidth;

      if (bar) {
        const tailClipX = Math.max(0, jetNoseX - 24);
        const rightPx = Math.max(0, trackWidth - tailClipX);
        bar.style.clipPath = `inset(0 ${rightPx.toFixed(1)}px 0 0)`;
        bar.style.opacity = clamped > 0.004 ? '1' : '0';
      }
      if (plane && track) {
        const planeX = jetNoseX - 52;
        plane.style.transform = `translate3d(${planeX.toFixed(2)}px, -50%, 0)`;
      }
    };

    const step = (now: number) => {
      const dt = lastTime ? Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000)) : 0.016;
      lastTime = now;
      const diff = targetRatio - currentRatio;
      if (reducedMotion || Math.abs(diff) < 0.0004) {
        currentRatio = targetRatio;
        paint(currentRatio);
        rafId = null;
        lastTime = 0;
        return;
      }
      // Smooth, frame-rate-independent damping for silky fluid flight
      const ease = 1 - Math.exp(-dt * 12);
      currentRatio += diff * ease;
      paint(currentRatio);
      rafId = window.requestAnimationFrame(step);
    };

    const scheduleUpdate = () => {
      targetRatio = getScrollRatio();
      if (reducedMotion) {
        currentRatio = targetRatio;
        paint(currentRatio);
        return;
      }
      if (rafId === null) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(step);
      }
    };

    targetRatio = getScrollRatio();
    currentRatio = targetRatio;
    paint(currentRatio);

    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [activeView, reducedMotion]);

  const useLight = isLightSurface && activeView === 'home' && !menuOpen;

  const navItems = [
    {
      id: 'work',
      label: 'Profile',
      active: false,
      onClick: () => {
        setMenuOpen(false);
        onNavigateWork();
      },
    },
    {
      id: 'finance',
      label: 'Finance',
      active: activeView === 'finance',
      onClick: () => {
        setMenuOpen(false);
        onNavigateFinance();
      },
    },
    {
      id: 'resume',
      label: 'Resume',
      active: activeView === 'resume',
      onClick: () => {
        setMenuOpen(false);
        onNavigateResume();
      },
    },
    {
      id: 'contact',
      label: 'Contact',
      active: false,
      onClick: () => {
        setMenuOpen(false);
        onOpenContact();
      },
    },
  ];

  const socialRows = [
    {
      id: 'linkedin',
      label: 'LinkedIn',
      handle: 'in/reodomkar',
      href: SOCIAL_LINKS.linkedin,
      ariaLabel: 'Connect with Omkar Dutta on LinkedIn',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      handle: '@reodomkar',
      href: SOCIAL_LINKS.instagram,
      ariaLabel: 'Follow Omkar Dutta on Instagram',
    },
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      handle: SOCIAL_LINKS.whatsappDisplay,
      href: SOCIAL_LINKS.whatsappUrl,
      ariaLabel: `Message Omkar Dutta on WhatsApp at ${SOCIAL_LINKS.whatsappDisplay}`,
    },
  ];

  return (
    <>
      <header
        data-theme={useLight ? 'light' : 'dark'}
        className={`no-print pt-safe fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
          useLight
            ? 'text-[#09090B] bg-[#FAFAFA]/96 border-b border-black/[0.06]'
            : 'text-white bg-[#09090B]/96 border-b border-white/[0.06]'
        }`}
      >
        <div className="mx-auto flex h-14 sm:h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-6 md:px-10">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            {activeView !== 'home' && !menuOpen && (
              <button
                type="button"
                data-no-sheen="true"
                data-testid="mobile-header-back"
                aria-label="Back to Overview"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigateHome();
                }}
                className="md:hidden -ml-1.5 inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-0.5 rounded-full pr-2 text-sm font-medium text-[#38BDF8] active:opacity-70"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                <span>Back</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigateHome();
              }}
              className={`min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 text-[15px] font-semibold tracking-[-0.02em] transition-opacity duration-200 hover:opacity-75 cursor-pointer ${
                activeView !== 'home' && !menuOpen ? 'hidden md:inline-flex' : ''
              }`}
            >
              {EXECUTIVE_PROFILE.name}
            </button>

            <a
              href={COMPANY_CONFIG.links.mainSite}
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden sm:inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap shrink-0 border-l pl-4 text-xs font-medium transition-opacity duration-200 hover:opacity-100 ${
                useLight
                  ? 'border-black/15 text-[#52525B]'
                  : 'border-white/15 text-[#A1A1AA]'
              }`}
              aria-label="Return to Desi Muchads main website"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{COMPANY_CONFIG.shortName}</span>
            </a>
          </div>

          {/* Desktop Navigation */}
          <div className="flex items-center gap-3 md:gap-7">
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-8"
              onMouseLeave={() => setHoveredNav(null)}
            >
              {navItems.map((item) => {
                const isDimmed = hoveredNav !== null && hoveredNav !== item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setHoveredNav(item.id)}
                    onFocus={() => setHoveredNav(item.id)}
                    onBlur={() => setHoveredNav(null)}
                    onClick={item.onClick}
                    aria-current={item.active ? 'page' : undefined}
                    className={`link-underline min-h-[44px] whitespace-nowrap shrink-0 py-1 text-sm font-medium transition-opacity duration-200 cursor-pointer ${
                      isDimmed ? 'opacity-50' : 'opacity-100'
                    } ${item.active ? 'underline underline-offset-4' : ''}`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Reduced Motion Mode toggle moved to top bar with clear icon */}
            <button
              type="button"
              role="switch"
              aria-checked={reducedMotion}
              aria-label={reducedMotion ? 'Turn motion effects on' : 'Turn reduced motion mode on'}
              title={reducedMotion ? 'Reduced Motion: On (click for full motion)' : 'Motion: On (click to reduce motion)'}
              data-testid="header-reduced-motion-toggle"
              data-no-sheen="true"
              onClick={onToggleReducedMotion}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium transition-colors duration-200 cursor-pointer shrink-0 ${
                reducedMotion
                  ? 'border-[#A78BFA]/70 bg-[#A78BFA]/18 text-[#DDD6FE]'
                  : useLight
                    ? 'border-black/15 bg-black/[0.04] text-[#27272A] hover:border-black/30'
                    : 'border-white/15 bg-white/[0.05] text-[#E4E4E7] hover:border-white/35 hover:text-white'
              }`}
            >
              {reducedMotion ? (
                <PauseCircle className="h-4 w-4 text-[#C4B5FD]" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline whitespace-nowrap">
                {reducedMotion ? 'Still' : 'Motion'}
              </span>
            </button>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close Global Menu' : 'Open Global Menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-global-menu"
              className="md:hidden relative flex h-11 w-11 items-center justify-center rounded-lg transition-colors hover:bg-white/[0.06] cursor-pointer shrink-0"
            >
              <span className="sr-only">
                {menuOpen ? 'Close Global Menu' : 'Open Global Menu'}
              </span>
              <span
                aria-hidden="true"
                className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ease-out ${
                  menuOpen ? 'translate-y-0 rotate-45' : '-translate-y-[4px] rotate-0'
                }`}
              />
              <span
                aria-hidden="true"
                className={`absolute h-[1.5px] w-5 bg-current transition-transform duration-300 ease-out ${
                  menuOpen ? 'translate-y-0 -rotate-45' : 'translate-y-[4px] rotate-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Smooth Laminar Fighter Jet Scroll Progress Bar */}
        <div
          ref={progressTrackRef}
          aria-hidden="true"
          data-testid="jet-progress-rail"
          className="pointer-events-none absolute inset-x-0 bottom-[-2px] h-[5px] overflow-visible"
        >
          <div
            ref={progressBarRef}
            style={{ clipPath: 'inset(0 100% 0 0)', opacity: 0 }}
            className="relative h-full w-full overflow-hidden will-change-[clip-path,opacity]"
          >
            {/* Outer warm atmospheric heat trail */}
            <div className="jet-flame-outer absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-r-full" />
            {/* Luminous white-gold plasma core */}
            <div className="jet-flame-core absolute inset-x-0 top-1/2 h-[1.4px] -translate-y-1/2 rounded-r-full" />
            {/* Flowing Mach shock diamond highlights */}
            <div className="jet-flame-diamonds absolute left-0 top-1/2 h-[2.5px] -translate-y-1/2 opacity-85" />
          </div>

          {/* Supersonic Delta-Wing Fighter Jet */}
          <div
            ref={progressPlaneRef}
            data-testid="scroll-progress-airplane"
            style={{ transform: 'translate3d(-34px, -50%, 0)' }}
            className="absolute left-0 top-1/2 flex h-7 w-14 items-center justify-end will-change-transform"
          >
            {/* Soft laminar heat haze exiting twin nozzles */}
            <div className="jet-heat-haze pointer-events-none -mr-2.5 flex items-center">
              <span className="h-[4px] w-6 rounded-l-full bg-gradient-to-r from-transparent via-[#F97316]/65 to-[#FDE68A]/90 blur-[1px]" />
            </div>
            <svg
              viewBox="0 0 48 24"
              fill="none"
              className="h-6 w-11 drop-shadow-[0_0_8px_rgba(249,115,22,0.48)]"
            >
              {/* Sculpted smooth afterburner exhaust cones */}
              <g className="jet-nozzle-plume">
                <path
                  d="M2 10.6 Q10 9.1 17 8.8 L17 12.1 Q10 11.8 2 10.6 Z M2 13.4 Q10 12.2 17 11.9 L17 15.2 Q10 14.9 2 13.4 Z"
                  fill="url(#jetFireOuter)"
                />
                {/* Steady incandescent inner core */}
                <path
                  d="M9 10.45 L17 9.65 L17 11.25 Z M9 13.55 L17 12.75 L17 14.35 Z"
                  fill="#FFFBEB"
                  fillOpacity="0.92"
                />
              </g>
              {/* Supersonic delta-wing fighter jet silhouette facing right */}
              <path
                d="M45 12 L36.5 10.2 L27.5 9.4 L21.5 3 L19.2 3 L22.4 9.7 L18.2 9.9 L15.5 6.8 L14 6.8 L15.6 12 L14 17.2 L15.5 17.2 L18.2 14.1 L22.4 14.3 L19.2 21 L21.5 21 L27.5 14.6 L36.5 13.8 L45 12 Z"
                fill={useLight ? '#18181B' : '#F4F4F5'}
              />
              {/* Cockpit canopy glint */}
              <ellipse cx="34.5" cy="12" rx="3.4" ry="1.15" fill="#38BDF8" fillOpacity="0.95" />
              {/* Center spine detail */}
              <line x1="19" y1="12" x2="40" y2="12" stroke="#09090B" strokeOpacity="0.38" strokeWidth="0.8" />
              <defs>
                <linearGradient id="jetFireOuter" x1="2" y1="12" x2="17" y2="12" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#A855F7" stopOpacity="0" />
                  <stop offset="30%" stopColor="#F43F5E" stopOpacity="0.7" />
                  <stop offset="68%" stopColor="#F97316" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#FEF08A" stopOpacity="1" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Navigation Overlay */}
      <div
        id="mobile-global-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Global Navigation Menu"
        aria-hidden={!menuOpen}
        className={`no-print pt-safe pb-safe fixed inset-0 z-40 flex flex-col justify-between bg-[#09090B]/98 px-7 pt-20 pb-8 transition-all duration-300 md:hidden ${
          menuOpen
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="flex flex-col gap-5">
          <button
            type="button"
            data-no-sheen="true"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
            className="-ml-1.5 inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-0.5 text-sm font-medium text-[#38BDF8] active:opacity-70"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            <span>Back</span>
          </button>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {[
              {
                id: 'home',
                label: 'Overview',
                onClick: () => {
                  setMenuOpen(false);
                  onNavigateHome();
                },
              },
              ...navItems,
            ].map((item, idx) => (
              <button
                key={item.id}
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                onClick={item.onClick}
                style={{
                  transitionDelay: menuOpen ? `${idx * 50 + 40}ms` : '0ms',
                }}
                className={`min-h-[52px] text-left text-4xl font-bold tracking-[-0.03em] text-white transition-all duration-300 hover:text-[#38BDF8] cursor-pointer ${
                  menuOpen
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-6 opacity-0'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Desi Muchads studio cross-links */}
          <div className="flex flex-col gap-1 border-t border-white/10 pt-5 text-sm">
            <a
              href={COMPANY_CONFIG.links.mainSite}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={menuOpen ? 0 : -1}
              className="flex min-h-[44px] items-center justify-between text-[#E4E4E7] hover:text-white"
            >
              <span className="inline-flex items-center gap-2">
                <ArrowLeft className="h-4 w-4 text-[#A1A1AA]" aria-hidden="true" />
                <span>{COMPANY_CONFIG.shortName}</span>
              </span>
              <ArrowUpRight className="h-4 w-4 text-[#71717A]" aria-hidden="true" />
            </a>
            <a
              href={COMPANY_CONFIG.links.about}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={menuOpen ? 0 : -1}
              className="flex min-h-[44px] items-center justify-between text-[#A1A1AA] hover:text-white"
            >
              <span>About &amp; Leadership</span>
              <ArrowUpRight className="h-4 w-4 text-[#71717A]" aria-hidden="true" />
            </a>
            <a
              href={COMPANY_CONFIG.links.unitEconomics}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={menuOpen ? 0 : -1}
              className="flex min-h-[44px] items-center justify-between text-[#A1A1AA] hover:text-white"
            >
              <span>Unit Economics Service</span>
              <ArrowUpRight className="h-4 w-4 text-[#71717A]" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div
          className={`border-t border-white/10 pt-5 transition-all duration-300 ${
            menuOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}
          style={{ transitionDelay: menuOpen ? '220ms' : '0ms' }}
        >
          <p className="font-mono text-xs text-[#A1A1AA] mb-3">
            {EXECUTIVE_PROFILE.email}
          </p>
          <div className="flex flex-col gap-2">
            {socialRows.map((profile) => (
              <a
                key={profile.id}
                href={profile.href}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
                aria-label={profile.ariaLabel}
                className="flex min-h-[44px] items-center justify-between rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-[#E4E4E7] transition-colors active:bg-white/[0.08]"
              >
                <span className="font-medium text-white">{profile.label}</span>
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#A1A1AA]">
                  <span>{profile.handle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
