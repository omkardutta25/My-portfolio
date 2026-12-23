import { useEffect, useRef, useState } from 'react';
import {
  Battery,
  BatteryCharging,
  Bell,
  Command,
  LayoutGrid,
  Lock,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wifi,
  X,
} from 'lucide-react';
import { rafLoop } from '../utils/rafLoop';
import { detectActiveFestival } from '../utils/festivals';
import {
  closeMacApp,
  createInitialMacWindows,
  detectDeviceKind,
  DeviceKind,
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
  minimizeAllMacApps,
  minimizeMacApp,
  moveMacWindow,
  openMacApp,
  restoreAllMacApps,
  tileMacWindow,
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
import { MAC_APP_ICON_COLORS as APP_ICON_COLORS, MAC_APP_ICONS as APP_ICONS } from './macAppRegistry';
import {
  clearSavedAppOrder,
  DEFAULT_APP_ORDER,
  loadSavedAppOrder,
  reorderAppIds,
  saveAppOrder,
} from '../utils/appOrder';
import { useDeviceBattery } from '../hooks/useDeviceBattery';

const MAC_APP_ORDER_KEY = 'omkar_app_order_mac_v1';

interface ContactCTASceneProps {
  reducedMotion: boolean;
  onOpenContact: () => void;
  onNavigateFinance: () => void;
  onNavigateResume: () => void;
}

interface MacNotifItem {
  id: string;
  appId: MacAppId;
  title: string;
  body: string;
  time: string;
}

const DEFAULT_MAC_NOTIFS: MacNotifItem[] = [
  {
    id: 'n-finance',
    appId: 'finance',
    title: '360° Financial Checkup',
    body: 'Margin health report & break-even ROAS calculator ready.',
    time: 'Now',
  },
  {
    id: 'n-audit',
    appId: 'audit',
    title: 'Strategy & Margin Audit',
    body: 'Book a profit-aligned review for paid media & retention.',
    time: '12m ago',
  },
  {
    id: 'n-resume',
    appId: 'resume',
    title: 'Executive Profile',
    body: 'Updated CV, Desi Muchads milestones & leadership honors.',
    time: '1h ago',
  },
  {
    id: 'n-safari',
    appId: 'safari',
    title: 'Safari Live Browser',
    body: 'Browse desimuchads.in or search the web inside Studio Mac.',
    time: '2h ago',
  },
  {
    id: 'n-tips',
    appId: 'settings',
    title: 'Tip: Drag Desktop Icons',
    body: 'Rearrange app icons on the desktop grid; your layout saves automatically.',
    time: '3h ago',
  },
];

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
  return detectDeviceKind(
    window.innerWidth,
    typeof navigator !== 'undefined' ? navigator.userAgent : '',
    typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0
  );
}

