import { useEffect, useRef, useState } from 'react';
import { INTEREST_TILES, InterestTile } from '../data/portfolioData';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { clamp, easeOutCubic, inverseLerp, lerp } from '../utils/math';
import { rafLoop } from '../utils/rafLoop';

interface FreeTimeSceneProps {
  reducedMotion: boolean;
}

function TileArtwork({ id }: { id: string }) {
  switch (id) {
    case 'seo-audits':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="seoBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#08241C" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <linearGradient id="seoArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#seoBg)" />
          {/* Precision crawl grid */}
          <g stroke="#34D399" strokeOpacity="0.12" strokeWidth="1">
            <line x1="0" y1="60" x2="320" y2="60" />
            <line x1="0" y1="100" x2="320" y2="100" />
            <line x1="0" y1="140" x2="320" y2="140" />
            <line x1="80" y1="0" x2="80" y2="220" />
            <line x1="160" y1="0" x2="160" y2="220" />
            <line x1="240" y1="0" x2="240" y2="220" />
          </g>
          {/* Rising organic rank curve */}
          <path
            d="M 24 166 C 72 158, 108 134, 150 112 C 190 90, 224 66, 286 44 L 286 176 L 24 176 Z"
            fill="url(#seoArea)"
          />
          <path
            d="M 24 166 C 72 158, 108 134, 150 112 C 190 90, 224 66, 286 44"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Crawl tree nodes */}
          <circle cx="150" cy="112" r="4" fill="#09090B" stroke="#34D399" strokeWidth="2" />
          <circle cx="222" cy="70" r="4.5" fill="#09090B" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="286" cy="44" r="6" fill="#34D399" />
          <circle cx="286" cy="44" r="13" fill="none" stroke="#34D399" strokeOpacity="0.45" strokeWidth="1.2" />
          <text
            x="22"
            y="30"
            fill="#A7F3D0"
            fillOpacity="0.82"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9.5"
          >
            LCP 0.8s · 100/100
          </text>
        </svg>
      );

    case 'meta-ads':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="metaBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#26101B" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <linearGradient id="metaStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#metaBg)" />
          {/* Mobile Reels vertical story wireframe */}
          <rect
            x="114"
            y="24"
            width="92"
            height="148"
            rx="14"
            fill="#110B10"
            stroke="#FB7185"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />
          {/* Play triangle & hook retention rings */}
          <circle cx="160" cy="86" r="22" fill="#FB7185" fillOpacity="0.16" stroke="#FB7185" strokeOpacity="0.7" strokeWidth="1.2" />
          <polygon points="154,76 172,86 154,96" fill="#FFE4E6" />
          {/* Hook retention wave sweeping across card */}
          <path
            d="M 16 128 Q 64 98 114 118 T 206 106 T 304 64"
            fill="none"
            stroke="url(#metaStroke)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="268" cy="78" r="4.5" fill="#FBBF24" />
          <text
            x="22"
            y="30"
            fill="#FECDD3"
            fillOpacity="0.84"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9.5"
          >
            ROAS 4.9x · CAPI
          </text>
        </svg>
      );

    case 'google-ads':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="gadsBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#091B2C" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#gadsBg)" />
          {/* Search bar intent silhouette */}
          <rect
            x="32"
            y="50"
            width="256"
            height="34"
            rx="17"
            fill="#0D1624"
            stroke="#38BDF8"
            strokeOpacity="0.52"
            strokeWidth="1.4"
          />
          <circle cx="54" cy="67" r="6" fill="none" stroke="#38BDF8" strokeWidth="1.6" />
          <line x1="58.5" y1="71.5" x2="63" y2="76" stroke="#38BDF8" strokeWidth="1.6" strokeLinecap="round" />
          <rect x="74" y="63" width="112" height="8" rx="4" fill="#38BDF8" fillOpacity="0.28" />
          {/* Auction bid efficiency bars */}
          <g fill="#38BDF8">
            <rect x="46" y="138" width="22" height="28" rx="4" fillOpacity="0.24" />
            <rect x="82" y="124" width="22" height="42" rx="4" fillOpacity="0.38" />
            <rect x="118" y="112" width="22" height="54" rx="4" fillOpacity="0.52" />
            <rect x="154" y="98" width="22" height="68" rx="4" fillOpacity="0.7" />
            <rect x="190" y="108" width="22" height="58" rx="4" fillOpacity="0.48" />
            <rect x="226" y="92" width="22" height="74" rx="4" fill="#34D399" fillOpacity="0.82" />
          </g>
          <text
            x="22"
            y="30"
            fill="#BAE6FD"
            fillOpacity="0.82"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9.5"
          >
            IS 84% · QS 10/10
          </text>
        </svg>
      );

    case 'cro-funnels':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="croBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1F160A" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <radialGradient id="croHeat" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FBBF24" stopOpacity="0.55" />
              <stop offset="55%" stopColor="#FB7185" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#09090B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="220" fill="url(#croBg)" />
          {/* Thermal click-heatmap focal glow */}
          <circle cx="160" cy="108" r="68" fill="url(#croHeat)" />
          {/* Precision conversion funnel geometry */}
          <polygon
            points="58,54 262,54 216,108 104,108"
            fill="none"
            stroke="#FBBF24"
            strokeOpacity="0.55"
            strokeWidth="1.5"
          />
          <polygon
            points="104,108 216,108 184,154 136,154"
            fill="#FBBF24"
            fillOpacity="0.14"
            stroke="#FDE68A"
            strokeOpacity="0.7"
            strokeWidth="1.5"
          />
          <circle cx="160" cy="108" r="5" fill="#FBBF24" />
          <text
            x="22"
            y="30"
            fill="#FDE68A"
            fillOpacity="0.82"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9.5"
          >
            CVR +42% · A/B
          </text>
        </svg>
      );

    case 'analytics':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="analyticsBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#161029" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#analyticsBg)" />
          {/* Multi-touch attribution network */}
          <g stroke="#A78BFA" strokeOpacity="0.45" strokeWidth="1.4">
            <line x1="60" y1="74" x2="156" y2="108" />
            <line x1="60" y1="138" x2="156" y2="108" />
            <line x1="156" y1="108" x2="256" y2="76" />
            <line x1="156" y1="108" x2="256" y2="136" />
            <line x1="60" y1="74" x2="256" y2="76" strokeDasharray="4 4" strokeOpacity="0.24" />
          </g>
          <circle cx="60" cy="74" r="7" fill="#09090B" stroke="#34D399" strokeWidth="2" />
          <circle cx="60" cy="138" r="7" fill="#09090B" stroke="#FB7185" strokeWidth="2" />
          <circle cx="156" cy="108" r="14" fill="#A78BFA" fillOpacity="0.2" stroke="#A78BFA" strokeWidth="2" />
          <circle cx="156" cy="108" r="5" fill="#FFFFFF" />
          <circle cx="256" cy="76" r="8" fill="#09090B" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="256" cy="136" r="6" fill="#09090B" stroke="#FBBF24" strokeWidth="2" />
          <text
            x="22"
            y="30"
            fill="#DDD6FE"
            fillOpacity="0.84"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9.5"
          >
            GA4 · LOOKER BI
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="brandBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#09211B" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#brandBg)" />
          {/* Compounding cohort retention curves */}
          <path d="M0 156 Q80 120 156 132 T320 82" fill="none" stroke="#34D399" strokeOpacity="0.28" strokeWidth="1.4" />
          <path d="M0 136 Q88 94 166 108 T320 58" fill="none" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.6" />
          <path d="M0 116 Q96 68 176 84 T320 38" fill="none" stroke="#34D399" strokeOpacity="0.82" strokeWidth="2" />
          <circle cx="246" cy="54" r="5" fill="#34D399" />
          <text
            x="22"
            y="30"
            fill="#A7F3D0"
            fillOpacity="0.82"
            fontFamily="JetBrains Mono, monospace"
            fontSize="9.5"
          >
            LTV 3.4x · SEO
          </text>
        </svg>
      );
  }
}

