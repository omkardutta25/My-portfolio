import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Battery,
  BatteryCharging,
  Bell,
  ChevronLeft,
  LayoutGrid,
  Lock,
  Moon,
  MoreHorizontal,
  Plane,
  RotateCcw,
  Search,
  Signal,
  SlidersHorizontal,
  Sparkles,
  Wifi,
  X,
} from 'lucide-react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';
import { detectActiveFestival } from '../utils/festivals';
import { computeProfitAdvisor, formatINRCompact } from '../utils/financeSuite';
import {
  MAC_ACCENTS,
  MAC_APPS,
  MAC_WALLPAPERS,
  MacAccentId,
  MacAppId,
  MacWallpaperId,
} from '../utils/macOsState';
import {
  clearSavedAppOrder,
  DEFAULT_APP_ORDER,
  loadSavedAppOrder,
  reorderAppIds,
  saveAppOrder,
} from '../utils/appOrder';
import { useDeviceBattery } from '../hooks/useDeviceBattery';

interface MarginPreset {
  id: string;
  label: string;
  cogsPct: number;
  shipPct: number;
  feePct: number;
  adPct: number;
  fixedBase: number;
}

const MARGIN_PRESETS: MarginPreset[] = [
  { id: 'd2c', label: 'D2C', cogsPct: 0.34, shipPct: 0.1, feePct: 0.03, adPct: 0.24, fixedBase: 110000 },
  { id: 'beauty', label: 'Beauty', cogsPct: 0.26, shipPct: 0.09, feePct: 0.04, adPct: 0.28, fixedBase: 135000 },
  { id: 'food', label: 'Food', cogsPct: 0.42, shipPct: 0.11, feePct: 0.06, adPct: 0.18, fixedBase: 95000 },
];

interface MobileNotifItem {
  id: string;
  appId: MacAppId;
  appLabel: string;
  title: string;
  body: string;
  time: string;
}

const DEFAULT_MOBILE_NOTIFS: MobileNotifItem[] = [
  {
    id: 'm-finance',
    appId: 'finance',
    appLabel: 'Finance Suite',
    title: '360° Checkup Ready',
    body: 'Review contribution margin, cash runway & break-even ROAS.',
    time: 'now',
  },
  {
    id: 'm-audit',
    appId: 'audit',
    appLabel: 'Margin Audit',
    title: 'Book Strategy Review',
    body: 'Align ad spend with net profit before scaling budgets.',
    time: '8m',
  },
  {
    id: 'm-resume',
    appId: 'resume',
    appLabel: 'Executive CV',
    title: 'Omkar Dutta Profile',
    body: 'Experience, leadership roles & certifications available.',
    time: '1h',
  },
  {
    id: 'm-safari',
    appId: 'safari',
    appLabel: 'Safari',
    title: 'Live Company Browser',
    body: 'Browse desimuchads.in or search any topic right inside this screen.',
    time: '2h',
  },
  {
    id: 'm-notes',
    appId: 'notes',
    appLabel: 'Notes',
    title: 'Tip: Drag App Icons',
    body: 'Drag and drop icons on the Home Screen to organize your dock grid.',
    time: '3h',
  },
];

interface MobileDeviceProps {
  mode: 'ipad' | 'iphone';
  variant?: 'default' | 'hero';
  appsIcons: Record<MacAppId, typeof Sparkles>;
  appIconColors: Record<MacAppId, string>;
  wallpaper: MacWallpaperId;
  onChangeWallpaper: (id: MacWallpaperId) => void;
  accentId?: MacAccentId;
  onChangeAccent?: (id: MacAccentId) => void;
  brightness: number;
  onChangeBrightness: (v: number) => void;
  wifiOn: boolean;
  onToggleWifi: () => void;
  locked: boolean;
  onToggleLock: (v: boolean) => void;
  accentHex: string;
  clockShort: string;
  bigClock: string;
  activeAppId: MacAppId | null;
  onOpenApp: (id: MacAppId) => void;
  onCloseApp: () => void;
  onResetDevice?: () => void;
  renderAppBody: (id: MacAppId) => React.ReactNode;
}

const DOCK_IDS_IPHONE: MacAppId[] = ['audit', 'finance', 'resume', 'mail'];
const DOCK_IDS_IPAD: MacAppId[] = ['audit', 'finance', 'resume', 'calc', 'safari', 'mail'];