export function ContactCTAScene({
  reducedMotion,
  onOpenContact,
  onNavigateFinance,
  onNavigateResume,
}: ContactCTASceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const desktopRef = useRef<HTMLDivElement>(null);
  const menuStripRef = useRef<HTMLDivElement>(null);
  const menuDragRef = useRef<{ startX: number; startY: number; scrollLeft: number; moved: boolean } | null>(null);
  const animTimersRef = useRef<Partial<Record<MacAppId, number>>>({});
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
  const [windowPhase, setWindowPhase] = useState<Partial<Record<MacAppId, 'minimizing' | 'restoring' | 'closing'>>>({});
  const [activeModeId, setActiveModeId] = useState<AuditModeId>('margin');
  const [wallpaper, setWallpaper] = useState<MacWallpaperId>('obsidian');
  const [accentId, setAccentId] = useState<MacAccentId>('violet');
  const [brightness, setBrightness] = useState(100);
  const [wifiOn, setWifiOn] = useState(true);
  const [focusOn, setFocusOn] = useState(false);
  const [showDesktopIcons, setShowDesktopIcons] = useState(true);
  const [dockCompact, setDockCompact] = useState(false);
  const [locked, setLocked] = useState(false);
  const [launchpadOpen, setLaunchpadOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);
  const [spotlightQuery, setSpotlightQuery] = useState('');
  const [controlOpen, setControlOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<MacNotifItem[]>(DEFAULT_MAC_NOTIFS);
  const [macMenuOpen, setMacMenuOpen] = useState(false);
  const [windowMenuOpen, setWindowMenuOpen] = useState(false);
  const [wifiMenuOpen, setWifiMenuOpen] = useState(false);
  const [batteryMenuOpen, setBatteryMenuOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [clockText, setClockText] = useState(() => formatMacClock(new Date()));
  const [bigClock, setBigClock] = useState(() => formatBigClock(new Date()));
  const [mobileAppId, setMobileAppId] = useState<MacAppId | null>(null);
  const [deviceKind, setDeviceKind] = useState<DeviceKind>(() => getViewportDevice());
  const [desktopOrder, setDesktopOrder] = useState<MacAppId[]>(() =>
    loadSavedAppOrder(MAC_APP_ORDER_KEY, DEFAULT_APP_ORDER)
  );
  const [draggedIconId, setDraggedIconId] = useState<MacAppId | null>(null);
  const [dragOverIconId, setDragOverIconId] = useState<MacAppId | null>(null);
  const battery = useDeviceBattery();

  const accentHex = MAC_ACCENTS[accentId].hex;
  const activeAppId = getActiveAppId(windows);
  const activeAppMeta = MAC_APPS.find((a) => a.id === activeAppId) ?? null;
  const orderedDesktopApps = desktopOrder
    .map((id) => MAC_APPS.find((a) => a.id === id))
    .filter((a): a is (typeof MAC_APPS)[number] => Boolean(a));
  const minimizedApps = MAC_APPS.filter((a) => windows[a.id].open && windows[a.id].minimized);
  const spotlightResults = filterSpotlightApps(spotlightQuery);
  const festival = detectActiveFestival(new Date());

  const commitMacIconReorder = (sourceId: MacAppId, targetId: MacAppId) => {
    if (sourceId === targetId) return;
    setDesktopOrder((prev) => {
      const next = reorderAppIds(prev, sourceId, targetId);
      saveAppOrder(MAC_APP_ORDER_KEY, next);
      return next;
    });
  };

  useEffect(() => {
    const onResize = () => {
      setDeviceKind(getViewportDevice());
    };
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const timers = animTimersRef.current;
    return () => {
      Object.values(timers).forEach((t) => {
        if (t !== undefined) window.clearTimeout(t);
      });
    };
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
    setWindowMenuOpen(false);
    setWifiMenuOpen(false);
    setBatteryMenuOpen(false);
    setControlOpen(false);
    setNotifOpen(false);
    setSpotlightOpen(false);
    setContextMenu(null);
    setLaunchpadOpen(false);
  };

  const clearAnimTimer = (id: MacAppId) => {
    const prev = animTimersRef.current[id];
    if (prev !== undefined) {
      window.clearTimeout(prev);
      delete animTimersRef.current[id];
    }
  };

  const handleOpenApp = (id: MacAppId) => {
    clearAnimTimer(id);
    const wasMinimized = windows[id].open && windows[id].minimized;
    setWindows((prev) => openMacApp(prev, id));
    if (wasMinimized && !reducedMotion) {
      setWindowPhase((prev) => ({ ...prev, [id]: 'restoring' }));
      animTimersRef.current[id] = window.setTimeout(() => {
        setWindowPhase((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }, 330);
    } else {
      setWindowPhase((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }
    setMobileAppId(id);
    setLocked(false);
    setAboutOpen(false);
    closeMenus();
  };

  const handleMinimizeApp = (id: MacAppId) => {
    clearAnimTimer(id);
    if (reducedMotion) {
      setWindows((prev) => minimizeMacApp(prev, id));
      return;
    }
    setWindowPhase((prev) => ({ ...prev, [id]: 'minimizing' }));
    animTimersRef.current[id] = window.setTimeout(() => {
      setWindows((prev) => minimizeMacApp(prev, id));
      setWindowPhase((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, 330);
  };

  const handleCloseApp = (id: MacAppId) => {
    clearAnimTimer(id);
    if (reducedMotion) {
      setWindows((prev) => closeMacApp(prev, id));
      return;
    }
    setWindowPhase((prev) => ({ ...prev, [id]: 'closing' }));
    animTimersRef.current[id] = window.setTimeout(() => {
      setWindows((prev) => closeMacApp(prev, id));
      setWindowPhase((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
    }, 180);
  };

  const handleToggleMaximizeApp = (id: MacAppId) => {
    clearAnimTimer(id);
    setWindowPhase((prev) => {
      if (!prev[id]) return prev;
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setWindows((prev) => toggleMaximizeMacApp(prev, id));
  };

  const handleResetDesktop = () => {
    Object.values(animTimersRef.current).forEach((t) => {
      if (t !== undefined) window.clearTimeout(t);
    });
    animTimersRef.current = {};
    setWindowPhase({});
    setWindows(createInitialMacWindows());
    setMobileAppId(null);
    setWallpaper('obsidian');
    setAccentId('violet');
    setBrightness(100);
    setWifiOn(true);
    setFocusOn(false);
    setNotifications(DEFAULT_MAC_NOTIFS);
    setShowDesktopIcons(true);
    setDockCompact(false);
    setLocked(false);
    setAboutOpen(false);
    clearSavedAppOrder(MAC_APP_ORDER_KEY);
    setDesktopOrder([...DEFAULT_APP_ORDER]);
    closeMenus();
  };

  const handleMenuBarWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const strip = menuStripRef.current;
    if (!strip) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      strip.scrollLeft += e.deltaY;
    }
  };

  const handleMenuBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const strip = menuStripRef.current;
    if (!strip) return;
    menuDragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: strip.scrollLeft,
      moved: false,
    };
  };

  const handleMenuBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = menuDragRef.current;
    const strip = menuStripRef.current;
    if (!drag || !strip) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) drag.moved = true;
    strip.scrollLeft = drag.scrollLeft - dx;
    // Pulling down across the Mac top bar opens Notification Center
    if (dy > 26 && Math.abs(dy) > Math.abs(dx) && !locked) {
      closeMenus();
      setNotifOpen(true);
      menuDragRef.current = null;
    }
  };

  const handleMenuBarPointerUp = () => {
    menuDragRef.current = null;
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

  return (
    <section
      aria-label={
        deviceKind === 'mac'
          ? 'Interactive Studio Mac Strategy Desk'
          : deviceKind === 'ipad'
            ? 'Interactive iPad Strategy Desk'
            : 'Interactive iPhone Strategy Desk'
      }
      className="relative flex w-full scroll-mt-20 items-center justify-center overflow-hidden bg-transparent px-4 py-16 sm:px-6 sm:py-24"
    >
      <canvas
        ref={canvasRef}
        data-testid="aurora-canvas"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-[1120px] flex-col items-center">

        {/* Tablet (iPad Pro iPadOS) or Mobile (iPhone 16 Pro iOS) Frame */}
        {(deviceKind === 'ipad' || deviceKind === 'iphone') && (
          <AppleMobileDeviceView
            mode={deviceKind}
            appsIcons={APP_ICONS}
            appIconColors={APP_ICON_COLORS}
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
            clockShort={bigClock}
            bigClock={bigClock}
            activeAppId={mobileAppId}
            onOpenApp={handleOpenApp}
            onCloseApp={() => setMobileAppId(null)}
            onResetDevice={handleResetDesktop}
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
                    filter: `brightness(${focusOn ? Math.max(55, brightness - 14) : brightness}%)`,
                  }}
                  className="relative flex h-[560px] w-full flex-col overflow-hidden rounded-[0.75rem] border border-white/[0.08] transition-[filter] duration-200 sm:rounded-[0.9rem]"
                >
                  {/* Authentic Scrollable & Interactive macOS Top Menu Bar */}
                  <div
                    data-testid="mac-menu-bar"
                    onWheel={handleMenuBarWheel}
                    onPointerDown={handleMenuBarPointerDown}
                    onPointerMove={handleMenuBarPointerMove}
                    onPointerUp={handleMenuBarPointerUp}
                    onPointerCancel={handleMenuBarPointerUp}
                    className="relative z-50 flex h-8 shrink-0 items-center justify-between gap-2 border-b border-white/[0.09] bg-[#0B0B11]/88 px-2.5 text-[11px] text-[#E4E4E7] backdrop-blur-xl sm:px-3.5"
                  >
                    {/* Left fixed + horizontally scrollable navigation strip */}
                    <div
                      ref={menuStripRef}
                      data-testid="mac-menu-scroll-strip"
                      className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto scroll-smooth whitespace-nowrap pr-2"
                    >
                      <button
                        type="button"
                        data-no-sheen="true"
                        aria-label="Open Studio Mac Menu"
                        aria-expanded={macMenuOpen}
                        onClick={() => {
                          const next = !macMenuOpen;
                          closeMenus();
                          setMacMenuOpen(next);
                        }}
                        className="inline-flex shrink-0 cursor-pointer items-center rounded px-1.5 py-0.5 text-white hover:bg-white/12"
                      >
                        <Command className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <span className="shrink-0 px-1 font-semibold text-white">
                        {locked ? 'Lock Screen' : (activeAppMeta?.shortTitle ?? 'Finder')}
                      </span>

                      {!locked && (
                        <>
                          <button
                            type="button"
                            data-no-sheen="true"
                            data-testid="mac-window-menu-trigger"
                            aria-expanded={windowMenuOpen}
                            onClick={() => {
                              const next = !windowMenuOpen;
                              closeMenus();
                              setWindowMenuOpen(next);
                            }}
                            className={`shrink-0 cursor-pointer rounded px-1.5 py-0.5 transition-colors ${
                              windowMenuOpen ? 'bg-white/16 text-white' : 'text-[#D4D4D8] hover:bg-white/10 hover:text-white'
                            }`}
                          >
                            Window
                          </button>

                          <span aria-hidden="true" className="mx-1 h-3 w-px shrink-0 bg-white/15" />

                          {MAC_APPS.map((app) => {
                            const isCurrent = activeAppId === app.id;
                            const isMin = windows[app.id].open && windows[app.id].minimized;
                            return (
                              <button
                                key={app.id}
                                type="button"
                                data-no-sheen="true"
                                onClick={() => handleOpenApp(app.id)}
                                className={`shrink-0 cursor-pointer rounded px-1.5 py-0.5 transition-colors ${
                                  isCurrent
                                    ? 'bg-white/15 font-semibold text-white'
                                    : isMin
                                      ? 'text-[#FDE68A] hover:bg-white/10'
                                      : app.id === 'finance'
                                        ? 'text-[#38BDF8] hover:bg-white/10 hover:text-white'
                                        : app.id === 'resume'
                                          ? 'text-[#C4B5FD] hover:bg-white/10 hover:text-white'
                                          : 'text-[#C4C4CC] hover:bg-white/10 hover:text-white'
                                }`}
                              >
                                {app.shortTitle}
                              </button>
                            );
                          })}
                        </>
                      )}
                    </div>

                    {/* Right status icons — every icon opens an interactive panel */}
                    <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
                      {focusOn && (
                        <Moon className="h-3 w-3 text-[#C4B5FD]" aria-label="Focus mode active" />
                      )}
                      <button
                        type="button"
                        data-no-sheen="true"
                        aria-label="Wi-Fi status"
                        onClick={() => {
                          const next = !wifiMenuOpen;
                          closeMenus();
                          setWifiMenuOpen(next);
                        }}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-white/12"
                      >
                        <Wifi className={`h-3.5 w-3.5 ${wifiOn ? 'text-[#E4E4E7]' : 'text-[#52525B]'}`} />
                      </button>
                      <button
                        type="button"
                        data-no-sheen="true"
                        data-testid="mac-battery-trigger"
                        aria-label="Battery status"
                        onClick={() => {
                          const next = !batteryMenuOpen;
                          closeMenus();
                          setBatteryMenuOpen(next);
                        }}
                        className="hidden h-6 cursor-pointer items-center gap-1 rounded px-1.5 hover:bg-white/12 sm:inline-flex"
                      >
                        {battery.supported && battery.levelPct !== null && (
                          <span className="font-mono text-[10px] tabular-nums text-[#E4E4E7]">
                            {battery.levelPct}%
                          </span>
                        )}
                        {battery.charging ? (
                          <BatteryCharging className="h-3.5 w-3.5 text-[#38BDF8]" />
                        ) : (
                          <Battery className="h-3.5 w-3.5 text-[#E4E4E7]" />
                        )}
                      </button>
                      {!locked && (
                        <>
                          <button
                            type="button"
                            data-no-sheen="true"
                            aria-label="Open Launchpad"
                            onClick={() => {
                              const next = !launchpadOpen;
                              closeMenus();
                              setLaunchpadOpen(next);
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
                              const next = !spotlightOpen;
                              closeMenus();
                              setSpotlightOpen(next);
                            }}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-white/12"
                          >
                            <Search className="h-3.5 w-3.5 text-[#E4E4E7]" />
                          </button>
                          <button
                            type="button"
                            data-no-sheen="true"
                            data-testid="mac-control-trigger"
                            aria-label="Open Control Center"
                            onClick={() => {
                              const next = !controlOpen;
                              closeMenus();
                              setControlOpen(next);
                            }}
                            className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded hover:bg-white/12"
                          >
                            <SlidersHorizontal className="h-3.5 w-3.5 text-[#E4E4E7]" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        data-no-sheen="true"
                        data-testid="mac-notification-trigger"
                        aria-label="Open Notification Center"
                        aria-expanded={notifOpen}
                        onClick={() => {
                          const next = !notifOpen;
                          closeMenus();
                          setNotifOpen(next);
                        }}
                        className={`inline-flex h-6 cursor-pointer items-center gap-1.5 rounded px-1.5 font-mono text-[10px] tabular-nums transition-colors ${
                          notifOpen ? 'bg-white/16 text-white' : 'text-[#E4E4E7] hover:bg-white/12'
                        }`}
                      >
                        <Bell className="h-3 w-3 text-[#C4B5FD]" />
                        <span className="hidden whitespace-nowrap sm:inline">{clockText}</span>
                        {notifications.length > 0 && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#FB7185]" />
                        )}
                      </button>
                    </div>

                    {/* Mac Menu Dropdown */}
                    {macMenuOpen && (
                      <div className="mac-panel-enter absolute left-2.5 top-9 z-50 w-52 rounded-xl border border-white/15 bg-[#121218]/96 p-1.5 text-left shadow-2xl backdrop-blur-2xl">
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

                    {/* Window Menu Dropdown (Tile / Minimize / Maximize / Restore) */}
                    {windowMenuOpen && (
                      <div className="mac-panel-enter absolute left-20 top-9 z-50 w-52 rounded-xl border border-white/15 bg-[#121218]/96 p-1.5 text-left shadow-2xl backdrop-blur-2xl">
                        {activeAppId && (
                          <>
                            <button type="button" data-no-sheen="true" onClick={() => { handleToggleMaximizeApp(activeAppId); closeMenus(); }} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-white hover:bg-white/12">
                              {windows[activeAppId].maximized ? 'Restore Window' : 'Maximize Active Window'}
                            </button>
                            <button type="button" data-no-sheen="true" onClick={() => { handleMinimizeApp(activeAppId); closeMenus(); }} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#E4E4E7] hover:bg-white/12">
                              Minimize to Dock
                            </button>
                            <button type="button" data-no-sheen="true" onClick={() => { setWindows((prev) => tileMacWindow(prev, activeAppId, 'left')); closeMenus(); }} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#E4E4E7] hover:bg-white/12">
                              Tile Window Left
                            </button>
                            <button type="button" data-no-sheen="true" onClick={() => { setWindows((prev) => tileMacWindow(prev, activeAppId, 'right')); closeMenus(); }} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#E4E4E7] hover:bg-white/12">
                              Tile Window Right
                            </button>
                            <button type="button" data-no-sheen="true" onClick={() => { setWindows((prev) => tileMacWindow(prev, activeAppId, 'center')); closeMenus(); }} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#E4E4E7] hover:bg-white/12">
                              Center Window
                            </button>
                            <div className="my-1 border-t border-white/10" />
                          </>
                        )}
                        <button type="button" data-no-sheen="true" onClick={() => { setWindows((prev) => minimizeAllMacApps(prev)); closeMenus(); }} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#E4E4E7] hover:bg-white/12">
                          Minimize All Windows
                        </button>
                        <button type="button" data-no-sheen="true" onClick={() => { setWindows((prev) => restoreAllMacApps(prev)); closeMenus(); }} className="flex w-full cursor-pointer rounded-lg px-2.5 py-1.5 text-xs text-[#38BDF8] hover:bg-white/12">
                          Restore All Windows
                        </button>
                      </div>
                    )}

                    {/* Wi-Fi Popover */}
                    {wifiMenuOpen && (
                      <div className="mac-panel-enter absolute right-24 top-9 z-50 w-52 rounded-2xl border border-white/15 bg-[#121218]/96 p-3 text-left shadow-2xl backdrop-blur-2xl">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white">Wi-Fi</span>
                          <button
                            type="button"
                            data-no-sheen="true"
                            onClick={() => setWifiOn((v) => !v)}
                            className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              wifiOn ? 'bg-[#38BDF8] text-[#09090B]' : 'bg-white/10 text-[#A1A1AA]'
                            }`}
                          >
                            {wifiOn ? 'On' : 'Off'}
                          </button>
                        </div>
                        <p className="mt-2 font-mono text-[10px] text-[#A1A1AA]">
                          {wifiOn ? 'Connected · DesiMuchads 5G' : 'Disconnected'}
                        </p>
                      </div>
                    )}

                    {/* Battery Popover */}
                    {batteryMenuOpen && (
                      <div
                        data-testid="mac-battery-popover"
                        className="mac-panel-enter absolute right-20 top-9 z-50 w-56 rounded-2xl border border-white/15 bg-[#121218]/96 p-3 text-left shadow-2xl backdrop-blur-2xl"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-white">Power</span>
                          <span className="font-mono text-xs text-[#38BDF8]">
                            {battery.supported && battery.levelPct !== null ? `${battery.levelPct}%` : 'Live N/A'}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[10.5px] text-[#D4D4D8]">
                          {battery.supported
                            ? battery.charging
                              ? 'Synced · Charging / Power Adapter'
                              : 'Synced · Running on Battery'
                            : 'Browser does not expose live battery status.'}
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#A1A1AA]">
                          {battery.supported
                            ? 'Live reading from this device'
                            : 'Try Chrome or Edge on a laptop/Android device'}
                        </p>
                      </div>
                    )}

                    {/* Control Center */}
                    {controlOpen && (
                      <div className="mac-panel-enter absolute right-2.5 top-9 z-50 w-60 space-y-3 rounded-2xl border border-white/15 bg-[#121218]/95 p-3 text-left shadow-2xl backdrop-blur-2xl">
                        <div className="flex items-center justify-between gap-2">
                          <button type="button" data-no-sheen="true" onClick={() => setWifiOn((v) => !v)} className={`flex flex-1 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] ${wifiOn ? 'bg-[#38BDF8] text-[#09090B] font-semibold' : 'bg-white/[0.06] text-[#A1A1AA]'}`}>
                            <Wifi className="h-3 w-3" /> Wi-Fi
                          </button>
                          <button type="button" data-no-sheen="true" onClick={() => setFocusOn((v) => !v)} className={`flex flex-1 cursor-pointer items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] ${focusOn ? 'bg-[#A78BFA] text-[#09090B] font-semibold' : 'bg-white/[0.06] text-[#D4D4D8]'}`}>
                            <Moon className="h-3 w-3" /> Focus
                          </button>
                        </div>

                        <label className="block text-[10.5px] text-[#D4D4D8]">
                          <div className="mb-1 flex justify-between">
                            <span>Display Brightness</span>
                            <span className="font-mono tabular-nums">{brightness}%</span>
                          </div>
                          <input type="range" min={55} max={115} value={brightness} onChange={(e) => setBrightness(Number(e.target.value))} className="w-full cursor-pointer accent-[#A78BFA]" />
                        </label>

                        <div className="flex items-center gap-1.5">
                          {Object.values(MAC_ACCENTS).map((ac) => (
                            <button
                              key={ac.id}
                              type="button"
                              data-no-sheen="true"
                              aria-label={`Set accent ${ac.label}`}
                              onClick={() => setAccentId(ac.id)}
                              className={`h-5 w-5 cursor-pointer rounded-full border-2 transition-transform ${
                                accentId === ac.id ? 'scale-110 border-white' : 'border-transparent opacity-75 hover:opacity-100'
                              }`}
                              style={{ backgroundColor: ac.hex }}
                            />
                          ))}
                        </div>

                        <div className="grid grid-cols-2 gap-1">
                          {Object.values(MAC_WALLPAPERS).map((wp) => (
                            <button key={wp.id} type="button" data-no-sheen="true" onClick={() => setWallpaper(wp.id)} className={`cursor-pointer rounded-lg px-2 py-1 text-[10px] ${wallpaper === wp.id ? 'bg-white/20 text-white' : 'bg-white/[0.04] text-[#A1A1AA]'}`}>
                              {wp.label.split(' ')[0]}
                            </button>
                          ))}
                        </div>

                        <div className="flex gap-1.5 border-t border-white/10 pt-2">
                          <button type="button" data-no-sheen="true" onClick={() => { setLocked(true); closeMenus(); }} className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-white/[0.07] py-1.5 text-[10.5px] text-white hover:bg-white/14">
                            <Lock className="h-3 w-3" /> Lock
                          </button>
                          <button type="button" data-no-sheen="true" onClick={handleResetDesktop} className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-white/[0.07] py-1.5 text-[10.5px] text-[#FDA4AF] hover:bg-white/14">
                            <RotateCcw className="h-3 w-3" /> Reset
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Animated macOS Notification Center Slide-Down Panel */}
                    {notifOpen && (
                      <div
                        data-testid="mac-notification-center"
                        onWheel={(e) => e.stopPropagation()}
                        onPointerDown={(e) => e.stopPropagation()}
                        className="mac-panel-enter absolute right-2.5 top-9 z-50 w-72 max-h-[380px] overflow-y-auto overscroll-contain touch-pan-y space-y-2.5 rounded-2xl border border-white/18 bg-[#12121B]/95 p-3 text-left shadow-2xl backdrop-blur-2xl"
                      >
                        <div className="flex items-center justify-between border-b border-white/10 pb-2">
                          <div>
                            <p className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#C4B5FD]">
                              Notification Center
                            </p>
                            <p className="text-xs font-semibold text-white">{clockText}</p>
                          </div>
                          {notifications.length > 0 ? (
                            <button
                              type="button"
                              data-no-sheen="true"
                              onClick={() => setNotifications([])}
                              className="cursor-pointer rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-[#E4E4E7] hover:bg-white/20"
                            >
                              Clear
                            </button>
                          ) : (
                            <button
                              type="button"
                              data-no-sheen="true"
                              onClick={() => setNotifications(DEFAULT_MAC_NOTIFS)}
                              className="cursor-pointer rounded-full bg-white/10 px-2.5 py-1 text-[10px] text-[#38BDF8] hover:bg-white/20"
                            >
                              Restore
                            </button>
                          )}
                        </div>

                        {festival && (
                          <div className="rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-2.5">
                            <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#FDE68A]">
                              <Sparkles className="h-3 w-3" />
                              <span>{festival.name}</span>
                            </div>
                            <p className="mt-0.5 text-[10.5px] text-[#E4E4E7]">{festival.greeting}</p>
                          </div>
                        )}

                        {notifications.length === 0 ? (
                          <p className="py-5 text-center text-[11px] text-[#A1A1AA]">
                            You&apos;re all caught up.
                          </p>
                        ) : (
                          notifications.map((item) => (
                            <div
                              key={item.id}
                              className="group relative rounded-xl border border-white/12 bg-white/[0.06] p-2.5 transition-colors hover:bg-white/[0.1]"
                            >
                              <button
                                type="button"
                                data-no-sheen="true"
                                aria-label={`Dismiss ${item.title}`}
                                onClick={() => setNotifications((prev) => prev.filter((n) => n.id !== item.id))}
                                className="absolute right-2 top-2 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#A1A1AA] hover:bg-white/15 hover:text-white"
                              >
                                <X className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                data-no-sheen="true"
                                onClick={() => handleOpenApp(item.appId)}
                                className="w-full cursor-pointer pr-5 text-left"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[11px] font-semibold text-white">{item.title}</span>
                                  <span className="font-mono text-[9px] text-[#A1A1AA]">{item.time}</span>
                                </div>
                                <p className="mt-0.5 text-[10px] leading-snug text-[#D4D4D8]">{item.body}</p>
                              </button>
                            </div>
                          ))
                        )}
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
                      className="relative z-10 flex-1 overflow-hidden"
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

                      {/* Desktop 2-Column Draggable Icon Grid — all 11 icons cleanly fitted above Dock */}
                      {showDesktopIcons && (
                        <div
                          data-testid="mac-desktop-grid"
                          className="pointer-events-auto absolute right-3 top-2.5 z-10 grid grid-cols-2 gap-x-1 gap-y-1"
                        >
                          {orderedDesktopApps.map((app) => {
                            const Icon = APP_ICONS[app.id];
                            const isDragging = draggedIconId === app.id;
                            const isDropTarget =
                              dragOverIconId === app.id && draggedIconId !== null && draggedIconId !== app.id;
                            return (
                              <button
                                key={app.id}
                                type="button"
                                draggable
                                data-no-sheen="true"
                                data-testid={`mac-desktop-icon-${app.id}`}
                                onDragStart={(e) => {
                                  setDraggedIconId(app.id);
                                  e.dataTransfer.effectAllowed = 'move';
                                  e.dataTransfer.setData('text/plain', app.id);
                                }}
                                onDragOver={(e) => {
                                  e.preventDefault();
                                  e.dataTransfer.dropEffect = 'move';
                                  if (dragOverIconId !== app.id) setDragOverIconId(app.id);
                                }}
                                onDragLeave={() => {
                                  if (dragOverIconId === app.id) setDragOverIconId(null);
                                }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  const sourceId = (e.dataTransfer.getData('text/plain') || draggedIconId) as MacAppId | null;
                                  if (sourceId && MAC_APPS.some((a) => a.id === sourceId)) {
                                    commitMacIconReorder(sourceId, app.id);
                                  }
                                  setDraggedIconId(null);
                                  setDragOverIconId(null);
                                }}
                                onDragEnd={() => {
                                  setDraggedIconId(null);
                                  setDragOverIconId(null);
                                }}
                                onClick={() => handleOpenApp(app.id)}
                                className={`group flex w-[58px] cursor-grab flex-col items-center gap-0.5 rounded-lg py-1 text-center transition-all hover:bg-white/[0.1] active:cursor-grabbing ${
                                  isDragging ? 'scale-95 opacity-55' : ''
                                } ${isDropTarget ? 'ring-2 ring-[#38BDF8] bg-[#38BDF8]/15 scale-105' : ''}`}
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

                      {/* Desktop Draggable Windows with True Full-Desktop Maximize & Genie Minimize */}
                      {MAC_APPS.map((app) => {
                        const win = windows[app.id];
                        const phase = windowPhase[app.id];
                        if (!win.open || (win.minimized && phase !== 'minimizing')) return null;
                        const isWide = app.id === 'audit' || app.id === 'finance' || app.id === 'resume';
                        const isActive = activeAppId === app.id;
                        const style: React.CSSProperties = win.maximized
                          ? {
                              left: '0%',
                              top: '0%',
                              width: '100%',
                              height: '100%',
                              minHeight: '100%',
                              maxHeight: '100%',
                              borderRadius: '0px',
                              zIndex: win.z + 20,
                            }
                          : {
                              left: `${win.x}%`,
                              top: `${win.y}%`,
                              width: win.widthPct ? `${win.widthPct}%` : isWide ? '77%' : '62%',
                              height: win.heightPct
                                ? `${win.heightPct}%`
                                : app.id === 'finance' || app.id === 'resume'
                                  ? '86%'
                                  : undefined,
                              minHeight: '340px',
                              maxHeight: win.heightPct ? `${win.heightPct}%` : '94%',
                              zIndex: win.z,
                            };
                        const animClass =
                          phase === 'minimizing'
                            ? 'mac-window-minimizing'
                            : phase === 'restoring'
                              ? 'mac-window-restoring'
                              : phase === 'closing'
                                ? 'mac-window-closing'
                                : '';

                        return (
                          <div
                            key={app.id}
                            data-testid={`mac-window-${app.id}`}
                            data-maximized={win.maximized ? 'true' : 'false'}
                            onPointerDown={() => setWindows((prev) => focusMacApp(prev, app.id))}
                            style={style}
                            className={`absolute flex flex-col overflow-hidden rounded-2xl border bg-[#101016]/94 shadow-[0_26px_70px_rgba(0,0,0,0.62)] backdrop-blur-2xl transition-[left,top,width,height,border-radius] duration-250 ease-out ${
                              isActive ? 'border-white/[0.24]' : 'border-white/[0.1]'
                            } ${animClass}`}
                          >
                            <div
                              onPointerDown={(e) => handleStartDrag(e, win)}
                              onPointerMove={handleDragMove}
                              onPointerUp={() => { dragRef.current = null; }}
                              onPointerCancel={() => { dragRef.current = null; }}
                              onDoubleClick={() => handleToggleMaximizeApp(app.id)}
                              className="flex h-9 shrink-0 cursor-grab select-none items-center justify-between border-b border-white/[0.08] bg-white/[0.05] px-3 active:cursor-grabbing"
                            >
                              <div className="group/dots flex items-center gap-2">
                                <button
                                  type="button"
                                  data-no-sheen="true"
                                  data-testid={`mac-close-${app.id}`}
                                  aria-label={`Close ${app.title}`}
                                  title="Close"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onDoubleClick={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCloseApp(app.id);
                                  }}
                                  className="flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-[#FB7185] text-[#4C0519] transition-transform hover:scale-110"
                                >
                                  <X className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover/dots:opacity-100" strokeWidth={3} />
                                </button>
                                <button
                                  type="button"
                                  data-no-sheen="true"
                                  data-testid={`mac-minimize-${app.id}`}
                                  aria-label={`Minimize ${app.title}`}
                                  title="Minimize to Dock"
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onDoubleClick={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMinimizeApp(app.id);
                                  }}
                                  className="flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-[#FBBF24] text-[#451A03] transition-transform hover:scale-110"
                                >
                                  <Minus className="h-2.5 w-2.5 opacity-0 transition-opacity group-hover/dots:opacity-100" strokeWidth={3} />
                                </button>
                                <button
                                  type="button"
                                  data-no-sheen="true"
                                  data-testid={`mac-maximize-${app.id}`}
                                  aria-label={`${win.maximized ? 'Restore' : 'Maximize'} ${app.title}`}
                                  title={win.maximized ? 'Exit Full Size' : 'Maximize'}
                                  onPointerDown={(e) => e.stopPropagation()}
                                  onDoubleClick={(e) => e.stopPropagation()}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleMaximizeApp(app.id);
                                  }}
                                  className="flex h-3.5 w-3.5 cursor-pointer items-center justify-center rounded-full bg-[#38BDF8] text-[#082F49] transition-transform hover:scale-110"
                                >
                                  {win.maximized ? (
                                    <Minimize2 className="h-2 w-2 opacity-0 transition-opacity group-hover/dots:opacity-100" strokeWidth={3} />
                                  ) : (
                                    <Maximize2 className="h-2 w-2 opacity-0 transition-opacity group-hover/dots:opacity-100" strokeWidth={3} />
                                  )}
                                </button>
                              </div>
                              <span className="truncate px-2 font-mono text-[11px] font-medium text-[#E4E4E7]">
                                {app.title}
                              </span>
                              <button
                                type="button"
                                data-no-sheen="true"
                                aria-label={win.maximized ? `Restore ${app.shortTitle}` : `Expand ${app.shortTitle}`}
                                onPointerDown={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleToggleMaximizeApp(app.id);
                                }}
                                className="inline-flex h-6 w-12 cursor-pointer items-center justify-end text-[#A1A1AA] hover:text-white"
                              >
                                {win.maximized ? <Minimize2 className="h-3 w-3" /> : <Maximize2 className="h-3 w-3" />}
                              </button>
                            </div>
                            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{renderAppBody(app.id)}</div>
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

                  {/* Authentic macOS Floating Glass Dock with Minimized Window Tray */}
                  {!locked && (
                    <div className="relative z-30 flex shrink-0 items-center justify-center overflow-x-auto pb-2 pt-1.5 px-2">
                      <div role="toolbar" aria-label="Mac Dock" className="inline-flex items-center gap-1 rounded-2xl border border-white/[0.18] bg-[#14141C]/78 px-2 py-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.5)] backdrop-blur-2xl sm:gap-1.5 sm:px-2.5">
                        {MAC_APPS.map((app) => {
                          const Icon = APP_ICONS[app.id];
                          const isOpen = windows[app.id].open;
                          const isMin = windows[app.id].open && windows[app.id].minimized;
                          const isFocused = activeAppId === app.id;
                          const sizeClass = dockCompact ? 'h-7 w-7' : 'h-8 w-8 sm:h-9 sm:w-9';
                          return (
                            <button key={app.id} type="button" data-no-sheen="true" data-testid={`mac-dock-${app.id}`} aria-label={`Open ${app.shortTitle}`} title={isMin ? `Restore ${app.title}` : app.title} onClick={() => handleOpenApp(app.id)} className="group flex shrink-0 cursor-pointer flex-col items-center gap-0.5 transition-transform duration-150 hover:-translate-y-1.5">
                              <span className={`flex ${sizeClass} items-center justify-center rounded-xl bg-gradient-to-br ${APP_ICON_COLORS[app.id]} text-white shadow-md ${isFocused ? 'ring-1 ring-white/55' : ''} ${isMin ? 'opacity-80' : ''}`}>
                                <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                              </span>
                              <span aria-hidden="true" style={{ backgroundColor: isMin ? '#FBBF24' : accentHex }} className={`h-1 w-1 rounded-full ${isOpen ? 'opacity-100' : 'opacity-0'}`} />
                            </button>
                          );
                        })}

                        <div aria-hidden="true" className="mx-0.5 h-6 w-px bg-white/[0.16]" />

                        {/* Minimized Windows Tray (just like macOS Dock right side) */}
                        {minimizedApps.map((app) => {
                          const Icon = APP_ICONS[app.id];
                          return (
                            <button
                              key={`min-${app.id}`}
                              type="button"
                              data-no-sheen="true"
                              data-testid={`mac-dock-minimized-${app.id}`}
                              aria-label={`Restore minimized ${app.title}`}
                              title={`Restore ${app.title}`}
                              onClick={() => handleOpenApp(app.id)}
                              className="group flex shrink-0 cursor-pointer flex-col items-center gap-0.5 transition-transform duration-150 hover:-translate-y-1.5"
                            >
                              <span className="relative flex h-8 w-11 items-center justify-center rounded-md border border-white/25 bg-[#12121A]/95 shadow-md">
                                <span className="absolute left-1 top-1 flex gap-0.5">
                                  <span className="h-1 w-1 rounded-full bg-[#FB7185]" />
                                  <span className="h-1 w-1 rounded-full bg-[#FBBF24]" />
                                </span>
                                <span className={`mt-1 flex h-4 w-4 items-center justify-center rounded bg-gradient-to-br ${APP_ICON_COLORS[app.id]} text-white`}>
                                  <Icon className="h-2.5 w-2.5" />
                                </span>
                              </span>
                              <span className="h-1 w-1 rounded-full bg-[#FBBF24]" aria-hidden="true" />
                            </button>
                          );
                        })}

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
