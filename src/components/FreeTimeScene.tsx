import { useState } from 'react';

interface FreeTimeSceneProps {
  reducedMotion: boolean;
}

interface CraftTile {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
}

const CRAFT_TILES: CraftTile[] = [
  {
    id: 'unit-economics',
    title: 'Unit Economics',
    subtitle: 'Margin auditing & payback clarity',
    tag: 'CFO ADVISORY',
  },
  {
    id: 'paid-ads',
    title: 'Paid Media & Q-Comm',
    subtitle: 'Meta, Google, Blinkit, Zepto, Instamart',
    tag: 'ACQUISITION',
  },
  {
    id: 'web-erp-seo',
    title: 'Web, ERP & Tech SEO',
    subtitle: 'Next.js storefronts & custom systems',
    tag: 'ENGINEERING',
  },
  {
    id: 'analytics-bi',
    title: 'Analytics & BI',
    subtitle: 'SQL, Python, Excel & Power BI',
    tag: 'REPORTING',
  },
  {
    id: 'agile-ops',
    title: 'Agile & Process Ops',
    subtitle: 'Flowcharts, roadmaps & sprint rigor',
    tag: 'EXECUTION',
  },
  {
    id: 'brand-packaging',
    title: 'Brand & Packaging',
    subtitle: 'Identity, Shopify CRO & shelf craft',
    tag: 'STUDIO PILLARS',
  },
];

