import { useMemo, useState } from 'react';
import { Gift, Sparkles, X } from 'lucide-react';
import { detectActiveFestival, FestivalInfo } from '../utils/festivals';

interface FestivalExperienceProps {
  reducedMotion: boolean;
}

function ChristmasSceneSVG({ animate }: { animate: boolean }) {
  return (
    <svg
      viewBox="0 0 1200 130"
      preserveAspectRatio="xMidYMax slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="xmasWarmGlow" cx="50%" cy="88%" r="36%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.22" />
          <stop offset="55%" stopColor="#FB7185" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="xmasSpotGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.18" />
          <stop offset="58%" stopColor="#FB7185" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="xmasGround" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E4E4E7" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0.95" />
        </linearGradient>
      </defs>

      {/* Subtle horizon glow */}
      <rect width="1200" height="130" fill="url(#xmasWarmGlow)" />

      {/* Gentle snowy ground curve */}
      <path d="M 0 112 Q 300 100 600 110 T 1200 108 L 1200 130 L 0 130 Z" fill="url(#xmasGround)" />

      {/* Left decorated pine tree */}
      <g transform="translate(220, 108)">
        <rect x="-5" y="-12" width="10" height="14" rx="2" fill="#52525B" />
        <polygon points="0,-78 -28,-38 28,-38" fill="#1E293B" stroke="#94A3B8" strokeOpacity="0.24" strokeWidth="1" />
        <polygon points="0,-60 -36,-12 36,-12" fill="#1E293B" stroke="#94A3B8" strokeOpacity="0.2" strokeWidth="1" />
        {/* Star on top */}
        <circle cx="0" cy="-82" r="4.5" fill="#FBBF24" className={animate ? 'fest-twinkle' : ''} />
        {/* Baubles */}
        <circle cx="-10" cy="-48" r="2.8" fill="#FB7185" className={animate ? 'fest-twinkle-delay' : ''} />
        <circle cx="11" cy="-42" r="2.5" fill="#38BDF8" className={animate ? 'fest-twinkle' : ''} />
        <circle cx="-18" cy="-24" r="3" fill="#FBBF24" className={animate ? 'fest-twinkle' : ''} />
        <circle cx="6" cy="-20" r="2.6" fill="#C4B5FD" className={animate ? 'fest-twinkle-delay' : ''} />
        <circle cx="20" cy="-23" r="2.5" fill="#FB7185" className={animate ? 'fest-twinkle' : ''} />
      </g>

      {/* Center hero vignette: Santa giving a wrapped gift to a happy child */}
      <g transform="translate(600, 110)">
        {/* Feathered spotlight behind Santa & child */}
        <circle cx="0" cy="-34" r="98" fill="url(#xmasSpotGlow)" />

        {/* Santa Claus (left of pair — outer g locks position cleanly) */}
        <g transform="translate(-44, 0)">
          <g className={animate ? 'fest-santa-give' : ''}>
            {/* Boots */}
            <rect x="-12" y="-7" width="10" height="7" rx="3" fill="#27272A" />
            <rect x="2" y="-7" width="10" height="7" rx="3" fill="#27272A" />
            {/* Red coat body */}
            <path d="M -18 -7 Q -20 -44 0 -46 Q 20 -44 18 -7 Z" fill="#E11D48" />
            {/* White fur trim */}
            <rect x="-19" y="-11" width="38" height="5" rx="2.5" fill="#F4F4F5" />
            {/* Belt & golden buckle */}
            <rect x="-17" y="-27" width="34" height="5" fill="#18181B" />
            <rect x="-5" y="-28.5" width="10" height="8" rx="1.5" fill="#FBBF24" />
            {/* Arm extending gift forward */}
            <path d="M 10 -38 Q 26 -35 38 -29" fill="none" stroke="#E11D48" strokeWidth="9" strokeLinecap="round" />
            <circle cx="38" cy="-29" r="4.5" fill="#F4F4F5" />
            {/* Head & beard */}
            <circle cx="0" cy="-56" r="11" fill="#FDE6D2" />
            <path d="M -11 -54 Q -12 -39 0 -36 Q 12 -39 11 -54 Q 6 -48 0 -48 Q -6 -48 -11 -54 Z" fill="#FFFFFF" />
            {/* Santa hat */}
            <path d="M -12 -61 Q -4 -82 14 -74 L 11 -61 Z" fill="#E11D48" />
            <rect x="-13" y="-64" width="26" height="5" rx="2.5" fill="#FFFFFF" />
            <circle cx="15" cy="-73" r="4" fill="#FFFFFF" />
            {/* Warm gift box being handed across */}
            <g transform="translate(36, -37)">
              <rect x="-9" y="-8" width="18" height="16" rx="2.5" fill="#A78BFA" />
              <rect x="-1.8" y="-8" width="3.6" height="16" fill="#FBBF24" />
              <rect x="-9" y="-1.5" width="18" height="3" fill="#FBBF24" />
              <circle cx="-3" cy="-9.5" r="2.5" fill="none" stroke="#FBBF24" strokeWidth="1.6" />
              <circle cx="3" cy="-9.5" r="2.5" fill="none" stroke="#FBBF24" strokeWidth="1.6" />
            </g>
          </g>
        </g>

        {/* Happy child receiving the gift (right of pair — outer g locks position cleanly) */}
        <g transform="translate(38, 0)">
          <g className={animate ? 'fest-child-bob' : ''}>
            {/* Shoes */}
            <rect x="-8" y="-5" width="7" height="5" rx="2" fill="#3F3F46" />
            <rect x="2" y="-5" width="7" height="5" rx="2" fill="#3F3F46" />
            {/* Cozy sweater */}
            <path d="M -11 -5 Q -12 -28 0 -30 Q 12 -28 11 -5 Z" fill="#38BDF8" />
            {/* Scarf */}
            <rect x="-9" y="-31" width="18" height="4.5" rx="2" fill="#FB7185" />
            {/* Reaching arms */}
            <path d="M -9 -24 L -25 -29" stroke="#38BDF8" strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="-26" cy="-29" r="3" fill="#FDE6D2" />
            {/* Head */}
            <circle cx="0" cy="-40" r="9" fill="#FDE6D2" />
            {/* Knit beanie */}
            <path d="M -9.5 -42 Q 0 -54 9.5 -42 Z" fill="#C084FC" />
            <circle cx="0" cy="-50" r="3" fill="#FFFFFF" />
            {/* Cheerful eyes & smile */}
            <circle cx="-3" cy="-39.5" r="1" fill="#18181B" />
            <circle cx="2" cy="-39.5" r="1" fill="#18181B" />
            <path d="M -3.5 -35.5 Q -0.5 -33 2.5 -35.5" fill="none" stroke="#18181B" strokeWidth="1.2" strokeLinecap="round" />
          </g>
        </g>

        {/* Extra wrapped gifts beside tree */}
        <g transform="translate(-88, -10)">
          <rect x="0" y="-12" width="16" height="12" rx="2" fill="#FB7185" />
          <rect x="6.5" y="-12" width="3" height="12" fill="#FBBF24" />
        </g>
        <g transform="translate(72, -8)">
          <rect x="0" y="-10" width="14" height="10" rx="2" fill="#38BDF8" />
          <rect x="5.5" y="-10" width="2.5" height="10" fill="#FFFFFF" />
        </g>
      </g>

      {/* Right small pine tree */}
      <g transform="translate(970, 108)">
        <rect x="-4" y="-10" width="8" height="12" rx="2" fill="#52525B" />
        <polygon points="0,-64 -22,-28 22,-28" fill="#1E293B" stroke="#94A3B8" strokeOpacity="0.22" strokeWidth="1" />
        <polygon points="0,-46 -28,-10 28,-10" fill="#1E293B" stroke="#94A3B8" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="0" cy="-68" r="3.6" fill="#FBBF24" className={animate ? 'fest-twinkle-delay' : ''} />
        <circle cx="-8" cy="-36" r="2.2" fill="#C4B5FD" className={animate ? 'fest-twinkle' : ''} />
        <circle cx="9" cy="-22" r="2.4" fill="#38BDF8" className={animate ? 'fest-twinkle-delay' : ''} />
      </g>

      {/* Soft drifting snowflakes */}
      {[
        [105, 18, 2.2, 0],
        [310, 32, 1.8, 1],
        [430, 14, 2.4, 2],
        [530, 26, 1.6, 0.5],
        [680, 16, 2.1, 1.4],
        [790, 34, 1.8, 2.2],
        [895, 20, 2.3, 0.8],
        [1080, 28, 2.0, 1.8],
      ].map(([cx, cy, r, delay], i) => (
        <circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="#FFFFFF"
          fillOpacity="0.65"
          className={animate ? 'fest-snow-drift' : ''}
          style={animate ? { animationDelay: `${delay}s` } : undefined}
        />
      ))}
    </svg>
  );
}

