import { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  Fingerprint,
  Flashlight,
  Globe,
  Moon,
  Palette,
  Sparkles,
  SunMedium,
} from 'lucide-react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';
import { MacAppId } from '../utils/macOsState';
import { MAC_APP_ICON_COLORS, MAC_APP_ICONS } from './macAppRegistry';

export interface LockNotifPreview {
  id: string;
  appId: MacAppId;
  title: string;
  body: string;
  time: string;
}

interface DeviceLockScreenProps {
  device: 'mac' | 'ipad' | 'iphone';
  testIdPrefix: string;
  bigClock: string;
  dateLine: string;
  accentHex: string;
  focusOn?: boolean;
  festivalName?: string | null;
  festivalGreeting?: string | null;
  notifications: LockNotifPreview[];
  onUnlock: (openAppId?: MacAppId) => void;
  onCycleWallpaper?: () => void;
}

type UnlockPhase = 'idle' | 'scanning' | 'open' | 'exiting';

function AnimatedPadlock({ isOpen }: { isOpen: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4.5 w-4.5 text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M8 11V7a4 4 0 0 1 8 0v4"
        className={`transition-transform duration-200 ${isOpen ? 'shackle-open' : ''}`}
      />
      <rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" fillOpacity="0.22" />
      <circle cx="12" cy="16" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function DeviceLockScreen({
  device,
  testIdPrefix,
  bigClock,
  dateLine,
  accentHex,
  focusOn = false,
  festivalName,
  festivalGreeting,
  notifications,
  onUnlock,
  onCycleWallpaper,
}: DeviceLockScreenProps) {
  const isMac = device === 'mac';
  const isPhone = device === 'iphone';

  const [phase, setPhase] = useState<UnlockPhase>('idle');
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [torchOn, setTorchOn] = useState(false);
  const [dimmed, setDimmed] = useState(false);

  const swipeRef = useRef<{ startY: number } | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const triggerUnlock = (openAppId?: MacAppId) => {
    if (phase !== 'idle') return;
    setDimmed(false);
    setDragY(0);
    setPhase('scanning');

    const t1 = window.setTimeout(() => setPhase('open'), 360);
    const t2 = window.setTimeout(() => setPhase('exiting'), 560);
    const t3 = window.setTimeout(() => onUnlock(openAppId), 980);
    timersRef.current.push(t1, t2, t3);
  };

  useEffect(() => {
    if (phase !== 'idle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (isMac && e.key === 'Enter' && (document.activeElement?.closest(`[data-testid="${testIdPrefix}-lock-screen"]`))) {
        e.preventDefault();
        triggerUnlock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleSwipeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'idle' || isMac) return;
    if ((e.target as HTMLElement).closest('button')) return;
    swipeRef.current = { startY: e.clientY };
    setIsDragging(true);
    const startY = e.clientY;

    const onMove = (ev: PointerEvent) => {
      const dy = startY - ev.clientY;
      if (dy > 0) {
        setDragY(Math.min(180, dy));
      } else {
        setDragY(0);
      }
    };
    const onUp = (ev: PointerEvent) => {
      const dy = startY - ev.clientY;
      swipeRef.current = null;
      setIsDragging(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      if (dy > 52) {
        triggerUnlock();
      } else {
        setDragY(0);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const previewList = isPhone ? notifications.slice(0, 2) : notifications.slice(0, isMac ? 2 : 2);
  const swipeOpacity = isDragging ? Math.max(0.28, 1 - dragY / 260) : 1;

  return (
    <div
      data-testid={`${testIdPrefix}-lock-screen`}
      data-unlock-phase={phase}
      onPointerDown={handleSwipeStart}
      onClick={() => {
        if (dimmed) setDimmed(false);
      }}
      style={
        isDragging && dragY > 0
          ? {
              transform: `translate3d(0, -${dragY}px, 0)`,
              opacity: swipeOpacity,
              transition: 'none',
            }
          : undefined
      }
      className={`absolute inset-0 z-[48] flex min-h-0 flex-col justify-between overflow-hidden select-none backdrop-blur-md ${
        phase === 'exiting' ? 'lock-screen-exit' : isDragging ? '' : 'lock-screen-enter'
      } ${
        isPhone ? 'px-4 pt-5 pb-3' : isMac ? 'px-6 pt-12 pb-5' : 'px-5 pt-6 pb-3.5'
      } ${isMac ? 'bg-[#090910]/46' : 'bg-[#090910]/38'}`}
    >
      {/* Ambient Animated Depth Gradient */}
      <div
        aria-hidden="true"
        className="lock-ambient-orb pointer-events-none absolute -top-1/4 -left-1/4 h-[120%] w-[120%] rounded-full"
        style={{
          background: torchOn
            ? 'radial-gradient(circle at 50% 45%, rgba(254,243,199,0.34), rgba(56,189,248,0.16) 45%, transparent 72%)'
            : `radial-gradient(circle at 30% 25%, ${accentHex}40, transparent 52%), radial-gradient(circle at 75% 70%, rgba(56,189,248,0.28), transparent 54%)`,
        }}
      />

      {/* Screen Sleep Dim Overlay (Mac Sleep icon) */}
      {dimmed && (
        <div
          aria-hidden="true"
          className="absolute inset-0 z-30 flex items-center justify-center bg-black/82 backdrop-blur-sm transition-opacity"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A1A1AA]">
            Tap anywhere to wake
          </p>
        </div>
      )}

      {/* Top Section: Padlock, Desi Muchads Emblem, Clock & Date */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <div className="mb-1.5 flex items-center gap-2 rounded-full border border-white/16 bg-black/38 px-3 py-1 backdrop-blur-xl">
          <AnimatedPadlock isOpen={phase === 'open' || phase === 'exiting'} />
          <span className="h-3.5 w-px bg-white/22" aria-hidden="true" />
          <img
            src="/assets/aistudio/logo_no_bg_46299b13.png"
            alt=""
            aria-hidden="true"
            className="h-4 w-7 scale-110 object-contain brightness-125"
          />
          {focusOn && <Moon className="h-3 w-3 text-[#C4B5FD]" aria-label="Focus mode active" />}
        </div>

        <p className="font-mono text-[10.5px] sm:text-xs font-medium tracking-[0.04em] text-[#E4E4E7]/90">
          {dateLine}
          {festivalName ? ` · ${festivalName}` : ''}
        </p>
        <p
          className={`font-display mt-0.5 font-extrabold tracking-tight leading-none text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.45)] tabular-nums ${
            isMac ? 'text-6xl sm:text-7xl' : isPhone ? 'text-[3.5rem]' : 'text-5xl sm:text-6xl'
          }`}
        >
          {bigClock}
        </p>
      </div>

      {/* Center Section: Biometric Scanner (Face ID for iOS/iPadOS, Touch ID Avatar for Mac) */}
      <div className="relative z-10 flex flex-col items-center justify-center my-auto py-2">
        {isMac ? (
          <div className="flex flex-col items-center gap-2.5">
            <button
              type="button"
              data-no-sheen="true"
              data-testid={`${testIdPrefix}-unlock-avatar`}
              aria-label="Unlock Omkar Dutta Studio Mac"
              onClick={() => triggerUnlock()}
              className="group relative flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-[#4C1D95]/90 via-[#2E1065]/90 to-[#0E0E16]/95 shadow-[0_14px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl transition-transform hover:scale-105 active:scale-95"
            >
              {phase === 'scanning' && (
                <>
                  <span
                    aria-hidden="true"
                    className="touchid-pulse-ring absolute inset-0 rounded-full border-2 border-[#38BDF8]"
                  />
                  <span
                    aria-hidden="true"
                    className="touchid-pulse-ring absolute inset-0 rounded-full border border-[#C4B5FD]"
                    style={{ animationDelay: '0.2s' }}
                  />
                </>
              )}
              {phase === 'scanning' ? (
                <Fingerprint className="h-7 w-7 text-[#38BDF8] animate-pulse" />
              ) : (
                <span className="font-display text-lg font-extrabold tracking-tight text-white">
                  OD
                </span>
              )}
            </button>
            <div className="text-center">
              <p className="text-sm font-semibold text-white">{EXECUTIVE_PROFILE.name}</p>
              <p className="font-mono text-[9.5px] text-[#C4B5FD]/90">
                {phase === 'scanning'
                  ? 'Verifying Touch ID…'
                  : phase === 'open' || phase === 'exiting'
                    ? 'Unlocked'
                    : 'Co-Founder & CFO · Desi Muchads'}
              </p>
            </div>

            <button
              type="button"
              data-no-sheen="true"
              data-testid={`${testIdPrefix}-unlock-btn`}
              onClick={() => triggerUnlock()}
              className={`mt-1 inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2 text-xs font-semibold backdrop-blur-xl transition-all ${
                phase === 'scanning' || phase === 'open'
                  ? 'border-[#38BDF8]/65 bg-[#38BDF8]/20 text-white'
                  : 'border-white/28 bg-white/16 text-white hover:border-white/50 hover:bg-white/26'
              }`}
            >
              <Fingerprint className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>
                {phase === 'scanning'
                  ? 'Unlocking…'
                  : phase === 'open' || phase === 'exiting'
                    ? 'Welcome Back'
                    : 'Touch ID or Click to Unlock'}
              </span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {/* Face ID Frame Scanner */}
            <div
              className={`relative flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300 ${
                phase === 'scanning' || phase === 'open'
                  ? 'opacity-100 scale-100'
                  : 'opacity-85 scale-95'
              }`}
            >
              {/* 4 Corner Brackets */}
              <span className="absolute left-0 top-0 h-3.5 w-3.5 rounded-tl-md border-l-2 border-t-2 border-[#C4B5FD]" />
              <span className="absolute right-0 top-0 h-3.5 w-3.5 rounded-tr-md border-r-2 border-t-2 border-[#C4B5FD]" />
              <span className="absolute bottom-0 left-0 h-3.5 w-3.5 rounded-bl-md border-b-2 border-l-2 border-[#38BDF8]" />
              <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-br-md border-b-2 border-r-2 border-[#38BDF8]" />
              <div className="relative h-12 w-12 overflow-hidden rounded-xl border border-white/12 bg-black/35 backdrop-blur-md flex items-center justify-center">
                {phase === 'scanning' && (
                  <span
                    aria-hidden="true"
                    className="faceid-sweep-line absolute inset-x-0 h-5 bg-gradient-to-b from-transparent via-[#38BDF8]/65 to-transparent"
                  />
                )}
                <AnimatedPadlock isOpen={phase === 'open' || phase === 'exiting'} />
              </div>
            </div>
            <p className="font-mono text-[9.5px] font-medium text-[#E4E4E7]/90">
              {phase === 'scanning'
                ? 'Face ID Scanning…'
                : phase === 'open' || phase === 'exiting'
                  ? 'Unlocked'
                  : 'Swipe up or tap Unlock'}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Section: Notifications Stack + Quick Actions + Swipe Home Indicator */}
      <div className="relative z-10 flex w-full flex-col gap-2">
        {previewList.length > 0 && (
          <div className={`mx-auto flex w-full flex-col gap-1.5 ${isMac ? 'max-w-[380px]' : 'max-w-[340px]'}`}>
            {festivalGreeting && !isPhone && (
              <div className="flex items-center gap-2 rounded-2xl border border-[#FBBF24]/28 bg-[#0E0E16]/72 px-3 py-1.5 text-left backdrop-blur-xl">
                <Sparkles className="h-3 w-3 shrink-0 text-[#FDE68A]" />
                <p className="truncate text-[10px] text-[#FDE68A]">{festivalGreeting}</p>
              </div>
            )}
            {previewList.map((n) => {
              const Icon = MAC_APP_ICONS[n.appId];
              return (
                <button
                  key={n.id}
                  type="button"
                  data-no-sheen="true"
                  onClick={() => triggerUnlock(n.appId)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border border-white/15 bg-[#0F1018]/72 px-3 py-2 text-left backdrop-blur-xl transition-colors hover:border-white/28 hover:bg-[#151624]/85"
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${MAC_APP_ICON_COLORS[n.appId]} text-white`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[10.5px] font-semibold text-white">
                        {n.title}
                      </span>
                      <span className="shrink-0 font-mono text-[8.5px] text-[#A1A1AA]">
                        {n.time}
                      </span>
                    </div>
                    <p className="truncate text-[9.5px] text-[#D4D4D8]/85">{n.body}</p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Quick Corner Controls */}
        {isMac ? (
          <div className="mx-auto mt-1 flex items-center gap-2">
            {onCycleWallpaper && (
              <button
                type="button"
                data-no-sheen="true"
                onClick={onCycleWallpaper}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[10px] font-medium text-[#E4E4E7] backdrop-blur-xl transition-colors hover:bg-white/16 hover:text-white"
              >
                <Palette className="h-3 w-3 text-[#C4B5FD]" />
                <span>Wallpaper</span>
              </button>
            )}
            <button
              type="button"
              data-no-sheen="true"
              onClick={() => setDimmed(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-3 py-1.5 text-[10px] font-medium text-[#E4E4E7] backdrop-blur-xl transition-colors hover:bg-white/16 hover:text-white"
            >
              <SunMedium className="h-3 w-3 text-[#38BDF8]" />
              <span>Sleep</span>
            </button>
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-[340px] items-center justify-between px-1 pt-1">
            <button
              type="button"
              data-no-sheen="true"
              aria-label={torchOn ? 'Turn off screen glow' : 'Turn on screen glow'}
              aria-pressed={torchOn}
              onClick={() => setTorchOn((v) => !v)}
              className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-xl transition-all ${
                torchOn
                  ? 'border-[#FDE68A]/70 bg-[#FDE68A] text-[#09090B] shadow-[0_0_24px_rgba(253,230,138,0.65)]'
                  : 'border-white/20 bg-black/42 text-white hover:bg-white/18'
              }`}
            >
              <Flashlight className="h-4 w-4" />
            </button>

            <button
              type="button"
              data-no-sheen="true"
              data-testid={`${testIdPrefix}-unlock-btn`}
              onClick={() => triggerUnlock()}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/28 bg-white/18 px-4 py-1.5 text-[11px] font-semibold text-white backdrop-blur-xl transition-all hover:bg-white/28 active:scale-95"
            >
              <ChevronUp className="h-3.5 w-3.5" />
              <span>
                {phase === 'scanning' ? 'Unlocking…' : phase === 'open' || phase === 'exiting' ? 'Unlocked' : 'Unlock'}
              </span>
            </button>

            <button
              type="button"
              data-no-sheen="true"
              aria-label="Unlock and open Safari"
              onClick={() => triggerUnlock('safari')}
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-black/42 text-white backdrop-blur-xl transition-all hover:bg-white/18"
            >
              <Globe className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
