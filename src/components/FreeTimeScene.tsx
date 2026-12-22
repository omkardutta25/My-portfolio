import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowUpRight, Link2, X } from 'lucide-react';
import { COMPANY_CONFIG } from '../data/portfolioData';
import { getActiveEdges, getConnectedIds } from '../utils/craftGraph';

interface FreeTimeSceneProps {
  reducedMotion: boolean;
}

interface CraftTile {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  tag: string;
  accent: string;
  connectionNote: string;
  description: string;
  highlights: string[];
  href: string;
  linkLabel: string;
}

const CRAFT_TILES: CraftTile[] = [
  {
    id: 'unit-economics',
    index: '01',
    title: 'Unit Economics',
    subtitle: 'Clear margins before scaling spend',
    tag: 'CFO ADVISORY',
    accent: '#A78BFA',
    connectionNote: 'Sets healthy guardrails for Paid Media and draws live truth from Analytics & BI.',
    description:
      'Before spending more on ads, we map pricing, product costs, delivery fees, and payback time so every sale actually brings in profit.',
    highlights: ['Pricing & margin check', 'Cost-leak review', 'Simple weekly profit summary'],
    href: COMPANY_CONFIG.links.services,
    linkLabel: 'Explore studio services',
  },
  {
    id: 'paid-ads',
    index: '02',
    title: 'Paid Media & Q-Comm',
    subtitle: 'Meta, Google, Blinkit, Zepto, Instamart',
    tag: 'ACQUISITION',
    accent: '#FB7185',
    connectionNote: 'Scales within Unit Economics guardrails using Brand & Packaging creative.',
    description:
      'We plan and run focused ad campaigns across social, search, and quick-commerce apps to drive steady orders instead of empty clicks.',
    highlights: ['Meta & Google ad campaigns', 'Blinkit, Zepto & Instamart setup', 'Clear budget pacing'],
    href: COMPANY_CONFIG.links.metaGoogleAds,
    linkLabel: 'View Paid Ads page',
  },
  {
    id: 'web-erp-seo',
    index: '03',
    title: 'Web, ERP & Tech SEO',
    subtitle: 'Fast websites & custom systems',
    tag: 'ENGINEERING',
    accent: '#38BDF8',
    connectionNote: 'Feeds clean tracking into Analytics & BI and ships smoothly via Agile Ops.',
    description:
      'Modern, mobile-first websites, search-ready pages, and simple internal software that help teams run faster without clutter.',
    highlights: ['Next.js & React storefronts', 'Custom ERP & workflow tools', 'Technical SEO setup'],
    href: COMPANY_CONFIG.links.webDev,
    linkLabel: 'View Web Development page',
  },
  {
    id: 'analytics-bi',
    index: '04',
    title: 'Analytics & BI',
    subtitle: 'SQL, Python, Excel & Power BI',
    tag: 'REPORTING',
    accent: '#C084FC',
    connectionNote: 'Connects Web & ERP data directly back to Unit Economics decisions.',
    description:
      'Scattered sales and marketing data becomes clean, easy-to-read dashboards so founders can spot what is working in minutes.',
    highlights: ['Power BI & Excel dashboards', 'SQL & Python data prep', 'Plain-English monthly reviews'],
    href: COMPANY_CONFIG.links.services,
    linkLabel: 'See how we work',
  },
  {
    id: 'agile-ops',
    index: '05',
    title: 'Agile & Process Ops',
    subtitle: 'Clear workflows & team sprints',
    tag: 'EXECUTION',
    accent: '#FBBF24',
    connectionNote: 'Keeps Web, ERP & SEO launches synchronized with Brand & Packaging craft.',
    description:
      'We break big goals into clear steps, simple flowcharts, and steady weekly check-ins so projects ship cleanly and on time.',
    highlights: ['Workflow mapping & flowcharts', 'Weekly sprint planning', 'Smooth client onboarding'],
    href: COMPANY_CONFIG.links.about,
    linkLabel: 'Meet the team',
  },
  {
    id: 'brand-packaging',
    index: '06',
    title: 'Brand & Packaging',
    subtitle: 'Identity, Shopify CRO & shelf craft',
    tag: 'STUDIO PILLARS',
    accent: '#C4B5FD',
    connectionNote: 'Shapes the creative that powers Paid Media and stays aligned via Agile Ops.',
    description:
      'Clean visual identity, better Shopify checkout flow, and print-ready packaging built to win attention both online and on shelves.',
    highlights: ['Brand identity & design', 'Shopify checkout improvements', 'Packaging & label design'],
    href: COMPANY_CONFIG.links.branding,
    linkLabel: 'View Branding page',
  },
];

