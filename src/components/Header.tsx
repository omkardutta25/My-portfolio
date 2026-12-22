import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { COMPANY_CONFIG, EXECUTIVE_PROFILE, SOCIAL_LINKS } from '../data/portfolioData';

export type ActiveView = 'home' | 'resume';

interface HeaderProps {
  activeView: ActiveView;
  isLightSurface: boolean;
  onNavigateHome: () => void;
  onNavigateWork: () => void;
  onNavigateResume: () => void;
  onOpenContact: () => void;
}

export function Header({
  activeView,
  isLightSurface,
  onNavigateHome,
  onNavigateWork,
  onNavigateResume,
  onOpenContact,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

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
    const updateProgress = () => {
      const bar = progressBarRef.current;
      if (!bar) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [activeView]);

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
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onNavigateHome();
              }}
              className="min-h-[44px] inline-flex items-center whitespace-nowrap shrink-0 text-[15px] font-semibold tracking-[-0.02em] transition-opacity duration-200 hover:opacity-75 cursor-pointer"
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

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close Global Menu' : 'Open Global Menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-global-menu"
            className="md:hidden relative flex h-11 w-11 items-center justify-center rounded-lg active:scale-95 transition-transform cursor-pointer shrink-0"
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

        {/* Hairline Scroll-Progress Timeline Bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] overflow-hidden"
        >
          <div
            ref={progressBarRef}
            style={{ transform: 'scaleX(0)' }}
            className={`h-full w-full origin-left will-change-transform ${
              useLight
                ? 'bg-gradient-to-r from-[#4F46E5] via-[#7C3AED] to-[#0284C7]'
                : 'bg-gradient-to-r from-[#38BDF8] via-[#A78BFA] to-[#C084FC]'
            }`}
          />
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
        <div className="flex flex-col gap-6">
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
                className={`min-h-[52px] text-left text-4xl font-bold tracking-[-0.03em] text-white transition-all duration-300 hover:text-[#38BDF8] active:scale-[0.98] cursor-pointer ${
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