function HoliSceneSVG({ animate }: { animate: boolean }) {
  return (
    <svg
      viewBox="0 0 1200 130"
      preserveAspectRatio="xMidYMax slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="holiCloud1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F472B6" stopOpacity="0.46" />
          <stop offset="100%" stopColor="#F472B6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="holiCloud2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="holiCloud3" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#FBBF24" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="holiCloud4" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.44" />
          <stop offset="100%" stopColor="#A78BFA" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Joyful child aiming a pichkari spraying pastel gulal arcs into the sky */}
      <g transform="translate(470, 114)">
        <circle cx="-1" cy="-42" r="9" fill="#FDE6D2" />
        <path d="M -11 -32 Q 0 -36 11 -32 L 13 -6 L -13 -6 Z" fill="#F4F4F5" />
        <rect x="-8" y="-6" width="6" height="8" rx="2" fill="#3F3F46" />
        <rect x="2" y="-6" width="6" height="8" rx="2" fill="#3F3F46" />
        {/* Arm & golden pichkari */}
        <path d="M 6 -27 L 36 -38" stroke="#FDE6D2" strokeWidth="4.5" strokeLinecap="round" />
        <rect
          x="28"
          y="-46"
          width="32"
          height="6"
          rx="3"
          fill="#FBBF24"
          transform="rotate(-24 28 -46)"
        />
      </g>

      {/* Graceful arcs of colors spraying upward from pichkari */}
      <g className={animate ? 'fest-color-spray' : ''}>
        <path d="M 526 56 Q 600 12 695 30" fill="none" stroke="#F472B6" strokeWidth="3.5" strokeOpacity="0.55" strokeLinecap="round" strokeDasharray="8 6" />
        <path d="M 526 56 Q 620 4 740 44" fill="none" stroke="#38BDF8" strokeWidth="3" strokeOpacity="0.52" strokeLinecap="round" strokeDasharray="10 7" />
        <path d="M 526 56 Q 588 20 658 14" fill="none" stroke="#FBBF24" strokeWidth="2.8" strokeOpacity="0.5" strokeLinecap="round" strokeDasharray="6 6" />
        <path d="M 526 56 Q 638 24 778 24" fill="none" stroke="#A78BFA" strokeWidth="2.8" strokeOpacity="0.48" strokeLinecap="round" strokeDasharray="8 8" />
      </g>

      {/* Blooming translucent gulal powder clouds across bottom */}
      <circle cx="660" cy="36" r="46" fill="url(#holiCloud1)" className={animate ? 'fest-color-bloom' : ''} />
      <circle cx="728" cy="48" r="52" fill="url(#holiCloud2)" className={animate ? 'fest-color-bloom-delay' : ''} />
      <circle cx="612" cy="24" r="36" fill="url(#holiCloud3)" className={animate ? 'fest-color-bloom' : ''} />
      <circle cx="790" cy="36" r="48" fill="url(#holiCloud4)" className={animate ? 'fest-color-bloom-delay' : ''} />
      <circle cx="290" cy="96" r="64" fill="url(#holiCloud4)" />
      <circle cx="960" cy="94" r="70" fill="url(#holiCloud1)" />
    </svg>
  );
}