function TileArtwork({ id, index, tag }: { id: string; index: string; tag: string }) {
  switch (id) {
    case 'unit-economics':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="ueBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1B1233" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
            <linearGradient id="ueArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#A78BFA" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#ueBg)" />
          <g stroke="#A78BFA" strokeOpacity="0.14" strokeWidth="1">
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
            stroke="#A78BFA"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="150" cy="112" r="4" fill="#09090B" stroke="#A78BFA" strokeWidth="2" />
          <circle cx="222" cy="70" r="4.5" fill="#09090B" stroke="#38BDF8" strokeWidth="2" />
          <circle cx="286" cy="44" r="6" fill="#C4B5FD" />
          <text x="20" y="28" fill="#DDD6FE" fillOpacity="0.9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {index} · {tag}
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
              <stop offset="100%" stopColor="#C084FC" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#paidBg)" />
          <rect x="44" y="60" width="68" height="92" rx="10" fill="#110B10" stroke="#FB7185" strokeOpacity="0.45" strokeWidth="1.4" />
          <rect x="126" y="46" width="68" height="106" rx="10" fill="#110B10" stroke="#FBBF24" strokeOpacity="0.45" strokeWidth="1.4" />
          <rect x="208" y="68" width="68" height="84" rx="10" fill="#110B10" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="1.4" />
          <path d="M 16 128 Q 92 98 160 112 T 304 64" fill="none" stroke="url(#paidStroke)" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="268" cy="78" r="4.5" fill="#C4B5FD" />
          <text x="20" y="28" fill="#FECDD3" fillOpacity="0.9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {index} · {tag}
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
          <circle cx="76" cy="68" r="3" fill="#A78BFA" />
          <rect x="34" y="96" width="118" height="62" rx="8" fill="#38BDF8" fillOpacity="0.08" stroke="#38BDF8" strokeOpacity="0.32" />
          <rect x="166" y="96" width="120" height="28" rx="6" fill="#A78BFA" fillOpacity="0.12" stroke="#A78BFA" strokeOpacity="0.4" />
          <rect x="166" y="130" width="120" height="28" rx="6" fill="#C084FC" fillOpacity="0.1" stroke="#C084FC" strokeOpacity="0.35" />
          <text x="20" y="28" fill="#BAE6FD" fillOpacity="0.9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {index} · {tag}
          </text>
        </svg>
      );

    case 'analytics-bi':
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="biBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1B1030" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#biBg)" />
          <g fill="#A78BFA">
            <rect x="46" y="128" width="24" height="36" rx="4" fillOpacity="0.28" />
            <rect x="86" y="108" width="24" height="56" rx="4" fillOpacity="0.45" />
            <rect x="126" y="92" width="24" height="72" rx="4" fillOpacity="0.62" />
            <rect x="166" y="76" width="24" height="88" rx="4" fill="#38BDF8" fillOpacity="0.72" />
            <rect x="206" y="88" width="24" height="76" rx="4" fill="#C084FC" fillOpacity="0.72" />
            <rect x="246" y="62" width="24" height="102" rx="4" fill="#C4B5FD" fillOpacity="0.9" />
          </g>
          <text x="20" y="28" fill="#DDD6FE" fillOpacity="0.9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {index} · {tag}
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
          <rect x="232" y="92" width="44" height="32" rx="7" fill="#09090B" stroke="#A78BFA" strokeWidth="1.6" />
          <text x="20" y="28" fill="#FDE68A" fillOpacity="0.9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {index} · {tag}
          </text>
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 320 220" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="brandBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1A1230" />
              <stop offset="100%" stopColor="#09090B" />
            </linearGradient>
          </defs>
          <rect width="320" height="220" fill="url(#brandBg)" />
          <circle cx="118" cy="108" r="42" fill="none" stroke="#C4B5FD" strokeOpacity="0.56" strokeWidth="1.8" />
          <circle cx="164" cy="108" r="42" fill="none" stroke="#38BDF8" strokeOpacity="0.54" strokeWidth="1.8" />
          <circle cx="210" cy="108" r="42" fill="none" stroke="#A78BFA" strokeOpacity="0.58" strokeWidth="1.8" />
          <text x="20" y="28" fill="#DDD6FE" fillOpacity="0.9" fontFamily="JetBrains Mono, monospace" fontSize="9.5">
            {index} · {tag}
          </text>
        </svg>
      );
  }
}