interface TiltCardProps {
  tile: InterestTile;
  reducedMotion: boolean;
}

function TiltInterestCard({ tile, reducedMotion }: TiltCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - ny) * 14,
      ry: (nx - 0.5) * 14,
      gx: nx * 100,
      gy: ny * 100,
      hovered: true,
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
              2
            )}deg) scale(${tilt.hovered ? 1.04 : 1})`,
        transition: tilt.hovered
          ? 'transform 0.12s ease-out'
          : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className="group relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10 bg-[#111114] shadow-lg transition-transform active:scale-[0.98] sm:aspect-[16/11] sm:rounded-2xl will-change-transform"
    >
      <TileArtwork id={tile.id} />

      {/* Specular sheen highlight tracking pointer */}
      {!reducedMotion && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.18), transparent 55%)`,
            opacity: tilt.hovered ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        />
      )}

      {/* Measured contrast scrim + crisp bottom caption reveal */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent px-3 pb-2.5 pt-8 sm:px-4 sm:pb-3.5 sm:pt-10">
        <p className="text-xs font-semibold tracking-[-0.01em] text-white sm:text-sm">
          {tile.title}
        </p>
        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#A1A1AA] transition-colors duration-200 group-hover:text-[#E4E4E7] sm:text-xs">
          {tile.subtitle}
        </p>
      </div>
    </div>
  );
}