function TileArtwork({ id, tag }: { id: string; tag: string }) {
  switch (id) {
    case 'unit-economics':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="ueBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#08241C" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <linearGradient id="ueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#ueBg)" />
          <g stroke="#34D399" strokeOpacity="0.12" strokeWidth="1">
            <line x1="0" y1="60" x2="320" y2="60" />
            <line x1="0" y1="100" x2="320" y2="100" />
            <line x1="0" y1="140" x2="320" y2="140" />
            <line x1="80" y1="0" x2="80" y2="220" />
            <line x1="160" y1="0" x2="160" y2="220" />
            <line x1="240" y1="0" x2="240" y2="220" />
          </g>
          <path
            d="M 24 166 C 72 158, 108 134, 150 112 C 190 90, 224 66, 286 44 L 286 176 L 24 176 Z"
            fill="url(#ueArea)"
          />
          <path
            d="M 24 166 C 72 158, 108 134, 150 112 C 190 90, 224 66, 286 44"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="150" cy="112" r="4" fill="#09090B" stroke="#34D399" strokeWidth="2" />
          <circle cx="222" cy="70" r="4.5" fill="#09090B" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="286" cy="44" r="6" fill="#34D399" />
          <text x="22" y="30" fill="#A7F3D0" fillOpacity="0.82" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {tag}
          </text>
        </svg>
      );

    case 'paid-ads':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="paidBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#26101B" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <linearGradient id="paidStroke" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#FBBF24" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#paidBg)" />
          <rect x="44" y="60" width="68" height="92" rx="10" fill="#110B10" stroke="#FB7185" strokeOpacity="0.45" strokeWidth="1.4" />
          <rect x="126" y="46" width="68" height="106" rx="10" fill="#110B10" stroke="#FBBF24" strokeOpacity="0.45" strokeWidth="1.4" />
          <rect x="208" y="68" width="68" height="84" rx="10" fill="#110B10" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.4" />
          <path d="M 16 128 Q 92 98 160 112 T 304 64" fill="none" stroke="url(#paidStroke)" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="268" cy="78" r="4.5" fill="#FBBF24" />
          <text x="22" y="30" fill="#FECDD3" fillOpacity="0.84" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {tag}
          </text>
        </svg>
      );

    case 'web-erp-seo':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="engBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#091B2C" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#engBg)" />
          <rect x="34" y="54" width="252" height="28" rx="8" fill="#0D1624" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.4" />
          <circle cx="52" cy="68" r="3" fill="#FB7185" />
          <circle cx="64" cy="68" r="3" fill="#FBBF24" />
          <circle cx="76" cy="68" r="3" fill="#34D399" />
          <rect x="34" y="96" width="118" height="62" rx="8" fill="#38BDF8" fillOpacity="0.08" stroke="#38BDF8" strokeOpacity="0.32" />
          <rect x="166" y="96" width="120" height="28" rx="6" fill="#34D399" fillOpacity="0.1" stroke="#34D399" strokeOpacity="0.35" />
          <rect x="166" y="130" width="120" height="28" rx="6" fill="#A78BFA" fillOpacity="0.1" stroke="#A78BFA" strokeOpacity="0.35" />
          <text x="22" y="30" fill="#BAE6FD" fillOpacity="0.82" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {tag}
          </text>
        </svg>
      );

    case 'analytics-bi':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="biBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#161029" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#biBg)" />
          <g fill="#A78BFA">
            <rect x="46" y="128" width="24" height="36" rx="4" fillOpacity="0.28" />
            <rect x="86" y="108" width="24" height="56" rx="4" fillOpacity="0.45" />
            <rect x="126" y="92" width="24" height="72" rx="4" fillOpacity="0.62" />
            <rect x="166" y="76" width="24" height="88" rx="4" fill="#38BDF8" fillOpacity="0.72" />
            <rect x="206" y="88" width="24" height="76" rx="4" fill="#34D399" fillOpacity="0.68" />
            <rect x="246" y="62" width="24" height="102" rx="4" fill="#34D399" fillOpacity="0.86" />
          </g>
          <text x="22" y="30" fill="#DDD6FE" fillOpacity="0.84" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {tag}
          </text>
        </svg>
      );

    case 'agile-ops':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="opsBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1F160A" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#opsBg)" />
          <g stroke="#FBBF24" strokeOpacity="0.45" strokeWidth="1.5">
            <line x1="78" y1="108" x2="146" y2="74" />
            <line x1="78" y1="108" x2="146" y2="142" />
            <line x1="174" y1="74" x2="242" y2="108" />
            <line x1="174" y1="142" x2="242" y2="108" />
          </g>
          <rect x="44" y="92" width="44" height="32" rx="7" fill="#09090B" stroke="#FBBF24" strokeWidth="1.6" />
          <rect x="138" y="58" width="44" height="32" rx="7" fill="#09090B" stroke="#38BDF8" strokeWidth="1.6" />
          <rect x="138" y="126" width="44" height="32" rx="7" fill="#09090B" stroke="#FB7185" strokeWidth="1.6" />
          <rect x="232" y="92" width="44" height="32" rx="7" fill="#09090B" stroke="#34D399" strokeWidth="1.6" />
          <text x="22" y="30" fill="#FDE68A" fillOpacity="0.82" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {tag}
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
          <circle cx="118" cy="108" r="42" fill="none" stroke="#34D399" strokeOpacity="0.52" strokeWidth="1.8" />
          <circle cx="164" cy="108" r="42" fill="none" stroke="#38BDF8" strokeOpacity="0.52" strokeWidth="1.8" />
          <circle cx="210" cy="108" r="42" fill="none" stroke="#A78BFA" strokeOpacity="0.48" strokeWidth="1.8" />
          <text x="22" y="30" fill="#A7F3D0" fillOpacity="0.82" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {tag}
          </text>
        </svg>
      );
  }
}

interface TiltCardProps {
  tile: CraftTile;
  reducedMotion: boolean;
}

function TiltCraftCard({ tile, reducedMotion }: TiltCardProps) {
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
      <TileArtwork id={tile.id} tag={tile.tag} />

      {!reducedMotion && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.16), transparent 55%)`,
            opacity: tilt.hovered ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/68 to-transparent px-3 pb-2.5 pt-8 sm:px-4 sm:pb-3.5 sm:pt-10">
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
  return (
    <section
      aria-label="Desi Muchads Studio Disciplines and Executive Craft"
      className="relative w-full overflow-hidden bg-[#09090B] px-5 py-14 sm:px-6 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_45%,rgba(52,211,153,0.06),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto flex max-w-[980px] flex-col items-center">
        <div className="mx-auto max-w-[820px] text-center">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A1A1AA]">
            Studio Craft
          </p>
          <h2 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
            Personal scale.{' '}
            <span className="text-[#E4E4E7]">Serious craft.</span>
          </h2>
        </div>

        <div className="mt-10 grid w-full grid-cols-2 gap-3 sm:mt-12 sm:gap-5 md:grid-cols-3">
          {CRAFT_TILES.map((tile) => (
            <TiltCraftCard key={tile.id} tile={tile} reducedMotion={reducedMotion} />
          ))}
        </div>
      </div>
    </section>
  );
}