interface Point {
  x: number;
  y: number;
}

interface TiltCardProps {
  tile: CraftTile;
  selected: boolean;
  isLinked: boolean;
  dimmed: boolean;
  onSelect: () => void;
  onHoverChange: (hovered: boolean) => void;
  reducedMotion: boolean;
  registerRef: (el: HTMLButtonElement | null) => void;
}

function TiltCraftCard({
  tile,
  selected,
  isLinked,
  dimmed,
  onSelect,
  onHoverChange,
  reducedMotion,
  registerRef,
}: TiltCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || e.pointerType === 'touch') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
    setTilt({
      rx: (0.5 - ny) * 10,
      ry: (nx - 0.5) * 10,
      gx: nx * 100,
      gy: ny * 100,
      hovered: true,
    });
  };

  const handlePointerEnter = () => {
    onHoverChange(true);
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
    onHoverChange(false);
  };

  const borderColor = selected
    ? tile.accent
    : isLinked
      ? `${tile.accent}99`
      : undefined;

  return (
    <button
      ref={registerRef}
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      data-no-sheen="true"
      data-craft-card={tile.id}
      data-linked={isLinked ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
              2
            )}deg) scale(${tilt.hovered || selected ? 1.03 : isLinked ? 1.01 : 1})`,
        transition: tilt.hovered
          ? 'transform 0.12s ease-out, border-color 0.2s ease, opacity 0.25s ease, box-shadow 0.25s ease'
          : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease, opacity 0.25s ease, box-shadow 0.25s ease',
        borderColor,
        boxShadow: selected
          ? `0 0 0 1px ${tile.accent}44, 0 18px 46px -12px ${tile.accent}33`
          : isLinked
            ? `0 0 28px -10px ${tile.accent}2B`
            : undefined,
      }}
      className={`group relative z-10 aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#111114]/80 text-left shadow-lg backdrop-blur-sm active:scale-[0.98] sm:aspect-[16/11] sm:rounded-2xl will-change-transform cursor-pointer ${
        dimmed
          ? 'border-white/[0.06] opacity-45 hover:opacity-95'
          : selected || isLinked
            ? 'opacity-100'
            : 'border-white/10 hover:border-white/25 opacity-100'
      }`}
    >
      <TileArtwork id={tile.id} index={tile.index} tag={tile.tag} />

      {/* Top-right subtle status dot / connection tag */}
      {(selected || isLinked) && (
        <span
          style={{
            color: selected ? '#09090B' : tile.accent,
            backgroundColor: selected ? tile.accent : 'rgba(9, 9, 11, 0.72)',
            borderColor: `${tile.accent}66`,
          }}
          className="pointer-events-none absolute right-2.5 top-2.5 rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] backdrop-blur-sm"
        >
          {selected ? 'Active' : 'Linked'}
        </span>
      )}

      {!reducedMotion && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(196,181,253,0.18), transparent 55%)`,
            opacity: tilt.hovered ? 1 : 0,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        />
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/95 via-black/72 to-transparent px-3 pb-2.5 pt-8 sm:px-4 sm:pb-3.5 sm:pt-10">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[-0.01em] text-white sm:text-sm">
            {tile.title}
          </p>
          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#A1A1AA] transition-colors duration-200 group-hover:text-[#E4E4E7] sm:text-xs">
            {tile.subtitle}
          </p>
        </div>
        <span
          style={{ color: selected || isLinked ? tile.accent : '#A1A1AA' }}
          className="shrink-0 font-mono text-[10px] uppercase tracking-wider opacity-85 transition-opacity group-hover:opacity-100"
        >
          {selected ? 'Open' : 'Explore'}
        </span>
      </div>
    </button>
  );
}

