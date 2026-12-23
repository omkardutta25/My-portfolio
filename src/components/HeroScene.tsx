import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Calculator } from 'lucide-react';
import { COMPANY_CONFIG, EXECUTIVE_PROFILE, STUDIO_METRICS } from '../data/portfolioData';
import {
  MAC_ACCENTS,
  MacAccentId,
  MacAppId,
  MacWallpaperId,
} from '../utils/macOsState';
import { AppleMobileDeviceView } from './AppleMobileDeviceViews';
import { MAC_APP_ICON_COLORS, MAC_APP_ICONS } from './macAppRegistry';
import {
  AuditModeId,
  MacAuditApp,
  MacCalcApp,
  MacCalendarApp,
  MacFinderApp,
  MacMailApp,
  MacNotesApp,
  MacSafariApp,
  MacSettingsApp,
  MacTerminalApp,
} from './MacDesktopApps';
import { MacFinanceApp, MacResumeApp } from './MacFinanceAndResumeApps';

interface HeroSceneProps {
  reducedMotion: boolean;
  onNavigateFinance: () => void;
  onNavigateResume: () => void;
  onOpenContact: () => void;
}

function formatClock(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function HeroScene({
  reducedMotion,
  onNavigateFinance,
  onNavigateResume,
  onOpenContact,
}: HeroSceneProps) {
  const headlineRef = useRef<HTMLDivElement>(null);
  const [hoverFX, setHoverFX] = useState({ active: false, x: 50, y: 50 });

  // Interactive iPad Pro Hero state (every native iPadOS option available right on page 1)
  const [activeAppId, setActiveAppId] = useState<MacAppId | null>(null);
  const [activeModeId, setActiveModeId] = useState<AuditModeId>('margin');
  const [wallpaper, setWallpaper] = useState<MacWallpaperId>('obsidian');
  const [accentId, setAccentId] = useState<MacAccentId>('violet');
  const [brightness, setBrightness] = useState(100);
  const [wifiOn, setWifiOn] = useState(true);
  const [locked, setLocked] = useState(false);
  const [showDesktopIcons, setShowDesktopIcons] = useState(true);
  const [dockCompact, setDockCompact] = useState(false);
  const [clockShort, setClockShort] = useState(() => formatClock(new Date()));

  const accentHex = MAC_ACCENTS[accentId].hex;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockShort(formatClock(new Date()));
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handleHeadlineMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !headlineRef.current) return;
    const rect = headlineRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    setHoverFX({ active: true, x: nx * 100, y: ny * 100 });
  };

  const handleHeadlineLeave = () => {
    setHoverFX((prev) => ({ ...prev, active: false }));
  };

  const handleResetDevice = () => {
    setActiveAppId(null);
    setWallpaper('obsidian');
    setAccentId('violet');
    setBrightness(100);
    setWifiOn(true);
    setLocked(false);
    setShowDesktopIcons(true);
    setDockCompact(false);
  };

  const renderAppBody = (id: MacAppId) => {
    switch (id) {
      case 'audit':
        return (
          <MacAuditApp
            activeModeId={activeModeId}
            onSelectMode={setActiveModeId}
            onOpenContact={onOpenContact}
            onOpenApp={setActiveAppId}
          />
        );
      case 'finance':
        return <MacFinanceApp onExpandFullPage={onNavigateFinance} />;
      case 'resume':
        return <MacResumeApp onOpenFullResume={onNavigateResume} />;
      case 'calc':
        return <MacCalcApp onOpenFinanceInScreen={() => setActiveAppId('finance')} />;
      case 'finder':
        return <MacFinderApp />;
      case 'safari':
        return <MacSafariApp onOpenFinanceInScreen={() => setActiveAppId('finance')} />;
      case 'calendar':
        return <MacCalendarApp />;
      case 'notes':
        return <MacNotesApp />;
      case 'mail':
        return <MacMailApp onOpenContact={onOpenContact} />;
      case 'terminal':
        return (
          <MacTerminalApp
            onOpenApp={setActiveAppId}
            onNavigateFinance={() => setActiveAppId('finance')}
          />
        );
      case 'settings':
        return (
          <MacSettingsApp
            wallpaper={wallpaper}
            onChangeWallpaper={setWallpaper}
            accentId={accentId}
            onChangeAccent={setAccentId}
            brightness={brightness}
            onChangeBrightness={setBrightness}
            showDesktopIcons={showDesktopIcons}
            onToggleDesktopIcons={() => setShowDesktopIcons((v) => !v)}
            dockCompact={dockCompact}
            onToggleDockCompact={() => setDockCompact((v) => !v)}
          />
        );
    }
  };

  const proofItems = [
    ...STUDIO_METRICS.map((m) => ({
      value: m.value,
      label: m.label,
      sub: `${COMPANY_CONFIG.shortName} studio metric`,
    })),
    {
      value: 'PGDM',
      label: 'Marketing & Analytics',
      sub: 'MSRIM · Bengaluru',
    },
    {
      value: 'BCA',
      label: 'Computer Applications',
      sub: 'MSRCASC · Bengaluru',
    },
  ];

  return (
    <section
      aria-label="Executive Introduction"
      className="relative flex min-h-[88svh] w-full items-center overflow-hidden bg-transparent pt-22 pb-10 sm:pt-26 sm:pb-14"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_56%_48%_at_76%_44%,rgba(167,139,250,0.12),transparent_72%),radial-gradient(ellipse_46%_42%_at_18%_56%,rgba(56,189,248,0.08),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1320px] px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Executive Typography & Direct Actions */}
          <div className="flex flex-col justify-center text-left lg:col-span-5">
            <div className="mb-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[11px] sm:text-xs tracking-[0.04em] text-[#A1A1AA]">
              <span className="text-white">{EXECUTIVE_PROFILE.name}</span>
              <span aria-hidden="true" className="text-[#52525B]">·</span>
              <span>{EXECUTIVE_PROFILE.shortTitle}</span>
              <span aria-hidden="true" className="text-[#52525B]">·</span>
              <span>{COMPANY_CONFIG.shortName}</span>
            </div>

            <div
              ref={headlineRef}
              onPointerMove={handleHeadlineMove}
              onPointerEnter={handleHeadlineMove}
              onPointerLeave={handleHeadlineLeave}
              data-cursor="hover"
              data-sheen-native="true"
              className="relative inline-block select-none"
            >
              <h1
                className="font-display relative font-extrabold tracking-[-0.042em] leading-[1.03] text-white transition-[text-shadow] duration-300"
                style={{
                  fontSize: 'clamp(2.15rem, 3.55vw, 3.35rem)',
                  textWrap: 'balance',
                  textShadow:
                    hoverFX.active && !reducedMotion
                      ? '0 0 36px rgba(167, 139, 250, 0.24)'
                      : 'none',
                }}
              >
                <span className="block pb-1">
                  <span className="hero-line-reveal block text-[#E4E4E7]">
                    Financial rigor behind
                  </span>
                </span>
                <span className="block pb-2">
                  <span className="hero-line-reveal-delay block text-white">
                    creative growth &amp; tech.
                  </span>
                </span>
              </h1>

              <span
                aria-hidden="true"
                style={
                  {
                    '--hx': `${hoverFX.x.toFixed(2)}%`,
                    '--hy': `${hoverFX.y.toFixed(2)}%`,
                    fontSize: 'clamp(2.15rem, 3.55vw, 3.35rem)',
                    textWrap: 'balance',
                    opacity: hoverFX.active && !reducedMotion ? 1 : 0,
                    transition: 'opacity 0.26s cubic-bezier(0.16, 1, 0.3, 1)',
                  } as React.CSSProperties
                }
                className="hero-headline-sheen font-display pointer-events-none absolute inset-0 font-extrabold tracking-[-0.042em] leading-[1.03]"
              >
                <span className="block pb-1">Financial rigor behind</span>
                <span className="block pb-2">creative growth &amp; tech.</span>
              </span>
            </div>

            <p className="mt-5 max-w-[48ch] text-sm sm:text-base leading-[1.68] text-[#A1A1AA]">
              Co-founder &amp; CFO at {COMPANY_CONFIG.shortName}. I help founders turn ad spend into predictable profit using unit economics, clean reporting, and fast digital systems.
            </p>

            {/* Primary & Secondary Executive Actions */}
            <div className="mt-7 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a
                href={COMPANY_CONFIG.links.contact}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-[#09090B] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E4E4E7] whitespace-nowrap"
              >
                <span>Book a Strategy / Margin Audit</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </a>

              <button
                type="button"
                data-no-sheen="true"
                onClick={onNavigateFinance}
                className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#A78BFA]/45 bg-[#A78BFA]/12 px-5 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A78BFA] hover:bg-[#A78BFA]/20 whitespace-nowrap"
              >
                <Calculator className="h-4 w-4 text-[#C4B5FD]" aria-hidden="true" />
                <span>Open Finance Suite</span>
              </button>

              <a
                href={COMPANY_CONFIG.links.mainSite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 px-1 text-xs sm:text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white whitespace-nowrap"
              >
                <span>Explore {COMPANY_CONFIG.shortName}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Full-Featured Interactive iPad Pro (4:3 Landscape Aspect Ratio) */}
          <div className="flex flex-col items-center justify-center lg:col-span-7">
            <AppleMobileDeviceView
              mode="ipad"
              variant="hero"
              appsIcons={MAC_APP_ICONS}
              appIconColors={MAC_APP_ICON_COLORS}
              wallpaper={wallpaper}
              onChangeWallpaper={setWallpaper}
              accentId={accentId}
              onChangeAccent={setAccentId}
              brightness={brightness}
              onChangeBrightness={setBrightness}
              wifiOn={wifiOn}
              onToggleWifi={() => setWifiOn((v) => !v)}
              locked={locked}
              onToggleLock={setLocked}
              accentHex={accentHex}
              clockShort={clockShort}
              bigClock={clockShort}
              activeAppId={activeAppId}
              onOpenApp={setActiveAppId}
              onCloseApp={() => setActiveAppId(null)}
              onResetDevice={handleResetDevice}
              renderAppBody={renderAppBody}
            />
          </div>
        </div>

        {/* Full-width 4-column proof strip */}
        <div className="mt-9 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/[0.08] pt-6 sm:mt-11 lg:grid-cols-4">
          {proofItems.map((item) => (
            <div key={item.label} className="min-w-0">
              <p className="font-mono text-2xl sm:text-[1.7rem] font-semibold tracking-[-0.03em] tabular-nums text-white">
                {item.value}
              </p>
              <p className="mt-1 text-xs sm:text-sm font-medium text-[#E4E4E7]">
                {item.label}
              </p>
              <p className="mt-0.5 text-[11px] text-[#71717A]">{item.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