export function AppleMobileDeviceView({
  mode,
  variant = 'default',
  appsIcons,
  appIconColors,
  wallpaper,
  onChangeWallpaper,
  accentId = 'violet',
  onChangeAccent,
  brightness,
  onChangeBrightness,
  wifiOn,
  onToggleWifi,
  locked,
  onToggleLock,
  accentHex,
  clockShort,
  bigClock,
  activeAppId,
  onOpenApp,
  onCloseApp,
  onResetDevice,
  renderAppBody,
}: MobileDeviceProps) {
  const [controlOpen, setControlOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [islandExpanded, setIslandExpanded] = useState(false);
  const [airplaneOn, setAirplaneOn] = useState(false);
  const [notifications, setNotifications] = useState<MobileNotifItem[]>(DEFAULT_MOBILE_NOTIFS);
  const [pullOffset, setPullOffset] = useState(0);
  const pullRef = useRef<{ startY: number; startX: number; side: 'left' | 'right' } | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusOn, setFocusOn] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  // Interactive Quick Margin Snapshot widget state (for iPad Today column)
  const [presetId, setPresetId] = useState<string>(MARGIN_PRESETS[0].id);
  const [revenue, setRevenue] = useState<number>(1200000);

  const isPhone = mode === 'iphone';
  const isHeroPad = !isPhone && variant === 'hero';
  const deviceKey = isHeroPad ? 'hero-ipad' : mode;
  const orderStorageKey = `omkar_app_order_${deviceKey}_v1`;
  const battery = useDeviceBattery();

  const [appOrder, setAppOrder] = useState<MacAppId[]>(() =>
    loadSavedAppOrder(orderStorageKey, DEFAULT_APP_ORDER)
  );
  const [draggedAppId, setDraggedAppId] = useState<MacAppId | null>(null);
  const [dragOverAppId, setDragOverAppId] = useState<MacAppId | null>(null);
  const suppressClickRef = useRef(false);
  const touchDragRef = useRef<{
    id: MacAppId;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);

  useEffect(() => {
    setAppOrder(loadSavedAppOrder(orderStorageKey, DEFAULT_APP_ORDER));
  }, [orderStorageKey]);

  const festival = detectActiveFestival(new Date());
  const activeMeta = activeAppId ? MAC_APPS.find((a) => a.id === activeAppId) ?? null : null;
  const dockIds = isPhone ? DOCK_IDS_IPHONE : DOCK_IDS_IPAD;
  const preset = MARGIN_PRESETS.find((p) => p.id === presetId) ?? MARGIN_PRESETS[0];

  const orderedApps = appOrder
    .map((id) => MAC_APPS.find((a) => a.id === id))
    .filter((a): a is (typeof MAC_APPS)[number] => Boolean(a));

  const marginPreview = computeProfitAdvisor({
    revenue,
    cogs: revenue * preset.cogsPct,
    shippingAndPack: revenue * preset.shipPct,
    platformFees: revenue * preset.feePct,
    adSpend: revenue * preset.adPct,
    fixedCosts: preset.fixedBase,
    taxRatePct: 25,
  });

  const filteredApps = searchQuery.trim()
    ? orderedApps.filter(
        (a) =>
          a.shortTitle.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          a.title.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          a.description.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : orderedApps;

  const commitReorder = (sourceId: MacAppId, targetId: MacAppId) => {
    if (sourceId === targetId) return;
    setAppOrder((prev) => {
      const next = reorderAppIds(prev, sourceId, targetId);
      saveAppOrder(orderStorageKey, next);
      return next;
    });
  };

  const dateLine = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const frameClass = isPhone
    ? 'relative mx-auto w-full max-w-[356px]'
    : isHeroPad
      ? 'relative mx-auto w-full max-w-[660px]'
      : 'relative mx-auto w-full max-w-[780px]';

  const shellClass = isPhone
    ? 'relative rounded-[2.95rem] bg-gradient-to-b from-[#5A5A62] via-[#2D2D34] to-[#1A1A20] p-[6px] shadow-[0_38px_90px_rgba(0,0,0,0.82),0_0_0_1px_rgba(255,255,255,0.22)]'
    : 'relative rounded-[1.85rem] sm:rounded-[2.05rem] bg-gradient-to-b from-[#5C5C66] via-[#2A2A32] to-[#17171D] p-[4px] sm:p-[5px] shadow-[0_36px_96px_rgba(0,0,0,0.78),0_0_0_1px_rgba(255,255,255,0.24)]';

  const bezelClass = isPhone
    ? 'relative rounded-[2.58rem] bg-[#060608] p-[8px]'
    : 'relative rounded-[1.6rem] sm:rounded-[1.78rem] bg-[#060608] p-[10px] sm:p-[13px]';

  // True 4:3 iPad Pro landscape aspect ratio on sm+ screens; comfortable height on narrow phones
  const screenClass = isPhone
    ? 'relative flex h-[640px] w-full flex-col overflow-hidden rounded-[2.15rem] border border-white/[0.08] transition-[filter] duration-200'
    : isHeroPad
      ? 'relative flex h-[470px] w-full flex-col overflow-hidden rounded-[1.08rem] border border-white/[0.09] transition-[filter] duration-200 sm:h-auto sm:aspect-[4/3] sm:rounded-[1.22rem]'
      : 'relative flex h-[490px] w-full flex-col overflow-hidden rounded-[1.18rem] border border-white/[0.09] transition-[filter] duration-200 sm:h-auto sm:aspect-[4/3] sm:rounded-[1.28rem]';

  const handleLaunchApp = (id: MacAppId) => {
    onOpenApp(id);
    setLibraryOpen(false);
    setSwitcherOpen(false);
    setControlOpen(false);
    setNotifOpen(false);
    setIslandExpanded(false);
  };

  const handleStatusPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    pullRef.current = {
      startY: e.clientY,
      startX: e.clientX,
      side: relX > 0.62 ? 'right' : 'left',
    };
  };

  const handleStatusPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pullRef.current) return;
    const dy = e.clientY - pullRef.current.startY;
    if (dy > 0) {
      setPullOffset(Math.min(72, dy));
    }
  };

  const handleStatusPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pullRef.current) return;
    const dy = e.clientY - pullRef.current.startY;
    const side = pullRef.current.side;
    pullRef.current = null;
    setPullOffset(0);
    if (dy > 24 && !locked) {
      if (side === 'right') {
        setControlOpen(true);
        setNotifOpen(false);
      } else {
        setNotifOpen(true);
        setControlOpen(false);
      }
      setSwitcherOpen(false);
      setIslandExpanded(false);
    }
  };

  return (
    <div
      data-testid={isPhone ? 'iphone-device' : isHeroPad ? 'hero-ipad-device' : 'ipad-device'}
      className={frameClass}
    >
      {/* Hardware side buttons silhouette */}
      {isPhone ? (
        <>
          <span aria-hidden="true" className="absolute -left-[2.5px] top-28 h-8 w-[3px] rounded-l bg-[#52525B]" />
          <span aria-hidden="true" className="absolute -left-[2.5px] top-40 h-12 w-[3px] rounded-l bg-[#52525B]" />
          <span aria-hidden="true" className="absolute -left-[2.5px] top-56 h-12 w-[3px] rounded-l bg-[#52525B]" />
          <span aria-hidden="true" className="absolute -right-[2.5px] top-44 h-16 w-[3px] rounded-r bg-[#52525B]" />
        </>
      ) : (
        <>
          {/* Landscape iPad Pro Top Power Button & Volume Rockers */}
          <span aria-hidden="true" className="absolute -left-[2.5px] top-12 h-8 w-[3px] rounded-l bg-[#63636E]" />
          <span aria-hidden="true" className="absolute left-14 -top-[2.5px] h-[3px] w-9 rounded-t bg-[#63636E]" />
          <span aria-hidden="true" className="absolute left-25 -top-[2.5px] h-[3px] w-9 rounded-t bg-[#63636E]" />
        </>
      )}

      <div className={shellClass}>
        <div className={bezelClass}>
          {/* Landscape Center Stage Ultra Wide Camera + Ambient Sensor Array on iPad Pro bezel */}
          {!isPhone && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[4px] z-50 flex -translate-x-1/2 items-center gap-1.5 sm:top-[5px]"
            >
              <span className="h-[3px] w-[3px] rounded-full bg-[#27272E]" />
              <span className="flex h-[6px] w-[6px] items-center justify-center rounded-full bg-[#18181D] ring-1 ring-white/15">
                <span className="h-[2.5px] w-[2.5px] rounded-full bg-[#38BDF8]/80" />
              </span>
              <span className="h-[3px] w-[3px] rounded-full bg-[#27272E]" />
            </div>
          )}

          <div
            data-testid={isPhone ? 'ios-screen' : isHeroPad ? 'hero-ipados-screen' : 'ipados-screen'}
            style={{
              background: MAC_WALLPAPERS[wallpaper].style,
              filter: `brightness(${focusOn ? Math.max(55, brightness - 14) : brightness}%)`,
            }}
            className={screenClass}
          >
            {/* Status Bar + Dynamic Island (iPhone) or iPadOS Chrome (supports click & pull-down!) */}
            <div
              data-testid={`${deviceKey}-status-bar`}
              onPointerDown={handleStatusPointerDown}
              onPointerMove={handleStatusPointerMove}
              onPointerUp={handleStatusPointerUp}
              onPointerCancel={handleStatusPointerUp}
              className={`relative z-40 flex shrink-0 select-none items-center justify-between text-[11px] font-semibold text-white touch-pan-x ${
                isPhone ? 'h-11 px-4' : 'h-8 px-4 pt-0.5 text-[10.5px]'
              }`}
            >
              {/* Left: Clock / Notification Center trigger */}
              <button
                type="button"
                data-no-sheen="true"
                data-testid={`${deviceKey}-notif-toggle`}
                aria-label="Open Notification Center"
                aria-expanded={notifOpen}
                onClick={() => {
                  if (locked) {
                    onToggleLock(false);
                    return;
                  }
                  setNotifOpen((v) => !v);
                  setControlOpen(false);
                  setSwitcherOpen(false);
                  setIslandExpanded(false);
                }}
                className="flex min-w-0 cursor-pointer items-center gap-1.5 rounded-full px-1.5 py-0.5 transition-colors hover:bg-white/12"
              >
                <span className="font-mono tabular-nums tracking-tight whitespace-nowrap">
                  {clockShort}
                </span>
                {!isPhone && (
                  <span className="hidden sm:inline truncate font-mono text-[9.5px] font-medium text-[#E4E4E7]/78">
                    {dateLine}
                  </span>
                )}
                {notifications.length > 0 && !locked && (
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#FB7185]" aria-hidden="true" />
                )}
              </button>

              {isPhone ? (
                <button
                  type="button"
                  data-no-sheen="true"
                  data-testid="iphone-dynamic-island"
                  aria-label="Dynamic Island quick actions"
                  aria-expanded={islandExpanded}
                  onClick={() => {
                    if (locked) onToggleLock(false);
                    else {
                      setIslandExpanded((v) => !v);
                      setControlOpen(false);
                      setNotifOpen(false);
                    }
                  }}
                  className={`relative flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-black text-white shadow-[0_0_0_1px_rgba(255,255,255,0.1)] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                    islandExpanded ? 'h-[32px] min-w-[144px] px-3' : 'h-[26px] min-w-[96px] px-3'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full transition-transform duration-200"
                    style={{
                      backgroundColor: accentHex,
                      transform: islandExpanded ? 'scale(1.3)' : 'scale(1)',
                    }}
                  />
                  <span className="max-w-[92px] truncate font-mono text-[9.5px] font-medium text-[#E4E4E7]">
                    {locked ? 'Locked' : activeMeta ? activeMeta.shortTitle : festival ? festival.name.split(' ')[0] : 'Studio'}
                  </span>
                </button>
              ) : (
                <span
                  data-testid={`${deviceKey}-status-label`}
                  className="font-mono text-[9.5px] font-medium text-[#E4E4E7]/78 whitespace-nowrap"
                >
                  {locked ? 'iPad Locked' : activeMeta ? activeMeta.shortTitle : "Omkar's iPad"}
                </span>
              )}

              <div className="flex items-center gap-1.5 shrink-0">
                {airplaneOn && <Plane className="h-3 w-3 text-[#FBBF24]" aria-label="Airplane mode active" />}
                {focusOn && <Moon className="h-3 w-3 text-[#C4B5FD]" aria-label="Focus mode active" />}
                {!airplaneOn && <Signal className="h-3 w-3 text-white" aria-hidden="true" />}
                <Wifi className={`h-3 w-3 ${wifiOn && !airplaneOn ? 'text-white' : 'text-white/35'}`} aria-hidden="true" />
                <span
                  data-testid={`${deviceKey}-battery`}
                  title={
                    battery.supported && battery.levelPct !== null
                      ? `Device battery: ${battery.levelPct}%${battery.charging ? ' (charging)' : ''}`
                      : 'Battery status unavailable on this browser'
                  }
                  className="inline-flex items-center gap-1"
                >
                  {battery.supported && battery.levelPct !== null && (
                    <span className="font-mono text-[9.5px] font-semibold tabular-nums text-white">
                      {battery.levelPct}%
                    </span>
                  )}
                  {battery.charging ? (
                    <BatteryCharging className="h-3.5 w-3.5 text-[#38BDF8]" aria-hidden="true" />
                  ) : (
                    <Battery className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                  )}
                </span>
                {!locked && (
                  <button
                    type="button"
                    data-no-sheen="true"
                    data-testid={`${deviceKey}-control-toggle`}
                    aria-label="Open Control Center"
                    aria-expanded={controlOpen}
                    onClick={() => {
                      setControlOpen((v) => !v);
                      setNotifOpen(false);
                      setSwitcherOpen(false);
                      setIslandExpanded(false);
                    }}
                    className="ml-0.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-white/12 hover:bg-white/24 transition-colors"
                  >
                    <SlidersHorizontal className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>

              {/* Expanding Dynamic Island Action Pill (iPhone) */}
              {isPhone && islandExpanded && !locked && (
                <div
                  data-testid="iphone-island-menu"
                  className="ios-sheet-enter absolute left-1/2 top-11 z-50 w-[264px] -translate-x-1/2 rounded-3xl border border-white/18 bg-[#0A0A10]/96 p-2.5 shadow-2xl backdrop-blur-2xl"
                >
                  <div className="flex items-center justify-between px-1.5 pb-2">
                    <span className="font-mono text-[9.5px] text-[#C4B5FD]">Live Activity</span>
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => setIslandExpanded(false)}
                      aria-label="Collapse Dynamic Island"
                      className="cursor-pointer text-[#A1A1AA] hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => {
                        setNotifOpen(true);
                        setIslandExpanded(false);
                      }}
                      className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl bg-white/[0.08] py-2 text-[9.5px] text-white hover:bg-white/16"
                    >
                      <Bell className="h-3.5 w-3.5 text-[#FB7185]" />
                      <span>Alerts</span>
                    </button>
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => {
                        setControlOpen(true);
                        setIslandExpanded(false);
                      }}
                      className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl bg-white/[0.08] py-2 text-[9.5px] text-white hover:bg-white/16"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#C4B5FD]" />
                      <span>Controls</span>
                    </button>
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => handleLaunchApp('finance')}
                      className="flex cursor-pointer flex-col items-center gap-1 rounded-2xl bg-white/[0.08] py-2 text-[9.5px] text-white hover:bg-white/16"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
                      <span>Finance</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Live pull-down gesture feedback pill */}
              {pullOffset > 4 && (
                <div
                  aria-hidden="true"
                  style={{ height: `${Math.min(28, pullOffset * 0.45)}px` }}
                  className="pointer-events-none absolute inset-x-4 top-full z-50 flex items-end justify-center rounded-b-2xl bg-white/10 pb-1 backdrop-blur-md"
                >
                  <span className="h-1 w-12 rounded-full bg-white/55" />
                </div>
              )}

              {/* iOS / iPadOS Control Center */}
              {controlOpen && (
                <div
                  data-testid={`${deviceKey}-control-center`}
                  onWheel={(e) => e.stopPropagation()}
                  className="ios-sheet-enter absolute right-3 top-9 z-50 w-60 max-h-[380px] overflow-y-auto overscroll-contain space-y-2.5 rounded-3xl border border-white/20 bg-[#12121B]/95 p-3.5 text-left shadow-2xl backdrop-blur-2xl"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-1.5">
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => setControlOpen(false)}
                      className="inline-flex cursor-pointer items-center gap-0.5 text-[10.5px] font-semibold text-[#38BDF8] hover:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                      <span>Back</span>
                    </button>
                    <span className="font-mono text-[9.5px] text-[#A1A1AA]">Controls</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => setAirplaneOn((v) => !v)}
                      className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[9.5px] font-medium transition-colors ${airplaneOn ? 'bg-[#FBBF24] text-[#09090B]' : 'bg-white/10 text-[#D4D4D8]'}`}
                    >
                      <Plane className="h-3 w-3" />
                      <span>Flight</span>
                    </button>
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={onToggleWifi}
                      className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[9.5px] font-medium transition-colors ${wifiOn && !airplaneOn ? 'bg-[#38BDF8] text-[#09090B]' : 'bg-white/10 text-[#D4D4D8]'}`}
                    >
                      <Wifi className="h-3 w-3" />
                      <span>Wi-Fi</span>
                    </button>
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => setFocusOn((v) => !v)}
                      className={`flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl py-2 text-[9.5px] font-medium transition-colors ${focusOn ? 'bg-[#A78BFA] text-[#09090B]' : 'bg-white/10 text-[#D4D4D8]'}`}
                    >
                      <Moon className="h-3 w-3" />
                      <span>Focus</span>
                    </button>
                  </div>

                  <label className="block text-[10px] text-[#D4D4D8]">
                    <div className="mb-1 flex justify-between">
                      <span>Brightness</span>
                      <span className="font-mono tabular-nums">{brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={55}
                      max={115}
                      value={brightness}
                      onChange={(e) => onChangeBrightness(Number(e.target.value))}
                      className="w-full cursor-pointer accent-[#A78BFA]"
                    />
                  </label>

                  {onChangeAccent && (
                    <div>
                      <p className="mb-1 font-mono text-[9.5px] text-[#A1A1AA]">Accent</p>
                      <div className="flex items-center gap-1.5">
                        {Object.values(MAC_ACCENTS).map((ac) => (
                          <button
                            key={ac.id}
                            type="button"
                            data-no-sheen="true"
                            aria-label={`Set accent ${ac.label}`}
                            onClick={() => onChangeAccent(ac.id)}
                            className={`h-5 w-5 cursor-pointer rounded-full border-2 transition-transform ${
                              accentId === ac.id ? 'scale-110 border-white' : 'border-transparent opacity-75 hover:opacity-100'
                            }`}
                            style={{ backgroundColor: ac.hex }}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="mb-1 font-mono text-[9.5px] text-[#A1A1AA]">Wallpaper</p>
                    <div className="grid grid-cols-2 gap-1">
                      {Object.values(MAC_WALLPAPERS).map((wp) => (
                        <button
                          key={wp.id}
                          type="button"
                          data-no-sheen="true"
                          onClick={() => onChangeWallpaper(wp.id)}
                          className={`cursor-pointer rounded-xl px-2 py-1 text-[10px] ${wallpaper === wp.id ? 'bg-white/25 text-white font-semibold' : 'bg-white/[0.06] text-[#A1A1AA] hover:text-white'}`}
                        >
                          {wp.label.split(' ')[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-1.5 border-t border-white/10 pt-2">
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => {
                        onToggleLock(true);
                        setControlOpen(false);
                      }}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-white/10 py-1.5 text-[10px] font-medium text-white hover:bg-white/16"
                    >
                      <Lock className="h-3 w-3" /> Lock
                    </button>
                    {onResetDevice && (
                      <button
                        type="button"
                        data-no-sheen="true"
                        onClick={() => {
                          clearSavedAppOrder(orderStorageKey);
                          setAppOrder([...DEFAULT_APP_ORDER]);
                          onResetDevice();
                          setControlOpen(false);
                          setLibraryOpen(false);
                          setSwitcherOpen(false);
                        }}
                        className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-xl bg-white/10 py-1.5 text-[10px] font-medium text-[#FDA4AF] hover:bg-white/16"
                      >
                        <RotateCcw className="h-3 w-3" /> Reset
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Lock Screen */}
            {locked ? (
              <div className="flex flex-1 flex-col items-center justify-between px-6 py-10 text-center">
                <div>
                  <p className="text-xs font-medium text-[#E4E4E7]/85">{dateLine}</p>
                  <p className="font-display mt-1 text-6xl font-bold tracking-tight text-white">
                    {bigClock}
                  </p>
                </div>

                <div className="w-full max-w-[300px] space-y-3">
                  <div className="rounded-3xl border border-white/15 bg-white/10 p-3 text-left backdrop-blur-xl">
                    <p className="font-mono text-[9.5px] uppercase tracking-[0.06em] text-[#C4B5FD]">
                      {EXECUTIVE_PROFILE.name}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-white">
                      {festival ? festival.greeting : 'Strategy & Finance Desk Ready'}
                    </p>
                  </div>
                  <button
                    type="button"
                    data-no-sheen="true"
                    onClick={() => onToggleLock(false)}
                    className="w-full cursor-pointer rounded-full bg-white py-2.5 text-xs font-semibold text-[#09090B] hover:bg-[#E4E4E7]"
                  >
                    Tap to Unlock
                  </button>
                </div>
              </div>
            ) : activeAppId && activeMeta ? (
              /* Active App View Inside Screen with Spring Launch & Multitasking Switcher */
              <div className="ios-app-open relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0E0E14]/94 backdrop-blur-2xl">
                <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/[0.08] bg-white/[0.04] px-3">
                  <button
                    type="button"
                    data-no-sheen="true"
                    onClick={() => {
                      onCloseApp();
                      setControlOpen(false);
                      setSwitcherOpen(false);
                    }}
                    className="inline-flex cursor-pointer items-center gap-0.5 text-[11px] font-semibold"
                    style={{ color: accentHex }}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    <span>Home</span>
                  </button>

                  <span className="truncate px-2 text-[11px] font-semibold text-white">
                    {activeMeta.title}
                  </span>

                  <div className="flex items-center gap-1">
                    {!isPhone && (
                      <button
                        type="button"
                        data-no-sheen="true"
                        aria-label="Quick app switcher"
                        onClick={() => {
                          setSwitcherOpen((v) => !v);
                          setControlOpen(false);
                        }}
                        className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#D4D4D8] hover:bg-white/12 hover:text-white"
                      >
                        <MoreHorizontal className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      data-no-sheen="true"
                      aria-label={`Close ${activeMeta.shortTitle}`}
                      onClick={() => {
                        onCloseApp();
                        setSwitcherOpen(false);
                      }}
                      className="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#A1A1AA] hover:bg-white/12 hover:text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* iPadOS Multitasking Quick App Switcher Popover */}
                {switcherOpen && !isPhone && (
                  <div className="absolute right-2.5 top-10 z-50 w-52 max-h-[260px] overflow-y-auto rounded-2xl border border-white/18 bg-[#12121B]/96 p-1.5 text-left shadow-2xl backdrop-blur-2xl">
                    <p className="px-2 py-1 font-mono text-[9.5px] text-[#A1A1AA]">Switch App</p>
                    {MAC_APPS.map((app) => {
                      const Icon = appsIcons[app.id];
                      const active = app.id === activeAppId;
                      return (
                        <button
                          key={app.id}
                          type="button"
                          data-no-sheen="true"
                          onClick={() => handleLaunchApp(app.id)}
                          className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-[11px] ${
                            active ? 'bg-white/16 text-white font-semibold' : 'text-[#D4D4D8] hover:bg-white/10'
                          }`}
                        >
                          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-gradient-to-br ${appIconColors[app.id]} text-white`}>
                            <Icon className="h-3 w-3" />
                          </span>
                          <span className="truncate">{app.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div
                  data-testid={`${deviceKey}-app-scroll`}
                  onWheel={(e) => e.stopPropagation()}
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y"
                  onClick={() => switcherOpen && setSwitcherOpen(false)}
                >
                  {renderAppBody(activeAppId)}
                </div>
              </div>
            ) : (
              /* Home Screen: Today Interactive Widgets + Drag-and-Drop 11-App Grid */
              <div
                data-testid={`${deviceKey}-home-scroll`}
                onWheel={(e) => e.stopPropagation()}
                onClick={() => {
                  setControlOpen(false);
                  setSwitcherOpen(false);
                }}
                className={`relative flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain touch-pan-y ${
                  isPhone ? 'px-4 pt-3 pb-3' : 'px-4 pt-2.5 pb-4 sm:px-5'
                }`}
              >
                <div className={isPhone ? 'space-y-4' : 'grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-start'}>
                  {/* Widgets Column (Today View) */}
                  <div className={isPhone ? 'grid grid-cols-2 gap-2.5' : 'sm:col-span-5 space-y-2.5'}>
                    {isPhone ? (
                      <>
                        <button
                          type="button"
                          data-no-sheen="true"
                          onClick={() => handleLaunchApp('finance')}
                          className="flex cursor-pointer flex-col justify-between rounded-[1.4rem] border border-white/15 bg-white/10 p-3.5 text-left backdrop-blur-xl transition-transform active:scale-95"
                        >
                          <span className="font-mono text-[9.5px] text-[#38BDF8]">FINANCE</span>
                          <span className="font-display mt-2 text-lg font-extrabold leading-tight text-white">
                            360° Checkup
                          </span>
                          <span className="mt-1 text-[10px] text-[#D4D4D8]/85">
                            Health Score &amp; Reports
                          </span>
                        </button>

                        <button
                          type="button"
                          data-no-sheen="true"
                          onClick={() => handleLaunchApp('resume')}
                          className="flex cursor-pointer flex-col justify-between rounded-[1.4rem] border border-white/15 bg-gradient-to-br from-[#A78BFA]/28 to-white/5 p-3.5 text-left backdrop-blur-xl transition-transform active:scale-95"
                        >
                          <span className="font-mono text-[9.5px] text-[#DDD6FE]">RESUME</span>
                          <span className="font-display mt-2 text-lg font-extrabold leading-tight text-white">
                            Omkar Dutta
                          </span>
                          <span className="mt-1 text-[10px] text-[#E4E4E7]/85">
                            Co-Founder &amp; CFO
                          </span>
                        </button>
                      </>
                    ) : (
                      <>
                        {/* Interactive Quick Margin Snapshot Widget inside iPad Today View */}
                        <div
                          data-testid={isHeroPad ? 'hero-ipad-margin-widget' : 'ipad-margin-widget'}
                          className="rounded-[1.25rem] border border-white/15 bg-[#0A0A12]/58 p-3 text-left backdrop-blur-xl"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[9px] font-medium text-[#C4B5FD]">
                              Live Margin Widget
                            </span>
                            <button
                              type="button"
                              data-no-sheen="true"
                              onClick={() => handleLaunchApp('finance')}
                              className="inline-flex cursor-pointer items-center gap-0.5 font-mono text-[9px] text-[#38BDF8] hover:text-white"
                            >
                              <span>Open</span>
                              <ArrowUpRight className="h-2.5 w-2.5" />
                            </button>
                          </div>

                          <div className="mt-1.5 flex gap-1">
                            {MARGIN_PRESETS.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                data-no-sheen="true"
                                onClick={() => setPresetId(item.id)}
                                className={`flex-1 cursor-pointer rounded-md py-0.5 text-[9.5px] font-medium transition-colors ${
                                  item.id === preset.id
                                    ? 'bg-white text-[#09090B] font-semibold'
                                    : 'bg-white/[0.08] text-[#D4D4D8] hover:text-white'
                                }`}
                              >
                                {item.label}
                              </button>
                            ))}
                          </div>

                          <div className="mt-2">
                            <div className="flex justify-between text-[9.5px]">
                              <span className="text-[#A1A1AA]">Rev / mo</span>
                              <span className="font-mono tabular-nums font-semibold text-white">
                                {formatINRCompact(revenue)}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={200000}
                              max={5000000}
                              step={50000}
                              value={revenue}
                              aria-label="iPad margin widget monthly revenue"
                              onChange={(e) => setRevenue(Number(e.target.value))}
                              className="mt-0.5 h-1.5 w-full cursor-pointer accent-[#A78BFA]"
                            />
                          </div>

                          <div className="mt-2 grid grid-cols-2 gap-1.5">
                            <div className="rounded-lg bg-white/[0.06] px-2 py-1">
                              <p className="font-mono text-[8.5px] text-[#A1A1AA]">Est. Net</p>
                              <p
                                data-testid={isHeroPad ? 'hero-console-net' : undefined}
                                className="font-mono text-xs font-bold tabular-nums text-[#C4B5FD]"
                              >
                                {formatINRCompact(marginPreview.netProfit)}
                              </p>
                            </div>
                            <div className="rounded-lg bg-white/[0.06] px-2 py-1">
                              <p className="font-mono text-[8.5px] text-[#A1A1AA]">BE ROAS</p>
                              <p className="font-mono text-xs font-bold tabular-nums text-[#38BDF8]">
                                {marginPreview.breakEvenRoas !== null ? `${marginPreview.breakEvenRoas}x` : '—'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Executive Profile Widget */}
                        <button
                          type="button"
                          data-no-sheen="true"
                          onClick={() => handleLaunchApp('resume')}
                          className="flex w-full cursor-pointer items-center justify-between rounded-[1.2rem] border border-white/15 bg-gradient-to-br from-[#A78BFA]/26 to-white/[0.05] px-3 py-2.5 text-left backdrop-blur-xl transition-transform active:scale-[0.98] hover:border-white/25"
                        >
                          <div className="min-w-0">
                            <span className="font-mono text-[8.5px] text-[#DDD6FE]">EXECUTIVE CV</span>
                            <p className="font-display text-sm font-bold leading-tight text-white truncate">
                              Omkar Dutta
                            </p>
                            <p className="text-[9.5px] text-[#E4E4E7]/80">Co-Founder &amp; CFO</p>
                          </div>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#DDD6FE]" />
                        </button>

                        {/* Compact Calendar / Festival Widget */}
                        <button
                          type="button"
                          data-no-sheen="true"
                          onClick={() => handleLaunchApp('calendar')}
                          className="flex w-full cursor-pointer items-start gap-2 rounded-[1.15rem] border border-white/12 bg-white/[0.06] px-3 py-2 text-left backdrop-blur-xl hover:bg-white/[0.1]"
                        >
                          <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#FBBF24]" />
                          <div className="min-w-0">
                            <p className="font-mono text-[8.5px] text-[#FBBF24]">
                              {festival ? festival.name : dateLine}
                            </p>
                            <p className="line-clamp-1 text-[10px] text-[#E4E4E7]/90">
                              {festival ? festival.greeting : 'Open Calendar & Schedule'}
                            </p>
                          </div>
                        </button>
                      </>
                    )}
                  </div>

                  {/* App Icon Grid (All 11 native apps) */}
                  <div className={isPhone ? 'space-y-3' : 'sm:col-span-7 space-y-2.5'}>
                    {searchOpen && (
                      <input
                        type="text"
                        autoFocus
                        value={searchQuery}
                        aria-label="Search apps"
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            setSearchOpen(false);
                            setSearchQuery('');
                          }
                          if (e.key === 'Enter' && filteredApps[0]) {
                            handleLaunchApp(filteredApps[0].id);
                            setSearchOpen(false);
                            setSearchQuery('');
                          }
                        }}
                        placeholder="Search apps (Finance, Resume, Audit)..."
                        className="w-full rounded-xl border border-white/20 bg-white/12 px-3 py-1.5 text-[11px] text-white placeholder:text-white/55 backdrop-blur-xl focus:outline-none"
                      />
                    )}
                    <div
                      data-testid={`${deviceKey}-app-grid`}
                      className={`grid gap-y-2.5 gap-x-1.5 ${isPhone ? 'grid-cols-4 gap-y-3.5 gap-x-2' : 'grid-cols-4'}`}
                    >
                      {filteredApps.map((app) => {
                        const Icon = appsIcons[app.id];
                        const isDragging = draggedAppId === app.id;
                        const isDropTarget = dragOverAppId === app.id && draggedAppId !== null && draggedAppId !== app.id;
                        return (
                          <button
                            key={app.id}
                            type="button"
                            draggable={!searchQuery.trim()}
                            data-no-sheen="true"
                            data-app-id={app.id}
                            data-testid={`${isHeroPad ? 'hero-ipad' : mode}-app-${app.id}`}
                            onDragStart={(e) => {
                              setDraggedAppId(app.id);
                              e.dataTransfer.effectAllowed = 'move';
                              e.dataTransfer.setData('text/plain', app.id);
                            }}
                            onDragOver={(e) => {
                              e.preventDefault();
                              e.dataTransfer.dropEffect = 'move';
                              if (dragOverAppId !== app.id) setDragOverAppId(app.id);
                            }}
                            onDragLeave={() => {
                              if (dragOverAppId === app.id) setDragOverAppId(null);
                            }}
                            onDrop={(e) => {
                              e.preventDefault();
                              const sourceId = (e.dataTransfer.getData('text/plain') || draggedAppId) as MacAppId | null;
                              if (sourceId && MAC_APPS.some((a) => a.id === sourceId)) {
                                commitReorder(sourceId, app.id);
                              }
                              setDraggedAppId(null);
                              setDragOverAppId(null);
                            }}
                            onDragEnd={() => {
                              setDraggedAppId(null);
                              setDragOverAppId(null);
                            }}
                            onTouchStart={(e) => {
                              const t = e.touches[0];
                              if (!t) return;
                              touchDragRef.current = {
                                id: app.id,
                                startX: t.clientX,
                                startY: t.clientY,
                                active: false,
                              };
                            }}
                            onTouchMove={(e) => {
                              const st = touchDragRef.current;
                              const t = e.touches[0];
                              if (!st || !t) return;
                              const dx = Math.abs(t.clientX - st.startX);
                              const dy = Math.abs(t.clientY - st.startY);
                              if (!st.active && dx > 12 && dx > dy * 1.2) {
                                st.active = true;
                                setDraggedAppId(st.id);
                              }
                              if (st.active) {
                                const el = document.elementFromPoint(t.clientX, t.clientY) as HTMLElement | null;
                                const targetBtn = el?.closest('[data-app-id]') as HTMLElement | null;
                                const targetId = targetBtn?.dataset.appId as MacAppId | undefined;
                                if (targetId && targetId !== dragOverAppId) {
                                  setDragOverAppId(targetId);
                                }
                              }
                            }}
                            onTouchEnd={() => {
                              const st = touchDragRef.current;
                              touchDragRef.current = null;
                              if (st?.active && dragOverAppId && dragOverAppId !== st.id) {
                                commitReorder(st.id, dragOverAppId);
                                suppressClickRef.current = true;
                                window.setTimeout(() => {
                                  suppressClickRef.current = false;
                                }, 80);
                              }
                              setDraggedAppId(null);
                              setDragOverAppId(null);
                            }}
                            onClick={() => {
                              if (suppressClickRef.current) return;
                              handleLaunchApp(app.id);
                            }}
                            className={`group flex cursor-grab flex-col items-center gap-1 rounded-2xl py-0.5 text-center transition-all active:cursor-grabbing ${
                              isDragging ? 'scale-95 opacity-55' : ''
                            } ${isDropTarget ? 'ring-2 ring-[#38BDF8] bg-[#38BDF8]/15 scale-105' : 'active:scale-90'}`}
                          >
                            <span
                              className={`relative flex items-center justify-center rounded-[0.95rem] bg-gradient-to-br ${appIconColors[app.id]} text-white shadow-lg transition-transform duration-150 group-hover:scale-105 ${
                                isPhone ? 'h-12 w-12 rounded-[1.05rem]' : isHeroPad ? 'h-11 w-11' : 'h-12 w-12'
                              }`}
                            >
                              <Icon className={isPhone ? 'h-5 w-5' : 'h-[19px] w-[19px]'} />
                              {app.id === 'finance' && (
                                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#FB7185] ring-2 ring-[#09090B]" />
                              )}
                            </span>
                            <span className="max-w-full truncate text-[9.5px] font-medium text-white drop-shadow">
                              {app.shortTitle}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {filteredApps.length === 0 && (
                      <p className="py-4 text-center text-[11px] text-white/70">No matching apps</p>
                    )}
                  </div>
                </div>

                {/* Search Pill */}
                <div className="mt-1.5 flex justify-center">
                  <button
                    type="button"
                    data-no-sheen="true"
                    onClick={() => {
                      setSearchOpen((v) => !v);
                      setSearchQuery('');
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/12 px-3 py-0.5 text-[9.5px] font-medium text-white/90 backdrop-blur-xl hover:bg-white/20"
                  >
                    <Search className="h-2.5 w-2.5" />
                    <span>Search</span>
                  </button>
                </div>
              </div>
            )}

            {/* Animated iOS / iPadOS Notification Center Pull-Down Shade */}
            {notifOpen && !locked && (
              <div
                data-testid={`${deviceKey}-notification-center`}
                onWheel={(e) => e.stopPropagation()}
                className="ios-sheet-enter absolute inset-0 z-50 flex min-h-0 flex-col bg-[#090910]/90 px-4 pt-3 pb-2.5 backdrop-blur-2xl"
              >
                <div className="mb-2 flex shrink-0 items-center justify-between">
                  <button
                    type="button"
                    data-no-sheen="true"
                    aria-label="Back from Notification Center"
                    onClick={() => setNotifOpen(false)}
                    className="inline-flex cursor-pointer items-center gap-0.5 text-[11px] font-semibold text-[#38BDF8] hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Back</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    {notifications.length > 0 ? (
                      <button
                        type="button"
                        data-no-sheen="true"
                        onClick={() => setNotifications([])}
                        className="cursor-pointer rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-medium text-white hover:bg-white/22"
                      >
                        Clear All
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-no-sheen="true"
                        onClick={() => setNotifications(DEFAULT_MOBILE_NOTIFS)}
                        className="cursor-pointer rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-medium text-[#38BDF8] hover:bg-white/22"
                      >
                        Restore
                      </button>
                    )}
                    <button
                      type="button"
                      data-no-sheen="true"
                      aria-label="Close Notification Center"
                      onClick={() => setNotifOpen(false)}
                      className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/22"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div
                  data-testid={`${deviceKey}-notif-scroll`}
                  onWheel={(e) => e.stopPropagation()}
                  className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pr-0.5 touch-pan-y"
                >
                  <div className="pb-3 text-left">
                    <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#C4B5FD]">
                      {dateLine}
                    </p>
                    <p className="font-display text-4xl font-bold leading-none tracking-tight text-white">
                      {bigClock}
                    </p>
                  </div>

                  {festival && (
                    <div className="mb-2.5 rounded-2xl border border-[#FBBF24]/30 bg-[#FBBF24]/12 p-3 text-left">
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold text-[#FDE68A]">
                        <Sparkles className="h-3 w-3" />
                        <span>{festival.name}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#E4E4E7]">{festival.greeting}</p>
                    </div>
                  )}

                  {notifications.length === 0 ? (
                    <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
                      <Bell className="h-6 w-6 text-[#71717A]" />
                      <p className="mt-2 text-xs text-[#A1A1AA]">No older notifications</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {notifications.map((item) => (
                        <div
                          key={item.id}
                          className="relative rounded-2xl border border-white/14 bg-white/[0.08] p-3 text-left backdrop-blur-xl transition-all hover:bg-white/[0.13]"
                        >
                          <button
                            type="button"
                            data-no-sheen="true"
                            aria-label={`Dismiss ${item.title}`}
                            onClick={() =>
                              setNotifications((prev) => prev.filter((n) => n.id !== item.id))
                            }
                            className="absolute right-2.5 top-2.5 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-[#A1A1AA] hover:bg-white/15 hover:text-white"
                          >
                            <X className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            data-no-sheen="true"
                            onClick={() => handleLaunchApp(item.appId)}
                            className="w-full cursor-pointer pr-6 text-left"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-[9px] uppercase tracking-[0.04em] text-[#C4B5FD]">
                                {item.appLabel}
                              </span>
                              <span className="font-mono text-[9px] text-[#A1A1AA]">{item.time}</span>
                            </div>
                            <p className="mt-0.5 text-xs font-semibold text-white">{item.title}</p>
                            <p className="mt-0.5 text-[10.5px] leading-snug text-[#D4D4D8]">{item.body}</p>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-2 flex flex-col items-center gap-1 pt-1">
                  <button
                    type="button"
                    data-no-sheen="true"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Swipe up to dismiss notifications"
                    className="flex cursor-pointer flex-col items-center gap-1 py-1 text-[9.5px] text-[#A1A1AA] hover:text-white"
                  >
                    <span>Tap to dismiss</span>
                    <span className="h-1 w-20 rounded-full bg-white/60" />
                  </button>
                </div>
              </div>
            )}

            {/* iPadOS App Library Overlay */}
            {libraryOpen && !isPhone && (
              <div className="ios-app-open absolute inset-0 z-50 flex min-h-0 flex-col justify-between bg-[#09090E]/90 p-5 backdrop-blur-2xl">
                <div className="flex shrink-0 items-center justify-between">
                  <button
                    type="button"
                    data-no-sheen="true"
                    onClick={() => setLibraryOpen(false)}
                    className="inline-flex cursor-pointer items-center gap-0.5 text-xs font-semibold text-[#38BDF8] hover:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Home</span>
                  </button>
                  <p className="font-display text-sm font-bold text-white">App Library</p>
                  <button
                    type="button"
                    data-no-sheen="true"
                    aria-label="Close App Library"
                    onClick={() => setLibraryOpen(false)}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/22"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="grid min-h-0 flex-1 grid-cols-4 gap-3.5 overflow-y-auto overscroll-contain py-3 touch-pan-y">
                  {MAC_APPS.map((app) => {
                    const Icon = appsIcons[app.id];
                    return (
                      <button
                        key={app.id}
                        type="button"
                        data-no-sheen="true"
                        onClick={() => handleLaunchApp(app.id)}
                        className="flex cursor-pointer flex-col items-center gap-1.5 text-center transition-transform hover:scale-105"
                      >
                        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${appIconColors[app.id]} text-white shadow-xl`}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="text-[10px] font-medium text-white">{app.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-center font-mono text-[9.5px] text-[#A1A1AA]">
                  All 11 tools run directly inside this iPad screen
                </p>
              </div>
            )}

            {/* Floating Frosted Glass iOS / iPadOS Dock */}
            {!locked && (!activeAppId || !isPhone) && (
              <div className="relative z-30 flex shrink-0 justify-center px-3 pt-1 pb-1.5">
                <div className={`inline-flex items-center rounded-[1.45rem] border border-white/18 bg-white/14 shadow-2xl backdrop-blur-2xl ${isPhone ? 'gap-3 px-3.5 py-2' : 'gap-2 px-3 py-1.5'}`}>
                  {dockIds.map((id) => {
                    const app = MAC_APPS.find((a) => a.id === id)!;
                    const Icon = appsIcons[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        data-no-sheen="true"
                        aria-label={`Open ${app.shortTitle}`}
                        title={app.title}
                        onClick={() => handleLaunchApp(id)}
                        className={`flex cursor-pointer items-center justify-center rounded-[0.85rem] bg-gradient-to-br ${appIconColors[id]} text-white shadow-md transition-transform hover:-translate-y-1 active:scale-90 ${isPhone ? 'h-11 w-11 rounded-[0.95rem]' : isHeroPad ? 'h-9 w-9' : 'h-10 w-10'} ${activeAppId === id ? 'ring-2 ring-white/80' : ''}`}
                      >
                        <Icon className={isPhone ? 'h-5 w-5' : 'h-4 w-4'} />
                      </button>
                    );
                  })}
                  {!isPhone && (
                    <>
                      <span aria-hidden="true" className="mx-0.5 h-6 w-px bg-white/20" />
                      {activeAppId && !dockIds.includes(activeAppId) && (() => {
                        const ActiveIcon = appsIcons[activeAppId];
                        return (
                          <button
                            type="button"
                            data-no-sheen="true"
                            aria-label={`Active app ${activeMeta?.shortTitle}`}
                            onClick={() => handleLaunchApp(activeAppId)}
                            className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[0.85rem] bg-gradient-to-br ${appIconColors[activeAppId]} text-white ring-2 ring-white/80 shadow-md`}
                          >
                            <ActiveIcon className="h-4 w-4" />
                          </button>
                        );
                      })()}
                      <button
                        type="button"
                        data-no-sheen="true"
                        aria-label="Open App Library"
                        title="App Library"
                        onClick={() => {
                          setLibraryOpen((v) => !v);
                          setControlOpen(false);
                          setSwitcherOpen(false);
                        }}
                        className={`flex cursor-pointer items-center justify-center rounded-[0.85rem] border border-white/20 bg-white/12 text-white shadow-md transition-transform hover:-translate-y-1 active:scale-90 ${isHeroPad ? 'h-9 w-9' : 'h-10 w-10'}`}
                      >
                        <LayoutGrid className="h-4 w-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Home Indicator Bar */}
            <div className="flex shrink-0 justify-center pb-1.5 pt-0.5">
              <button
                type="button"
                data-no-sheen="true"
                aria-label="Return to Home Screen"
                onClick={() => {
                  if (locked) onToggleLock(false);
                  else {
                    onCloseApp();
                    setLibraryOpen(false);
                    setSwitcherOpen(false);
                    setControlOpen(false);
                    setNotifOpen(false);
                    setIslandExpanded(false);
                  }
                }}
                className="h-1 w-24 cursor-pointer rounded-full bg-white/65 transition-colors hover:bg-white sm:w-28"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