export function FreeTimeScene({ reducedMotion }: FreeTimeSceneProps) {
  const containerRef = useRef<HTMLElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const smoothProgressRef = useRef(0);

  const { targetProgressRef, isVisible, isVisibleRef } = useScrollProgress(containerRef, {
    disabled: reducedMotion,
  });

  useEffect(() => {
    if (reducedMotion) return;

    let hasDrawnOnce = false;
    let lastDrawnP = -1;

    const drawFrame = (_time: number, dt: number) => {
      smoothProgressRef.current = lerp(
        smoothProgressRef.current,
        targetProgressRef.current,
        Math.min(1, dt * 9)
      );
      const p = smoothProgressRef.current;

      if (hasDrawnOnce && Math.abs(p - lastDrawnP) < 0.0003) {
        return;
      }
      hasDrawnOnce = true;
      lastDrawnP = p;

      // Headline reveal & dissolve
      if (textLayerRef.current) {
        const enter = easeOutCubic(inverseLerp(0.03, 0.22, p));
        const exit = 1 - inverseLerp(0.84, 0.98, p);
        const opacity = clamp(enter * exit, 0, 1);
        const ty = lerp(22, 0, enter);
        textLayerRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
        textLayerRef.current.style.opacity = opacity.toFixed(3);
      }

      // Staggered tile scale, subtle rotation settle, and column parallax
      const isCompact = window.innerWidth < 640;
      tileRefs.current.forEach((node, idx) => {
        if (!node) return;
        const staggerStart = 0.08 + idx * 0.042;
        const enterT = easeOutCubic(inverseLerp(staggerStart, staggerStart + 0.24, p));
        const exitT = 1 - inverseLerp(0.82, 0.98, p);

        const col = idx % 3;
        const parallaxSpan = isCompact ? 10 : col === 1 ? -28 : 28;
        const parallaxY = lerp(parallaxSpan, -parallaxSpan, p);
        const baseTilt = (idx % 2 === 0 ? -1 : 1) * lerp(4.2, 0, enterT);
        const scale = lerp(0.88, 1, enterT);
        const yEnter = lerp(isCompact ? 24 : 42, 0, enterT);

        node.style.transform = `translate3d(0, ${(yEnter + parallaxY * 0.45).toFixed(
          1
        )}px, 0) rotate(${baseTilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        node.style.opacity = clamp(enterT * exitT, 0, 1).toFixed(3);
      });
    };

    const unsubscribe = rafLoop.subscribe('freetime-scene', drawFrame, isVisibleRef.current);
    return () => unsubscribe();
  }, [reducedMotion, targetProgressRef, isVisibleRef]);

  useEffect(() => {
    if (!reducedMotion) {
      rafLoop.setActive('freetime-scene', isVisible);
    }
  }, [isVisible, reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Core Growth Craft Pillars"
      className={
        reducedMotion
          ? 'relative w-full bg-[#09090B] px-4 py-20 sm:px-6 sm:py-24'
          : 'relative h-[220vh] w-full bg-[#09090B] sm:h-[280vh]'
      }
    >
      <div
        className={
          reducedMotion
            ? 'mx-auto flex max-w-[1060px] flex-col items-center'
            : 'sticky-stage flex w-full flex-col items-center justify-center overflow-hidden px-4 pt-14 sm:px-6 sm:pt-16'
        }
      >
        <div
          ref={textLayerRef}
          className="relative z-10 mx-auto max-w-[960px] text-center will-change-transform"
        >
          <h2 className="narrative-headline text-white">
            <span className="block">crafted with strategy,</span>
            <span className="block text-[#E4E4E7]">creativity &amp; focus.</span>
          </h2>
        </div>

        {/* 2×3 Performance Marketing & SEO Craft Collage Grid */}
        <div className="mt-5 grid w-full max-w-[980px] grid-cols-2 gap-2.5 sm:mt-10 sm:gap-5 md:grid-cols-3">
          {INTEREST_TILES.map((tile, idx) => (
            <div
              key={tile.id}
              ref={(el) => {
                tileRefs.current[idx] = el;
              }}
              className="will-change-transform"
            >
              <TiltInterestCard tile={tile} reducedMotion={reducedMotion} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
