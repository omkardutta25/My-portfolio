import { useEffect, useRef, useState } from 'react';
import {
  BatteryCharging,
  Calculator,
  Calendar as CalendarIcon,
  Command,
  FileText,
  Folder,
  Globe,
  Laptop,
  LayoutGrid,
  LineChart,
  Lock,
  Mail,
  RotateCcw,
  Search,
  Settings,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  StickyNote,
  Tablet,
  Terminal,
  Wifi,
} from 'lucide-react';
import { rafLoop } from '../utils/rafLoop';
import { detectActiveFestival } from '../utils/festivals';
import {
  closeMacApp,
  createInitialMacWindows,
  filterSpotlightApps,
  focusMacApp,
  getActiveAppId,
  MAC_ACCENTS,
  MAC_APPS,
  MAC_WALLPAPERS,
  MacAccentId,
  MacAppId,
  MacWallpaperId,
  MacWindowState,
  minimizeMacApp,
  moveMacWindow,
  openMacApp,
  toggleMaximizeMacApp,
} from '../utils/macOsState';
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
import { AppleMobileDeviceView } from './AppleMobileDeviceViews';

interface ContactCTASceneProps {
  reducedMotion: boolean;
  onOpenContact: () => void;
  onNavigateFinance: () => void;
  onNavigateResume: () => void;
}

type DeviceKind = 'mac' | 'ipad' | 'iphone';

const APP_ICONS: Record<MacAppId, typeof Sparkles> = {
  audit: Sparkles,
  finance: LineChart,
  resume: FileText,
  calc: Calculator,
  finder: Folder,
  safari: Globe,
  calendar: CalendarIcon,
  notes: StickyNote,
  mail: Mail,
  terminal: Terminal,
  settings: Settings,
};

const APP_ICON_COLORS: Record<MacAppId, string> = {
  audit: 'from-[#A78BFA] to-[#6D28D9]',
  finance: 'from-[#38BDF8] to-[#7C3AED]',
  resume: 'from-[#C084FC] to-[#9333EA]',
  calc: 'from-[#38BDF8] to-[#0284C7]',
  finder: 'from-[#C4B5FD] to-[#7C3AED]',
  safari: 'from-[#38BDF8] to-[#4F46E5]',
  calendar: 'from-[#FB7185] to-[#BE123C]',
  notes: 'from-[#FBBF24] to-[#D97706]',
  mail: 'from-[#FB7185] to-[#E11D48]',
  terminal: 'from-[#3F3F46] to-[#18181B]',
  settings: 'from-[#71717A] to-[#3F3F46]',
};

