import { useState } from 'react';
import {
  BatteryCharging,
  ChevronLeft,
  Lock,
  Search,
  Signal,
  SlidersHorizontal,
  Sparkles,
  Wifi,
} from 'lucide-react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';
import { detectActiveFestival } from '../utils/festivals';
import {
  MAC_APPS,
  MAC_WALLPAPERS,
  MacAppId,
  MacWallpaperId,
} from '../utils/macOsState';

interface MobileDeviceProps {
  mode: 'ipad' | 'iphone';
  appsIcons: Record<MacAppId, typeof Sparkles>;
  appIconColors: Record<MacAppId, string>;
  wallpaper: MacWallpaperId;
  onChangeWallpaper: (id: MacWallpaperId) => void;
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
  renderAppBody: (id: MacAppId) => React.ReactNode;
}

const DOCK_IDS_IPHONE: MacAppId[] = ['audit', 'finance', 'resume', 'mail'];
const DOCK_IDS_IPAD: MacAppId[] = ['audit', 'finance', 'resume', 'calc', 'safari', 'mail'];

export function AppleMobileDeviceView({
  mode,
  appsIcons,
  appIconColors,
  wallpaper,
  onChangeWallpaper,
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
  renderAppBody,
}: MobileDeviceProps) {
  const [controlOpen, setControlOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isPhone = mode === 'iphone';
  const festival = detectActiveFestival(new Date());
  const activeMeta = activeAppId ? MAC_APPS.find((a) => a.id === activeAppId) ?? null : null;
  const dockIds = isPhone ? DOCK_IDS_IPHONE : DOCK_IDS_IPAD;

  const filteredApps = searchQuery.trim()
    ? MAC_APPS.filter(
        (a) =>
          a.shortTitle.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          a.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : MAC_APPS;

  const dateLine = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const frameClass = isPhone
    ? 'relative mx-auto w-full max-w-[356px]'
    : 'relative mx-auto w-full max-w-[780px]';

  const shellClass = isPhone
    ? 'relative rounded-[2.95rem] bg-gradient-to-b from-[#5A5A62] via-[#2D2D34] to-[#1A1A20] p-[6px] shadow-[0_38px_90px_rgba(0,0,0,0.82),0_0_0_1px_rgba(255,255,255,0.22)]'
    : 'relative rounded-[2.1rem] bg-gradient-to-b from-[#52525B] via-[#27272E] to-[#18181D] p-[5px] shadow-[0_38px_100px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.22)]';

  const bezelClass = isPhone
    ? 'relative rounded-[2.58rem] bg-[#060608] p-[8px]'
    : 'relative rounded-[1.82rem] bg-[#09090C] p-[11px]';

  const screenClass = isPhone
    ? 'relative flex h-[640px] w-full flex-col overflow-hidden rounded-[2.15rem] border border-white/[0.08] transition-[filter] duration-200'
    : 'relative flex h-[520px] w-full flex-col overflow-hidden rounded-[1.28rem] border border-white/[0.08] transition-[filter] duration-200';

  return (
    <div data-testid={isPhone ? 'iphone-device' : 'ipad-device'} className={frameClass}>
      {/* Side hardware buttons silhouette */}
      {isPhone && (
        <>
          <span aria-hidden="true" className="absolute -left-[2.5px] top-28 h-8 w-[3px] rounded-l bg-[#52525B]" />
          <span aria-hidden="true" className="absolute -left-[2.5px] top-40 h-12 w-[3px] rounded-l bg-[#52525B]" />
          <span aria-hidden="true" className="absolute -left-[2.5px] top-56 h-12 w-[3px] rounded-l bg-[#52525B]" />
          <span aria-hidden="true" className="absolute -right-[2.5px] top-44 h-16 w-[3px] rounded-r bg-[#52525B]" />
        </>
      )}

      <div className={shellClass}>
        <div className={bezelClass}>
          <div
            data-testid={isPhone ? 'ios-screen' : 'ipados-screen'}
            style={{
              background: MAC_WALLPAPERS[wallpaper].style,
              filter: `brightness(${brightness}%)`,
            }}
            className={screenClass}
          >
            {/* iOS / iPadOS Status Bar + Dynamic Island (iPhone) */}
            <div className="relative z-40 flex h-11 shrink-0 items-center justify-between px-5 text-[11px] font-semibold text-white">
              <span className="font-mono tabular-nums tracking-tight">
                {clockShort}
              </span>

              {isPhone ? (
                <button
                  type="button"
                  data-no-sheen="true"
                  aria-label="Dynamic Island status"
                  onClick={() => {
                    if (locked) onToggleLock(false);
                    else setControlOpen((v) => !v);
                  }}
                  className="flex h-[26px] min-w-[96px] cursor-pointer items-center justify-center gap-1.5 rounded-full bg-black px-3 shadow-[0_0_0_1px_rgba(255,255,255,0.08)]"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accentHex }}
                  />
                  <span className="max-w-[78px] truncate font-mono text-[9.5px] font-medium text-[#E4E4E7]">
                    {locked ? 'Locked' : activeMeta ? activeMeta.shortTitle : festival ? festival.name.split(' ')[0] : 'Studio'}
                  </span>
                </button>
              ) : (
                <span className="font-mono text-[10px] font-medium text-[#E4E4E7]/85">
                  {dateLine} · iPadOS
                </span>
              )}

              <div className="flex items-center gap-1.5">
                <Signal className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                <Wifi className={`h-3.5 w-3.5 ${wifiOn ? 'text-white' : 'text-white/35'}`} aria-hidden="true" />
                <BatteryCharging className="h-4 w-4 text-white" aria-hidden="true" />
                {!locked && (
                  <button
                    type="button"
                    data-no-sheen="true"
                    aria-label="Open Control Center"
                    onClick={() => setControlOpen((v) => !v)}
                    className="ml-0.5 inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                  >
                    <SlidersHorizontal className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* iOS / iPadOS Control Center Dropdown */}
              {controlOpen && (
                <div className="absolute right-3 top-11 z-50 w-56 space-y-3 rounded-3xl border border-white/20 bg-[#14141E]/94 p-3.5 text-left shadow-2xl backdrop-blur-2xl">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={onToggleWifi}
                      className={`flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl py-2 text-[11px] font-medium ${wifiOn ? 'bg-[#38BDF8] text-[#09090B]' : 'bg-white/10 text-[#D4D4D8]'}`}
                    >
                      <Wifi className="h-3.5 w-3.5" /> Wi-Fi
                    </button>
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => {
                        onToggleLock(true);
                        setControlOpen(false);
                      }}
                      className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-white/10 py-2 text-[11px] font-medium text-white"
                    >
                      <Lock className="h-3.5 w-3.5" /> Lock
                    </button>
                  </div>
                  <label className="block text-[10.5px] text-[#D4D4D8]">
                    <div className="mb-1 flex justify-between">
                      <span>Brightness</span>
                      <span className="font-mono">{brightness}%</span>
                    </div>
                    <input
                      type="range"
                      min={55}
                      max={115}
                      value={brightness}
                      onChange={(e) => onChangeBrightness(Number(e.target.value))}
                      className="w-full accent-[#A78BFA]"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.values(MAC_WALLPAPERS).map((wp) => (
                      <button
                        key={wp.id}
                        type="button"
                        data-no-sheen="true"
                        onClick={() => onChangeWallpaper(wp.id)}
                        className={`cursor-pointer rounded-xl px-2 py-1 text-[10px] ${wallpaper === wp.id ? 'bg-white/25 text-white' : 'bg-white/[0.06] text-[#A1A1AA]'}`}
                      >
                        {wp.label.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Lock Screen */}
            {locked ? (
              <div className="flex flex-1 flex-col items-center justify-between py-14 text-center px-6">
                <div>
                  <p className="text-xs font-medium text-[#E4E4E7]/85">{dateLine}</p>
                  <p className="font-display mt-1 text-6xl font-bold tracking-tight text-white">
                    {bigClock}
                  </p>
                </div>

                <div className="w-full space-y-3">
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
                    className="w-full cursor-pointer rounded-full bg-white py-2.5 text-xs font-semibold text-[#09090B]"
                  >
                    Tap to Unlock
                  </button>
                </div>
              </div>
            ) : activeAppId && activeMeta ? (
              /* Active App View Inside iPhone / iPad Screen */
              <div className="flex flex-1 flex-col overflow-hidden bg-[#0E0E14]/94 backdrop-blur-2xl">
                <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/[0.08] bg-white/[0.04] px-3">
                  <button
                    type="button"
                    data-no-sheen="true"
                    onClick={() => {
                      onCloseApp();
                      setControlOpen(false);
                    }}
                    className="inline-flex cursor-pointer items-center gap-0.5 text-xs font-semibold"
                    style={{ color: accentHex }}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Home</span>
                  </button>
                  <span className="truncate text-xs font-semibold text-white px-2">
                    {activeMeta.title}
                  </span>
                  <span className="w-12" aria-hidden="true" />
                </div>
                <div className="flex-1 overflow-y-auto">
                  {renderAppBody(activeAppId)}
                </div>
              </div>
            ) : (
              /* Home Screen (SpringBoard for iPhone / Split Widget Grid for iPad) */
              <div
                onClick={() => setControlOpen(false)}
                className={`flex flex-1 flex-col justify-between overflow-y-auto ${
                  isPhone ? 'px-4 pt-3 pb-2' : 'px-6 pt-4 pb-3'
                }`}
              >
                <div className={isPhone ? 'space-y-4' : 'grid grid-cols-12 gap-5 items-start'}>
                  {/* Widgets Area */}
                  <div className={isPhone ? 'grid grid-cols-2 gap-2.5' : 'col-span-5 space-y-3'}>
                    <button
                      type="button"
                      data-no-sheen="true"
                      onClick={() => onOpenApp('finance')}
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
                      onClick={() => onOpenApp('resume')}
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

                    {!isPhone && (
                      <div className="rounded-[1.4rem] border border-white/12 bg-white/[0.06] p-3.5 text-left backdrop-blur-xl">
                        <p className="flex items-center gap-1.5 font-mono text-[9.5px] text-[#FBBF24]">
                          <Sparkles className="h-3 w-3" /> {festival ? festival.name : dateLine}
                        </p>
                        <p className="mt-1 text-xs text-[#E4E4E7]">
                          {festival ? festival.greeting : 'Tap any app icon to open it directly inside this iPad screen.'}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* App Icon Grid */}
                  <div className={isPhone ? 'space-y-3' : 'col-span-7 space-y-3'}>
                    {searchOpen && (
                      <input
                        type="text"
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search apps..."
                        className="w-full rounded-2xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs text-white placeholder:text-white/55 backdrop-blur-xl focus:outline-none"
                      />
                    )}
                    <div className={`grid gap-y-3.5 gap-x-2 ${isPhone ? 'grid-cols-4' : 'grid-cols-4'}`}>
                      {filteredApps.map((app) => {
                        const Icon = appsIcons[app.id];
                        return (
                          <button
                            key={app.id}
                            type="button"
                            data-no-sheen="true"
                            data-testid={`${mode}-app-${app.id}`}
                            onClick={() => onOpenApp(app.id)}
                            className="flex cursor-pointer flex-col items-center gap-1.5 text-center transition-transform active:scale-90"
                          >
                            <span className={`relative flex items-center justify-center rounded-[1.05rem] bg-gradient-to-br ${appIconColors[app.id]} text-white shadow-lg ${isPhone ? 'h-12 w-12' : 'h-14 w-14'}`}>
                              <Icon className={isPhone ? 'h-5 w-5' : 'h-6 w-6'} />
                              {app.id === 'finance' && (
                                <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-[#FB7185] ring-2 ring-[#09090B]" />
                              )}
                            </span>
                            <span className="max-w-full truncate text-[10px] font-medium text-white drop-shadow">
                              {app.shortTitle}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Search Pill */}
                <div className="mt-2 flex justify-center">
                  <button
                    type="button"
                    data-no-sheen="true"
                    onClick={() => setSearchOpen((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/12 px-3 py-1 text-[10px] font-medium text-white/90 backdrop-blur-xl"
                  >
                    <Search className="h-3 w-3" />
                    <span>Search</span>
                  </button>
                </div>
              </div>
            )}

            {/* Floating Frosted Glass iOS / iPadOS Dock (visible on Home Screen or iPad) */}
            {!locked && (!activeAppId || !isPhone) && (
              <div className="relative z-30 flex shrink-0 justify-center px-3 pt-1 pb-2">
                <div className="inline-flex items-center gap-3 rounded-[1.6rem] border border-white/18 bg-white/14 px-3.5 py-2 shadow-2xl backdrop-blur-2xl">
                  {dockIds.map((id) => {
                    const app = MAC_APPS.find((a) => a.id === id)!;
                    const Icon = appsIcons[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        data-no-sheen="true"
                        aria-label={`Open ${app.shortTitle}`}
                        onClick={() => onOpenApp(id)}
                        className={`flex cursor-pointer items-center justify-center rounded-[0.95rem] bg-gradient-to-br ${appIconColors[id]} text-white shadow-md transition-transform active:scale-90 ${isPhone ? 'h-11 w-11' : 'h-11 w-11'} ${activeAppId === id ? 'ring-2 ring-white/80' : ''}`}
                      >
                        <Icon className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Home Indicator Bar */}
            <div className="flex shrink-0 justify-center pb-2 pt-0.5">
              <button
                type="button"
                data-no-sheen="true"
                aria-label="Return to Home Screen"
                onClick={() => {
                  if (locked) onToggleLock(false);
                  else onCloseApp();
                }}
                className="h-1.5 w-28 cursor-pointer rounded-full bg-white/65 transition-colors hover:bg-white"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