function DiwaliOrLampSceneSVG({ animate, accent, secondary }: { animate: boolean; accent: string; secondary: string }) {
  return (
    <svg
      viewBox="0 0 1200 130"
      preserveAspectRatio="xMidYMax slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="lampGlow" cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.45" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      {[210, 390, 600, 810, 990].map((x, idx) => (
        <g key={x} transform={`translate(${x}, 108)`}>
          <circle cx="0" cy="-16" r="42" fill="url(#lampGlow)" />
          <path d="M -20 -6 Q 0 10 20 -6 L 14 2 Q 0 8 -14 2 Z" fill={secondary} fillOpacity="0.88" />
          <path
            d="M 0 -28 Q 7 -15 0 -8 Q -7 -15 0 -28 Z"
            fill={accent}
            className={animate ? (idx % 2 === 0 ? 'fest-twinkle' : 'fest-twinkle-delay') : ''}
          />
          <circle cx="0" cy="-14" r="2.2" fill="#FFFFFF" />
        </g>
      ))}
    </svg>
  );
}

function EidSceneSVG({ animate, accent, secondary }: { animate: boolean; accent: string; secondary: string }) {
  return (
    <svg
      viewBox="0 0 1200 130"
      preserveAspectRatio="xMidYMax slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      {/* Glowing crescent moon */}
      <g transform="translate(600, 48)">
        <circle cx="0" cy="0" r="24" fill={accent} fillOpacity="0.9" />
        <circle cx="9" cy="-5" r="21" fill="#09090B" />
      </g>
      {/* Hanging lanterns */}
      {[290, 440, 760, 910].map((x, idx) => (
        <g key={x} transform={`translate(${x}, 0)`}>
          <g className={animate ? (idx % 2 === 0 ? 'fest-child-bob' : 'fest-twinkle-delay') : ''}>
            <line x1="0" y1="0" x2="0" y2={38 + (idx % 2) * 14} stroke={secondary} strokeOpacity="0.45" strokeWidth="1.2" />
            <rect x="-7" y={38 + (idx % 2) * 14} width="14" height="22" rx="5" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1.3" />
            <circle cx="0" cy={49 + (idx % 2) * 14} r="3" fill={accent} />
          </g>
        </g>
      ))}
      {[170, 520, 680, 1020].map((x, idx) => (
        <circle
          key={x}
          cx={x}
          cy={26 + (idx % 2) * 18}
          r="2.2"
          fill="#FFFFFF"
          className={animate ? 'fest-twinkle' : ''}
        />
      ))}
    </svg>
  );
}