function formatMacClock(date: Date): string {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function formatBigClock(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function getViewportDevice(): DeviceKind {
  if (typeof window === 'undefined') return 'mac';
  const w = window.innerWidth;
  if (w < 640) return 'iphone';
  if (w < 1024) return 'ipad';
  return 'mac';
}

export function ContactCTAScene({
  reducedMotion,
  onOpenContact,
  onNavigateFinance,
  onNavigateResume,
}: ContactCTASceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    id: MacAppId;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [windows, setWindows] = useState<Record<MacAppId, MacWindowState>>(
    () => createInitialMacWindows()
  );
  const [activeModeId, setActiveModeId] = useState<AuditModeId>('margin');
  const [wallpaper, setWallpaper] = useState<MacWallpaperId>('obsidian');
  const [accentId, setAccentId] = useState<MacAccentId>('violet');
  const [brightness, setBrightness] = useState(100);
  const [wifiOn, setWifiOn] = useState(true);
  const [showDesktopIcons, setShowDesktopIcons] = useState(true);
  const [dockCompact, setDockCompact] = useState(false);
  const [locked, setLocked] = useState(false);
  const [launchpadOpen, setLaunchpadOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState('');
  const [controlOpen, setControlOpen] = useState(false);
  const [macMenuOpen, setMacMenuOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [clockText, setClockText] = useState(() => formatMacClock(new Date()));
  const [bigClock, setBigClock] = useState(() => formatBigClock(new Date()));
  const [mobileAppId, setMobileAppId] = useState<MacAppId | null>(null);
  const [viewportDevice, setViewportDevice] = useState<DeviceKind>(() => getViewportDevice());
  const [manualDevice, setManualDevice] = useState<DeviceKind | null>(null);

  const deviceKind: DeviceKind = manualDevice ?? viewportDevice;
  const accentHex = MAC_ACCENTS[accentId].hex;
  const activeAppId = getActiveAppId(windows);
  const activeAppMeta = MAC_APPS.find((a) => a.id === activeAppId) ?? null;
  const spotlightResults = filterSpotlightApps(spotlightQuery);
  const festival = detectActiveFestival(new Date());

  useEffect(() => {
    const onResize = () => {
      setViewportDevice(getViewportDevice());
    };
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = new Date();
      setClockText(formatMacClock(now));
      setBigClock(formatBigClock(now));
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.floor(parent.clientHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawFrame = (time: number) => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const driftX = reducedMotion ? 0 : Math.sin(time * 0.25) * w * 0.04;
      const driftY = reducedMotion ? 0 : Math.cos(time * 0.2) * h * 0.03;
      const glow = ctx.createRadialGradient(
        w * 0.5 + driftX,
        h * 0.45 + driftY,
        20,
        w * 0.5 + driftX,
        h * 0.45 + driftY,
        Math.max(w, h) * 0.46
      );
      glow.addColorStop(0, `${accentHex}1F`);
      glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.05)');
      glow.addColorStop(1, 'rgba(9, 9, 11, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
    };

    resize();
    drawFrame(0);
    window.addEventListener('resize', resize);
    if (reducedMotion) return () => window.removeEventListener('resize', resize);

    let unsubscribe: (() => void) | null = null;
    const startLoop = () => {
      if (!unsubscribe) unsubscribe = rafLoop.subscribe('contact-cta-scene', drawFrame, true);
    };
    const stopLoop = () => {
      if (unsubscribe) {
        unsubscribe();
        unsubscribe = null;
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries[0]?.isIntersecting) startLoop();
              else stopLoop();
            },
            { rootMargin: '150px' }
          )
        : null;
    if (observer) observer.observe(canvas);
    else startLoop();
    return () => {
      observer?.disconnect();
      stopLoop();
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion, accentHex]);

  const closeMenus = () => {
    setMacMenuOpen(false);
    setControlOpen(false);
    setSpotlightOpen(false);
    setContextMenu(null);
    setLaunchpadOpen(false);
  };

  const handleOpenApp = (id: MacAppId) => {
    setWindows((prev) => openMacApp(prev, id));
    setMobileAppId(id);
    setLocked(false);
    setAboutOpen(false);
    closeMenus();
  };

  const handleResetDesktop = () => {
    setWindows(createInitialMacWindows());
    setMobileAppId(null);
    setWallpaper('obsidian');
    setAccentId('violet');
    setBrightness(100);
    setShowDesktopIcons(true);
    setDockCompact(false);
    setLocked(false);
    setAboutOpen(false);
    closeMenus();
  };

  const handleStartDrag = (e: React.PointerEvent<HTMLDivElement>, win: MacWindowState) => {
    if (win.maximized || e.pointerType === 'touch') return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setWindows((prev) => focusMacApp(prev, win.id));
    dragRef.current = {
      id: win.id,
      startX: e.clientX,
      startY: e.clientY,
      originX: win.x,
      originY: win.y,
    };
  };

  const handleDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const desktop = desktopRef.current;
    if (!drag || !desktop) return;
    const dxPct = ((e.clientX - drag.startX) / Math.max(1, desktop.clientWidth)) * 100;
    const dyPct = ((e.clientY - drag.startY) / Math.max(1, desktop.clientHeight)) * 100;
    setWindows((prev) => moveMacWindow(prev, drag.id, drag.originX + dxPct, drag.originY + dyPct));
  };

  const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    if (deviceKind !== 'mac' || locked) return;
    e.preventDefault();
    const rect = desktopRef.current?.getBoundingClientRect();
    if (!rect) return;
    setContextMenu({
      x: Math.min(rect.width - 190, Math.max(8, e.clientX - rect.left)),
      y: Math.min(rect.height - 170, Math.max(36, e.clientY - rect.top)),
    });
    setMacMenuOpen(false);
    setControlOpen(false);
    setSpotlightOpen(false);
    setLaunchpadOpen(false);
  };

  const renderAppBody = (id: MacAppId) => {
    switch (id) {
      case 'audit':
        return (
          <MacAuditApp
            activeModeId={activeModeId}
            onSelectMode={setActiveModeId}
            onOpenContact={onOpenContact}
            onOpenApp={handleOpenApp}
          />
        );
      case 'finance':
        return <MacFinanceApp onExpandFullPage={onNavigateFinance} />;
      case 'resume':
        return <MacResumeApp onOpenFullResume={onNavigateResume} />;
      case 'calc':
        return <MacCalcApp onOpenFinanceInScreen={() => handleOpenApp('finance')} />;
      case 'finder':
        return <MacFinderApp />;
      case 'safari':
        return <MacSafariApp onOpenFinanceInScreen={() => handleOpenApp('finance')} />;
      case 'calendar':
        return <MacCalendarApp />;
      case 'notes':
        return <MacNotesApp />;
      case 'mail':
        return <MacMailApp onOpenContact={onOpenContact} />;
      case 'terminal':
        return (
          <MacTerminalApp
            onOpenApp={handleOpenApp}
            onNavigateFinance={() => handleOpenApp('finance')}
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

  const switcherOptions: Array<{ id: DeviceKind; label: string; Icon: typeof Laptop }> = [
    { id: 'mac', label: 'Mac', Icon: Laptop },
    { id: 'ipad', label: 'iPad', Icon: Tablet },
    { id: 'iphone', label: 'iPhone', Icon: Smartphone },
  ];

  return (
    <section
      aria-label="Interactive Apple Ecosystem Strategy Desk"
      className="relative flex w-full scroll-mt-20 items-center justify-center overflow-hidden bg-transparent px-4 py-16 sm:px-6 sm:py-24"
    >
      <canvas
        ref={canvasRef}
        data-testid="aurora-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1120px] flex-col items-center">
        {/* Subtle Apple Ecosystem Device Switcher (auto-adapts to phone/tablet/desktop) */}
        <div
          role="group"
          aria-label="Switch device view"
          className="mb-6 inline-flex items-center gap-1 rounded-full border border-white/[0.12] bg-white/[0.04] p-1 backdrop-blur-xl"
        >
          {switcherOptions.map((opt) => {
            const Icon = opt.Icon;
            const active = deviceKind === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-no-sheen="true"
                data-testid={`device-switch-${opt.id}`}
                onClick={() => setManualDevice(opt.id)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all ${
                  active
                    ? 'bg-white text-[#09090B] shadow-sm'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tablet (iPad Pro iPadOS) or Mobile (iPhone 16 Pro iOS) Frame */}
        {(deviceKind === 'ipad' || deviceKind === 'iphone') && (
          <AppleMobileDeviceView
            mode={deviceKind}
            appsIcons={APP_ICONS}
            appIconColors={APP_ICON_COLORS}
            wallpaper={wallpaper}
            onChangeWallpaper={setWallpaper}
            brightness={brightness}
            onChangeBrightness={setBrightness}
            wifiOn={wifiOn}
            onToggleWifi={() => setWifiOn((v) => !v)}
            locked={locked}
            onToggleLock={setLocked}
            accentHex={accentHex}
            clockShort={bigClock}
            bigClock={bigClock}
            activeAppId={mobileAppId}
            onOpenApp={handleOpenApp}
            onCloseApp={() => setMobileAppId(null)}
            renderAppBody={renderAppBody}
          />
        )}

        {/* Desktop (Apple Studio Display 27" macOS) Frame */}
        {deviceKind === 'mac' && (
          <div data-testid="mac-monitor" className="relative w-full">
            <div className="relative rounded-[1.5rem] bg-gradient-to-b from-[#F2F2F6] via-[#D2D2D8] to-[#9E9EA8] p-[3.5px] shadow-[0_44px_120px_rgba(0,0,0,0.78),0_0_0_1px_rgba(255,255,255,0.42)] sm:rounded-[1.95rem] sm:p-[5px]">
              <div className="relative rounded-[1.28rem] bg-[#0A0A0D] px-2.5 pt-4 pb-2.5 sm:rounded-[1.68rem] sm:px-3.5 sm:pt-5 sm:pb-3.5">
                {/* 12MP FaceTime Camera & True Tone Sensor Array */}
                <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1.5 flex -translate-x-1/2 items-center gap-2 sm:top-2">
                  <span className="h-1 w-1 rounded-full bg-[#27272E]" />
                  <span className="flex h-2 w-2 items-center justify-center rounded-full bg-[#18181D] ring-1 ring-white/15">
                    <span className="h-[3px] w-[3px] rounded-full bg-[#38BDF8]/80" />
                  </span>
                  <span className="h-1 w-1 rounded-full bg-[#27272E]" />
                </div>

                {/* 5K Retina macOS Desktop Viewport */}
                <div
                  ref={desktopRef}
                  data-testid="mac-desktop"
                  onContextMenu={handleContextMenu}
                  style={{
                    background: MAC_WALLPAPERS[wallpaper].style,
                    filter: `brightness(${brightness}%)`,
                  }}
                  className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-[0.75rem] border border-white/[0.08] transition-[filter] duration-200 sm:rounded-[0.9rem]"
                >
                  {/* Authentic macOS Menu Bar */}
                  <div className="relative z-40 flex h-8 shrink-0 items-center justify-between border-b border-white/[0.09] bg-[#0B0B11]/78 px-3 text-[11px] text-[#E4E4E7] backdrop-blur-xl sm:px-3.5">
                    <div className="flex items-center gap-2.5 sm:gap-3">
                      <button
                        type="button"
                        data-no-sheen="true"
                        aria-label="Open Studio Mac Menu"
                        aria-expanded={macMenuOpen}
                        onClick={() => {
                          setMacMenuOpen((prev) => !prev);
                          setControlOpen(false);
                          setSpotlightOpen(false);
                          setContextMenu(null);
                          setLaunchpadOpen(false);
                        }}
                        className="inline-flex cursor-pointer items-center rounded px-1.5 py-0.5 text-white hover:bg-white/12"
                      >
                        <Command className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="max-w-[110px] truncate font-semibold text-white sm:max-w-none">
                        {locked ? 'Lock Screen' : (activeAppMeta?.shortTitle ?? 'Finder')}
                      </span>
                      {!locked && (
                        <>
                          <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('finance')} className="cursor-pointer rounded px-1.5 py-0.5 text-[#38BDF8] hover:bg-white/10 hover:text-white">
                            Finance Suite
                          </button>
                          <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('resume')} className="cursor-pointer rounded px-1.5 py-0.5 text-[#C4B5FD] hover:bg-white/10 hover:text-white">
                            Resume
                          </button>
                          <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('finder')} className="hidden cursor-pointer rounded px-1.5 py-0.5 text-[#D4D4D8] hover:bg-white/10 hover:text-white md:inline-block">
                            Finder
                          </button>
                          <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('settings')} className="hidden cursor-pointer rounded px-1.5 py-0.5 text-[#D4D4D8] hover:bg-white/10 hover:text-white md:inline-block">
                            Settings
                          </button>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Wifi className={`hidden h-3.5 w-3.5 sm:inline ${wifiOn ? 'text-[#E4E4E7]' : 'text-[#52525B]'}`} aria-hidden="true" />
                      <BatteryCharging className="hidden h-3.5 w-3.5 text-[#E4E4E7] sm:inline" aria-hidden="true" />
                      {!locked && (
                        <>
                          <button
                            type="button"
                            data-no-sheen="true"
                            aria-label="Open Launchpad"
                            onClick={() => {
                              setLaunchpadOpen((prev) => !prev);
                              setMacMenuOpen(false);
                              setControlOpen(false);
                              setSpotlightOpen(false);
                            }}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-white/12"
                          >
                            <LayoutGrid className="h-3.5 w-3.5 text-[#E4E4E7]" />
                          </button>
                          <button
                            type="button"
                            data-no-sheen="true"
                            data-testid="mac-spotlight-trigger"
                            aria-label="Open Spotlight Search"
                            onClick={() => {
                              setSpotlightOpen((prev) => !prev);
                              setMacMenuOpen(false);
                              setControlOpen(false);
                              setContextMenu(null);
                              setLaunchpadOpen(false);
                            }}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-white/12"
                          >
                            <Search className="h-3.5 w-3.5 text-[#E4E4E7]" />
                          </button>
                          <button
                            type="button"
                            data-no-sheen="true"
                            aria-label="Open Control Center"
                            onClick={() => {
                              setControlOpen((prev) => !prev);
                              setMacMenuOpen(false);
                              setSpotlightOpen(false);
                              setContextMenu(null);
                              setLaunchpadOpen(false);
                            }}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-white/12"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5 text-[#E4E4E7]" />
                          </button>
                        </>
                      )}
                      <span className="font-mono text-[10px] tabular-nums text-[#E4E4E7]">
                        {clockText}
                      </span>
                    </div>

                    {/* Mac Menu Dropdown */}
                    {macMenuOpen && (
                      <div className="absolute left-2.5 top-9 z-50 w-52 rounded-xl border border-white/15 bg-[#121218]/95 p-1.5 text-left shadow-2xl backdrop-blur-2xl">
                        <button type="button" data-no-sheen="true" onClick={() => { setAboutOpen(true); closeMenus(); }} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-white hover:bg-white/12">
                          About This Mac
                        </button>
                        <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('finance')} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#38BDF8] hover:bg-white/12">
                          Open Finance Checkup
                        </button>
                        <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('resume')} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#C4B5FD] hover:bg-white/12">
                          Open Resume &amp; Honors
                        </button>
                        <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('settings')} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#E4E4E7] hover:bg-white/12">
                          System Settings…
                        </button>
                        <div className="my-1 border-t border-white/10" />
                        <button type="button" data-no-sheen="true" onClick={() => { setLocked(true); closeMenus(); }} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[#E4E4E7] hover:bg-white/12">
                          <Lock className="h-3 w-3" /> Lock Screen
                        </button>
                        <button type="button" data-no-sheen="true" onClick={handleResetDesktop} className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-[#FB7185] hover:bg-white/12">
                          <RotateCcw className="h-3 w-3" /> Restart Desktop
                        </button>
                      </div>
                    )}

                    {/* Control Center */}
                    {controlOpen && (
                      <div className="absolute right-2.5 top-9 z-50 w-56 space-y-3 rounded-2xl border border-white/15 bg-[#121218]/94 p-3 text-left shadow-2xl backdrop-blur-2xl">
                        <div className="flex items-center justify-between gap-2">
                          <button type="button" data-no-sheen="true" onClick={() => setWifiOn((v) => !v)} className={`flex flex-1 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] ${wifiOn ? 'bg-[#38BDF8] text-[#09090B] font-semibold' : 'bg-white/[0.06] text-[#A1A1AA]'}`}>
                            <Wifi className="h-3 w-3" /> Wi-Fi
                          </button>
                          <button type="button" data-no-sheen="true" onClick={() => { setLocked(true); closeMenus(); }} className="flex flex-1 cursor-pointer items-center gap-1.5 rounded-xl bg-white/[0.06] px-2.5 py-1.5 text-[11px] text-white hover:bg-white/12">
                            <Lock className="h-3 w-3" /> Lock
                          </button>
                        </div>

                        <label className="block text-[10.5px] text-[#D4D4D8]">
                          <div className="mb-1 flex justify-between">
                            <span>Display Brightness</span>
                            <span className="font-mono tabular-nums">{brightness}%</span>
                          </div>
                          <input type="range" min={55} max={115} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full cursor-pointer accent-[#A78BFA]" />
                        </label>

                        <div className="grid grid-cols-2 gap-1">
                          {Object.values(MAC_WALLPAPERS).map((wp) => (
                            <button key={wp.id} type="button" data-no-sheen="true" onClick={() => setWallpaper(wp.id)} className={`cursor-pointer rounded-lg px-2 py-1 text-[10px] ${wallpaper === wp.id ? 'bg-white/20 text-white' : 'bg-white/[0.04] text-[#A1A1AA]'}`}>
                              {wp.label.split(' ')[0]}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Desktop Surface or Lock Screen */}
                  {locked ? (
                    <div data-testid="mac-lock-screen" className="relative flex flex-1 flex-col items-center justify-between py-12 text-center">
                      <div>
                        <p className="font-mono text-xs text-[#E4E4E7]/85">
                          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                        </p>
                        <p className="font-display mt-1 text-6xl sm:text-7xl font-bold tracking-tight text-white">
                          {bigClock}
                        </p>
                      </div>
                      <div className="flex flex-col items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/10 text-base font-bold text-white backdrop-blur-md">
                          OD
                        </div>
                        <p className="text-sm font-semibold text-white">Omkar Dutta</p>
                        <button type="button" data-no-sheen="true" onClick={() => setLocked(false)} className="cursor-pointer rounded-full border border-white/25 bg-white/15 px-5 py-2 text-xs font-semibold text-white backdrop-blur-xl transition-colors hover:bg-white/25">
                          Click to Unlock
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className="relative flex-1 overflow-hidden"
                      onPointerDown={(e) => {
                        if (e.target === e.currentTarget) closeMenus();
                      }}
                    >
                      {/* Desktop Quick Widgets (visible behind/when windows closed) */}
                      <div className="pointer-events-auto absolute left-4 top-4 z-0 grid w-[220px] gap-2.5 opacity-90">
                        <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('finance')} className="cursor-pointer rounded-2xl border border-white/15 bg-white/[0.08] p-3 text-left backdrop-blur-xl hover:bg-white/[0.12]">
                          <p className="font-mono text-[9.5px] text-[#38BDF8]">FINANCE CHECKUP</p>
                          <p className="mt-1 text-sm font-bold text-white">360° Health Score</p>
                          <p className="text-[10px] text-[#D4D4D8]/80">Open in-screen reports →</p>
                        </button>
                        <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('resume')} className="cursor-pointer rounded-2xl border border-white/15 bg-white/[0.08] p-3 text-left backdrop-blur-xl hover:bg-white/[0.12]">
                          <p className="font-mono text-[9.5px] text-[#C4B5FD]">{festival ? festival.name.toUpperCase() : 'EXECUTIVE CV'}</p>
                          <p className="mt-1 text-sm font-bold text-white">Omkar Dutta</p>
                          <p className="text-[10px] text-[#D4D4D8]/80">Resume &amp; Honors →</p>
                        </button>
                      </div>

                      {/* Desktop 2-Column Icon Grid — all 11 icons cleanly fitted above Dock */}
                      {showDesktopIcons && (
                        <div className="pointer-events-auto absolute right-3 top-2.5 z-10 grid grid-cols-2 gap-x-1 gap-y-1">
                          {MAC_APPS.map((app) => {
                            const Icon = APP_ICONS[app.id];
                            return (
                              <button
                                key={app.id}
                                type="button"
                                data-no-sheen="true"
                                onClick={() => handleOpenApp(app.id)}
                                className="group flex w-[58px] cursor-pointer flex-col items-center gap-0.5 rounded-lg py-1 text-center transition-colors hover:bg-white/[0.1]"
                              >
                                <span className={`flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br ${APP_ICON_COLORS[app.id]} text-white shadow-lg transition-transform duration-150 group-hover:scale-105`}>
                                  <Icon className="h-3.5 w-3.5" />
                                </span>
                                <span className="text-[9.5px] font-medium leading-tight text-white/95 drop-shadow">
                                  {app.shortTitle}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Desktop Draggable Windows */}
                      {MAC_APPS.map((app) => {
                        const win = windows[app.id];
                        if (!win.open || win.minimized) return null;
                        const isWide = app.id === 'audit' || app.id === 'finance' || app.id === 'resume';
                        const isActive = activeAppId === app.id;
                        const style: React.CSSProperties = win.maximized
                          ? { left: '1%', top: '1.5%', width: '98%', height: '85%', zIndex: win.z }
                          : {
                              left: `${win.x}%`,
                              top: `${win.y}%`,
                              width: isWide ? '77%' : '62%',
                              height: app.id === 'finance' || app.id === 'resume' ? '82%' : undefined,
                              minHeight: '340px',
                              maxHeight: '84%',
                              zIndex: win.z,
                            };

                        return (
                          <div
                            key={app.id}
                            data-testid={`mac-window-${app.id}`}
                            onPointerDown={() => setWindows((prev) => focusMacApp(prev, app.id))}
                            style={style}
                            className={`absolute flex flex-col overflow-hidden rounded-2xl border bg-[#101016]/90 shadow-[0_26px_70px_rgba(0,0,0,0.62)] backdrop-blur-2xl ${
                              isActive ? 'border-white/[0.24]' : 'border-white/[0.1]'
                            }`}
                          >
                            <div
                              onPointerDown={(e) => handleStartDrag(e, win)}
                              onPointerMove={handleDragMove}
                              onPointerUp={() => { dragRef.current = null; }}
                              onPointerCancel={() => { dragRef.current = null; }}
                              onDoubleClick={() => setWindows((prev) => toggleMaximizeMacApp(prev, app.id))}
                              className="flex h-9 shrink-0 cursor-grab select-none items-center justify-between border-b border-white/[0.08] bg-white/[0.045] px-3 active:cursor-grabbing"
                            >
                              <div className="flex items-center gap-1.5">
                                <button type="button" data-no-sheen="true" aria-label={`Close ${app.title}`} onClick={() => setWindows((prev) => closeMacApp(prev, app.id))} className="h-3 w-3 cursor-pointer rounded-full bg-[#FB7185] hover:scale-110" />
                                <button type="button" data-no-sheen="true" aria-label={`Minimize ${app.title}`} onClick={() => setWindows((prev) => minimizeMacApp(prev, app.id))} className="h-3 w-3 cursor-pointer rounded-full bg-[#FBBF24] hover:scale-110" />
                                <button type="button" data-no-sheen="true" aria-label={`${win.maximized ? 'Restore' : 'Maximize'} ${app.title}`} onClick={() => setWindows((prev) => toggleMaximizeMacApp(prev, app.id))} style={{ backgroundColor: accentHex }} className="h-3 w-3 cursor-pointer rounded-full hover:scale-110" />
                              </div>
                              <span className="font-mono text-[11px] font-medium text-[#E4E4E7]">{app.title}</span>
                              <span className="w-12" aria-hidden="true" />
                            </div>
                            <div className="flex-1 overflow-y-auto">{renderAppBody(app.id)}</div>
                          </div>
                        );
                      })}

                      {/* Launchpad Overlay */}
                      {launchpadOpen && (
                        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#09090B]/78 p-6 backdrop-blur-2xl">
                          <div className="grid grid-cols-4 gap-5 max-w-[460px]">
                            {MAC_APPS.map((app) => {
                              const Icon = APP_ICONS[app.id];
                              return (
                                <button key={app.id} type="button" data-no-sheen="true" onClick={() => handleOpenApp(app.id)} className="flex cursor-pointer flex-col items-center gap-1.5 text-center transition-transform hover:scale-110">
                                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${APP_ICON_COLORS[app.id]} text-white shadow-xl`}>
                                    <Icon className="h-5 w-5" />
                                  </span>
                                  <span className="text-[11px] font-medium text-white">{app.shortTitle}</span>
                                </button>
                              );
                            })}
                          </div>
                          <button type="button" data-no-sheen="true" onClick={() => setLaunchpadOpen(false)} className="mt-6 cursor-pointer rounded-full border border-white/25 px-4 py-1 text-xs text-[#E4E4E7]">
                            Close Launchpad
                          </button>
                        </div>
                      )}

                      {/* Right-Click Context Menu */}
                      {contextMenu && (
                        <div style={{ left: contextMenu.x, top: contextMenu.y }} className="absolute z-50 w-48 rounded-xl border border-white/15 bg-[#121218]/94 p-1.5 text-left text-xs shadow-2xl backdrop-blur-2xl">
                          <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('finance')} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-[#38BDF8] hover:bg-white/12">Open Finance Checkup</button>
                          <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('resume')} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-[#C4B5FD] hover:bg-white/12">Open Resume &amp; Honors</button>
                          <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('notes')} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-white hover:bg-white/12">New Note</button>
                          <button type="button" data-no-sheen="true" onClick={() => handleOpenApp('settings')} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-[#E4E4E7] hover:bg-white/12">Change Wallpaper</button>
                          <div className="my-1 border-t border-white/10" />
                          <button type="button" data-no-sheen="true" onClick={handleResetDesktop} className="block w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-[#FB7185] hover:bg-white/12">Reset Desktop</button>
                        </div>
                      )}

                      {/* About This Mac Modal */}
                      {aboutOpen && (
                        <div className="absolute left-1/2 top-1/2 z-50 w-72 -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/20 bg-[#14141C]/96 p-5 text-center shadow-2xl backdrop-blur-2xl">
                          <Command className="mx-auto h-7 w-7 text-white" />
                          <h3 className="mt-2 text-base font-bold text-white">Studio Display 27&quot;</h3>
                          <p className="font-mono text-[10.5px] text-[#A1A1AA]">Desi Muchads StudioOS 15 · 11 Native Apps</p>
                          <div className="mt-3 space-y-1 text-[11px] text-[#D4D4D8]">
                            <p>Lead: Omkar Dutta (CFO)</p>
                            <p>Included: 360° Finance Checkup &amp; Resume</p>
                            <p>Focus: Margin · Growth · Systems</p>
                          </div>
                          <button type="button" data-no-sheen="true" onClick={() => setAboutOpen(false)} className="mt-4 cursor-pointer rounded-full bg-white px-5 py-1.5 text-xs font-semibold text-[#09090B]">
                            Close
                          </button>
                        </div>
                      )}

                      {/* Spotlight Search */}
                      {spotlightOpen && (
                        <div data-testid="mac-spotlight-overlay" className="absolute left-1/2 top-6 z-50 w-[90%] max-w-[390px] -translate-x-1/2 overflow-hidden rounded-2xl border border-white/20 bg-[#14141C]/95 shadow-2xl backdrop-blur-2xl">
                          <div className="flex items-center gap-2.5 border-b border-white/[0.08] px-3.5 py-2.5">
                            <Search className="h-4 w-4 text-[#A78BFA]" />
                            <input
                              type="text"
                              autoFocus
                              value={spotlightQuery}
                              aria-label="Spotlight search apps"
                              onChange={(e) => setSpotlightQuery(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Escape') setSpotlightOpen(false);
                                if (e.key === 'Enter' && spotlightResults[0]) handleOpenApp(spotlightResults[0].id);
                              }}
                              placeholder="Search apps (Finance, Resume, Safari)..."
                              className="min-w-0 flex-1 bg-transparent text-xs text-white placeholder:text-[#71717A] focus:outline-none"
                            />
                          </div>
                          <div className="max-h-[210px] overflow-y-auto p-1.5">
                            {spotlightResults.length > 0 ? spotlightResults.map((app) => {
                              const Icon = APP_ICONS[app.id];
                              return (
                                <button key={app.id} type="button" data-no-sheen="true" onClick={() => handleOpenApp(app.id)} className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left hover:bg-[#A78BFA]/22">
                                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${APP_ICON_COLORS[app.id]} text-white`}>
                                    <Icon className="h-3.5 w-3.5" />
                                  </span>
                                  <div className="min-w-0">
                                    <p className="truncate text-xs font-medium text-white">{app.title}</p>
                                    <p className="truncate text-[10.5px] text-[#A1A1AA]">{app.description}</p>
                                  </div>
                                </button>
                              );
                            }) : (
                              <p className="px-3 py-4 text-center text-xs text-[#A1A1AA]">No matching apps found.</p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Authentic macOS Floating Glass Dock */}
                  {!locked && (
                    <div className="relative z-40 flex shrink-0 items-center justify-center overflow-x-auto pb-2 pt-1 px-2">
                      <div role="toolbar" aria-label="Mac Dock" className="inline-flex items-center gap-1 rounded-2xl border border-white/[0.18] bg-[#14141C]/74 px-2 py-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:gap-1.5 sm:px-2.5">
                        {MAC_APPS.map((app) => {
                          const Icon = APP_ICONS[app.id];
                          const isOpen = windows[app.id].open;
                          const isFocused = activeAppId === app.id;
                          const sizeClass = dockCompact ? 'h-7 w-7' : 'h-8 w-8 sm:h-9 sm:w-9';
                          return (
                            <button key={app.id} type="button" data-no-sheen="true" data-testid={`mac-dock-${app.id}`} aria-label={`Open ${app.shortTitle}`} title={app.title} onClick={() => handleOpenApp(app.id)} className="group flex shrink-0 cursor-pointer flex-col items-center gap-0.5 transition-transform duration-150 hover:-translate-y-1.5">
                              <span className={`flex ${sizeClass} items-center justify-center rounded-xl bg-gradient-to-br ${APP_ICON_COLORS[app.id]} text-white shadow-md ${isFocused ? 'ring-1 ring-white/55' : ''}`}>
                                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                              </span>
                              <span aria-hidden="true" style={{ backgroundColor: accentHex }} className={`h-1 w-1 rounded-full ${isOpen ? 'opacity-100' : 'opacity-0'}`} />
                            </button>
                          );
                        })}
                        <div aria-hidden="true" className="mx-0.5 h-6 w-px bg-white/[0.14]" />
                        <button type="button" data-no-sheen="true" aria-label="Reset Mac Desktop" title="Reset Desktop" onClick={handleResetDesktop} className="flex shrink-0 cursor-pointer flex-col items-center gap-0.5 transition-transform duration-150 hover:-translate-y-1">
                          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] text-[#D4D4D8] hover:text-white">
                            <RotateCcw className="h-3.5 w-3.5" />
                          </span>
                          <span className="h-1 w-1" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Machined Aluminum Stand + Subtle Magic Keyboard & Mouse */}
            <div aria-hidden="true" className="mx-auto flex flex-col items-center">
              <div className="h-12 w-24 bg-gradient-to-b from-[#9898A2] via-[#E2E2E8] to-[#B4B4BE] shadow-[inset_0_5px_12px_rgba(0,0,0,0.24)] sm:h-16 sm:w-32" />
              <div className="h-3 w-52 rounded-t-[5px] rounded-b-[10px] border-t border-white/80 bg-gradient-to-b from-[#F0F0F5] via-[#C8C8D2] to-[#8C8C96] shadow-[0_18px_36px_rgba(0,0,0,0.72)] sm:h-3.5 sm:w-64" />
              <div className="mt-4 hidden items-center justify-center gap-5 sm:flex opacity-85">
                <div className="flex h-4 w-64 items-center justify-center gap-1 rounded-md border border-white/25 bg-gradient-to-b from-[#DCDCE2] to-[#9E9EA8] px-2 shadow-[0_10px_24px_rgba(0,0,0,0.65)]">
                  {Array.from({ length: 14 }).map((_, i) => (
                    <span key={i} className="h-1.5 flex-1 rounded-[1.5px] bg-[#18181B]/75" />
                  ))}
                </div>
                <div className="h-4 w-10 rounded-full border border-white/30 bg-gradient-to-b from-[#E8E8EE] to-[#A4A4B0] shadow-[0_10px_20px_rgba(0,0,0,0.65)]" />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