export function FreeTimeScene({ reducedMotion }: FreeTimeSceneProps) {
  const [selectedId, setSelectedId] = useState<string | null>(CRAFT_TILES[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [centers, setCenters] = useState<Record<string, Point>>({});
  const [gridSize, setGridSize] = useState({ w: 0, h: 0 });

  const focusId = hoveredId ?? selectedId;
  const linkedIds = getConnectedIds(focusId);
  const activeEdges = getActiveEdges(focusId);
  const selectedTile = CRAFT_TILES.find((t) => t.id === selectedId) ?? null;
  const selectedConnectedTiles = CRAFT_TILES.filter((t) =>
    getConnectedIds(selectedId).includes(t.id)
  );

  const measureCenters = useCallback(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const gr = grid.getBoundingClientRect();
    const next: Record<string, Point> = {};
    for (const tile of CRAFT_TILES) {
      const el = cardRefs.current[tile.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      next[tile.id] = {
        x: r.left - gr.left + r.width * 0.5,
        y: r.top - gr.top + r.height * 0.5,
      };
    }
    setGridSize({ w: gr.width, h: gr.height });
    setCenters(next);
  }, []);

  useLayoutEffect(() => {
    measureCenters();
  }, [measureCenters, selectedId]);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureCenters) : null;
    ro?.observe(grid);
    window.addEventListener('resize', measureCenters, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measureCenters);
    };
  }, [measureCenters]);

  return (
    <section
      aria-label="Desi Muchads Studio Disciplines and Executive Craft"
      className="relative w-full overflow-hidden bg-transparent px-5 py-14 sm:px-6 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_45%,rgba(167,139,250,0.08),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto flex max-w-[980px] flex-col items-center">
        <div className="mx-auto max-w-[820px] text-center">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-[#A78BFA]">
            Connected Craft System
          </p>
          <h2 className="mt-3 text-3xl sm:text-5xl font-extrabold tracking-[-0.035em] leading-[1.08] text-white">
            Personal scale.{' '}
            <span className="text-[#C4B5FD]">Serious craft.</span>
          </h2>
          <p className="mx-auto mt-3 max-w-[52ch] text-sm sm:text-base text-[#A1A1AA]">
            Hover or click any discipline to see how all six pillars connect together.
          </p>
        </div>

        {/* Interactive Constellation Grid with live SVG signal connectors */}
        <div ref={gridRef} className="relative mt-10 w-full sm:mt-12">
          {gridSize.w > 0 && (
            <svg
              aria-hidden="true"
              data-testid="craft-constellation-svg"
              viewBox={`0 0 ${gridSize.w} ${gridSize.h}`}
              className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
            >
              <defs>
                <linearGradient id="craftLinkGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#A78BFA" />
                  <stop offset="50%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#C084FC" />
                </linearGradient>
              </defs>

              {activeEdges.map(([fromId, toId], idx) => {
                const p1 = centers[fromId];
                const p2 = centers[toId];
                if (!p1 || !p2) return null;
                const mx = (p1.x + p2.x) * 0.5;
                const my = (p1.y + p2.y) * 0.5 - (idx % 2 === 0 ? 18 : -18);
                const d = `M ${p1.x} ${p1.y} Q ${mx} ${my} ${p2.x} ${p2.y}`;
                return (
                  <g key={`${fromId}-${toId}`}>
                    {/* Soft glow halo line */}
                    <path
                      d={d}
                      fill="none"
                      stroke="url(#craftLinkGrad)"
                      strokeWidth={focusId ? 6 : 2}
                      strokeOpacity={focusId ? 0.22 : 0.08}
                      strokeLinecap="round"
                    />
                    {/* Crisp animated dashed connector line */}
                    <path
                      d={d}
                      fill="none"
                      stroke="url(#craftLinkGrad)"
                      strokeWidth={focusId ? 2 : 1}
                      strokeOpacity={focusId ? 0.92 : 0.24}
                      strokeDasharray={focusId ? '6 6' : '4 6'}
                      strokeLinecap="round"
                    >
                      {!reducedMotion && focusId && (
                        <animate
                          attributeName="stroke-dashoffset"
                          from="24"
                          to="0"
                          dur="1.4s"
                          repeatCount="indefinite"
                        />
                      )}
                    </path>
                  </g>
                );
              })}
            </svg>
          )}

          <div className="relative z-10 grid w-full grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
            {CRAFT_TILES.map((tile) => {
              const isSelected = tile.id === selectedId;
              const isFocused = tile.id === focusId;
              const isLinked = Boolean(focusId && linkedIds.includes(tile.id));
              const dimmed = Boolean(focusId && !isFocused && !isLinked);

              return (
                <TiltCraftCard
                  key={tile.id}
                  tile={tile}
                  selected={isSelected}
                  isLinked={isLinked}
                  dimmed={dimmed}
                  onSelect={() => setSelectedId((prev) => (prev === tile.id ? null : tile.id))}
                  onHoverChange={(hovered) =>
                    setHoveredId((prev) => (hovered ? tile.id : prev === tile.id ? null : prev))
                  }
                  reducedMotion={reducedMotion}
                  registerRef={(el) => {
                    cardRefs.current[tile.id] = el;
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Translucent connected detail drawer */}
        {selectedTile && (
          <div
            data-testid="craft-detail-panel"
            style={{
              borderColor: `${selectedTile.accent}44`,
            }}
            className="mt-6 w-full rounded-2xl border bg-white/[0.04] p-6 text-left backdrop-blur-md shadow-[0_24px_60px_rgba(0,0,0,0.34)] transition-colors duration-300 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className="font-mono text-[11px] uppercase tracking-[0.08em]"
                  style={{ color: selectedTile.accent }}
                >
                  {selectedTile.index} · {selectedTile.tag}
                </p>
                <h3 className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-white">
                  {selectedTile.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close details"
                onClick={() => setSelectedId(null)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-3 max-w-[66ch] text-sm sm:text-base leading-[1.68] text-[#D4D4D8]/90">
              {selectedTile.description}
            </p>

            {/* Interactive Connected Pillars Jump Bar */}
            <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-white/[0.08] bg-black/25 px-3.5 py-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#A1A1AA] mr-1">
                <Link2 className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                <span>Connects with:</span>
              </span>
              {selectedConnectedTiles.map((partner) => (
                <button
                  key={partner.id}
                  type="button"
                  onClick={() => setSelectedId(partner.id)}
                  style={{
                    borderColor: `${partner.accent}55`,
                    color: partner.accent,
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1.5 rounded-full border bg-white/[0.04] px-3 py-1 font-mono text-[11px] transition-colors hover:bg-white/[0.1] cursor-pointer"
                >
                  <span>{partner.index}</span>
                  <span className="text-white">{partner.title}</span>
                </button>
              ))}
              <p className="w-full pt-1 text-xs text-[#A1A1AA]">
                {selectedTile.connectionNote}
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-4 border-t border-white/[0.09] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs sm:text-sm text-[#E4E4E7]">
                {selectedTile.highlights.map((item) => (
                  <li key={item} className="inline-flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: selectedTile.accent }}
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <a
                href={selectedTile.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/[0.08] px-5 py-2 text-xs sm:text-sm font-medium text-white transition-colors hover:border-white/45 hover:bg-white/[0.14] whitespace-nowrap"
              >
                <span>{selectedTile.linkLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