function GenericFestiveSVG({ animate, festival }: { animate: boolean; festival: FestivalInfo }) {
  return (
    <svg
      viewBox="0 0 1200 130"
      preserveAspectRatio="xMidYMax slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="genGlow" cx="50%" cy="85%" r="48%">
          <stop offset="0%" stopColor={festival.accent} stopOpacity="0.24" />
          <stop offset="55%" stopColor={festival.secondaryAccent} stopOpacity="0.1" />
          <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1200" height="130" fill="url(#genGlow)" />
      {[160, 320, 480, 640, 800, 960, 1080].map((x, idx) => (
        <g key={x} transform={`translate(${x}, ${62 + (idx % 3) * 16})`}>
          <circle
            cx="0"
            cy="0"
            r={idx % 2 === 0 ? 4.5 : 3}
            fill={idx % 2 === 0 ? festival.accent : festival.secondaryAccent}
            fillOpacity="0.65"
            className={animate ? 'fest-snow-drift' : ''}
            style={animate ? { animationDelay: `${idx * 0.45}s` } : undefined}
          />
        </g>
      ))}
      <path
        d="M 0 108 Q 300 76 600 98 T 1200 90"
        fill="none"
        stroke={festival.accent}
        strokeOpacity="0.28"
        strokeWidth="2"
      />
      <path
        d="M 0 116 Q 360 88 720 104 T 1200 98"
        fill="none"
        stroke={festival.secondaryAccent}
        strokeOpacity="0.22"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function FestivalSceneArt({ festival, animate }: { festival: FestivalInfo; animate: boolean }) {
  switch (festival.id) {
    case 'christmas':
      return <ChristmasSceneSVG animate={animate} />;
    case 'holi':
      return <HoliSceneSVG animate={animate} />;
    case 'diwali':
    case 'ganesh-chaturthi':
    case 'durga-puja':
    case 'raksha-bandhan':
      return (
        <DiwaliOrLampSceneSVG
          animate={animate}
          accent={festival.accent}
          secondary={festival.secondaryAccent}
        />
      );
    case 'eid-fitr':
    case 'eid-adha':
      return (
        <EidSceneSVG
          animate={animate}
          accent={festival.accent}
          secondary={festival.secondaryAccent}
        />
      );
    default:
      return <GenericFestiveSVG animate={animate} festival={festival} />;
  }
}

export function FestivalExperience({ reducedMotion }: FestivalExperienceProps) {
  const festival = useMemo(() => detectActiveFestival(new Date()), []);
  const storageKey = festival ? `festival-dismissed-${festival.dateKey}` : '';

  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (!storageKey || typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(storageKey) === '1';
    } catch {
      return false;
    }
  });

  if (!festival) return null;

  const handleClose = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(storageKey, '1');
    } catch {
      // ignore storage errors
    }
  };

  const animate = !reducedMotion;

  return (
    <section
      aria-label={`${festival.name} celebration`}
      data-testid="festival-section"
      data-festival={festival.id}
      className="no-print relative bg-transparent px-5 py-10 text-white sm:px-6 sm:py-14"
    >
      <div className="relative mx-auto max-w-[980px] overflow-hidden rounded-3xl border border-white/[0.11] bg-gradient-to-b from-white/[0.03] to-[#09090B]/92 shadow-[0_24px_70px_rgba(0,0,0,0.42)] backdrop-blur-xl">
        {/* Top ambient accent tint matching active festival */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 60% 55% at 50% 0%, ${festival.accent}18, transparent 70%)`,
          }}
        />

        {/* Dismissible greeting banner inside the dedicated festival section */}
        {!dismissed && (
          <div
            role="dialog"
            aria-live="polite"
            aria-label={`${festival.name} greeting`}
            data-testid="festival-greeting-dialog"
            className="relative z-10 flex flex-col gap-4 px-5 pt-6 pb-2 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:pt-7"
          >
            <div className="flex items-start gap-3.5 max-w-[60ch]">
              <span
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06]"
                style={{ color: festival.accent }}
              >
                {festival.id === 'christmas' ? (
                  <Gift className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <p
                  className="font-mono text-[10.5px] uppercase tracking-[0.09em]"
                  style={{ color: festival.accent }}
                >
                  Seasonal Greeting · {festival.name}
                </p>
                <h2 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-[-0.02em] text-white">
                  {festival.greeting}
                </h2>
                <p className="mt-1.5 text-xs leading-[1.65] text-[#D4D4D8]/90 sm:text-sm">
                  {festival.message}
                </p>
              </div>
            </div>

            <button
              type="button"
              aria-label="Close festival greeting"
              data-testid="festival-close-btn"
              data-no-sheen="true"
              onClick={handleClose}
              className="inline-flex h-9 w-9 shrink-0 self-end sm:self-start cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Dedicated non-overlapping animated festival stage */}
        <div
          aria-hidden="true"
          data-testid="festival-bottom-scene"
          data-festival={festival.id}
          className={`relative z-0 h-[126px] w-full overflow-hidden sm:h-[154px] ${
            dismissed ? 'pt-3' : 'mt-2'
          }`}
        >
          <FestivalSceneArt festival={festival} animate={animate} />
        </div>
      </div>
    </section>
  );
}
