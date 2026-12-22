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
  explanation: string[];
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
    connectionNote: 'Sets healthy guardrails for Paid Media and draws real numbers from Analytics & BI.',
    explanation: [
      'Before spending more money on ads, we look closely at what you actually earn on every single order. That means accounting for product cost, packaging, delivery fees, discounts, and platform commissions — not just top-line sales.',
      'When those basics are clear, scaling becomes calm and predictable. You know the exact spend limit where every new customer adds real profit instead of quietly draining cash.',
    ],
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
    explanation: [
      'Running ads is not about chasing clicks or impressions — it is about bringing in customers who actually buy and come back. We structure Meta Ads, Google Search, and quick-commerce campaigns on Blinkit, Zepto, and Instamart around clear order targets.',
      'By pacing budgets carefully and pairing ads with strong creative, every rupee works harder and avoids wasted spend on audiences that do not convert.',
    ],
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
    explanation: [
      'A slow website or messy backend quietly loses customers even when your ads are working well. We build fast, mobile-first storefronts and clean technical SEO foundations so pages load quickly and are easy to discover on search.',
      'When internal work grows complex, simple custom ERP and workflow tools cut down manual spreadsheets and help teams stay coordinated without friction.',
    ],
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
    explanation: [
      'Most growing brands already have plenty of data, but it sits scattered across ad dashboards, store orders, and spreadsheets. We pull those pieces together using SQL, Python, Excel, and Power BI into simple, readable views.',
      'The goal is clarity in minutes — so founders can immediately see which channel is earning profit, which product is slowing down, and where to act next.',
    ],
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
    connectionNote: 'Keeps Web, ERP & SEO launches aligned with Brand & Packaging craft.',
    explanation: [
      'Even good strategies stall when nobody knows who owns the next step. We map out workflows cleanly using simple flowcharts and break projects into steady weekly sprints with clear ownership.',
      'This keeps launches predictable, reduces last-minute rework, and ensures creative, marketing, and engineering teams move together smoothly.',
    ],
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
    explanation: [
      'People decide in seconds whether a brand feels trustworthy. We align your visual identity, Shopify shopping experience, and print-ready packaging so your product stands out both on a phone screen and on a retail shelf.',
      'Every creative decision also respects real unit costs, keeping packaging and store design beautiful as well as practical to scale.',
    ],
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
  blurredMenu: boolean;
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
  blurredMenu,
  onSelect,
  onHoverChange,
  reducedMotion,
  registerRef,
}: TiltCardProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (blurredMenu || reducedMotion || e.pointerType === 'touch') return;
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

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hovered: false });
    onHoverChange(false);
  };

  const borderColor = selected
    ? tile.accent
    : isLinked && !blurredMenu
      ? `${tile.accent}99`
      : undefined;

  return (
    <button
      ref={registerRef}
      type="button"
      tabIndex={blurredMenu ? -1 : 0}
      aria-hidden={blurredMenu || undefined}
      onClick={onSelect}
      aria-pressed={selected}
      data-no-sheen="true"
      data-craft-card={tile.id}
      data-linked={isLinked ? 'true' : 'false'}
      data-blurred={blurredMenu ? 'true' : 'false'}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => !blurredMenu && onHoverChange(true)}
      onPointerLeave={handlePointerLeave}
      style={{
        transform: reducedMotion
          ? undefined
          : blurredMenu
            ? 'scale(0.97)'
            : `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
                2
              )}deg) scale(${tilt.hovered ? 1.03 : isLinked ? 1.01 : 1})`,
        transition: tilt.hovered
          ? 'transform 0.12s ease-out, border-color 0.2s ease, opacity 0.3s ease, filter 0.3s ease'
          : 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s ease, opacity 0.3s ease, filter 0.3s ease',
        borderColor,
      }}
      className={`group relative z-10 aspect-[16/10] w-full overflow-hidden rounded-xl border bg-[#111114]/80 text-left shadow-lg transition-transform duration-200 hover:-translate-y-1 active:-translate-y-1 sm:aspect-[16/11] sm:rounded-2xl will-change-transform ${
        blurredMenu
          ? 'pointer-events-none border-white/[0.06] opacity-30 blur-[4px]'
          : dimmed
            ? 'border-white/[0.06] opacity-55 hover:opacity-100 cursor-pointer'
            : 'border-white/10 hover:border-white/25 opacity-100 cursor-pointer'
      }`}
    >
      <TileArtwork id={tile.id} index={tile.index} tag={tile.tag} />

      {!blurredMenu && isLinked && (
        <span
          style={{
            color: tile.accent,
            backgroundColor: 'rgba(9, 9, 11, 0.72)',
            borderColor: `${tile.accent}66`,
          }}
          className="pointer-events-none absolute right-2.5 top-2.5 rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] backdrop-blur-sm"
        >
          Linked
        </span>
      )}

      {!blurredMenu && !reducedMotion && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(196,181,253,0.16), transparent 55%)`,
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
          style={{ color: isLinked ? tile.accent : '#A1A1AA' }}
          className="shrink-0 font-mono text-[10px] uppercase tracking-wider opacity-85 transition-opacity group-hover:opacity-100"
        >
          Explore
        </span>
      </div>
    </button>
  );
}

export function FreeTimeScene({ reducedMotion }: FreeTimeSceneProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [centers, setCenters] = useState<Record<string, Point>>({});
  const [gridSize, setGridSize] = useState({ w: 0, h: 0 });

  const isDialogOpen = selectedId !== null;
  const focusId = hoveredId ?? selectedId;
  const linkedIds = getConnectedIds(focusId);
  const activeEdges = getActiveEdges(focusId);
  const selectedTile = CRAFT_TILES.find((t) => t.id === selectedId) ?? null;
  const selectedConnectedIds = getConnectedIds(selectedId);

  useEffect(() => {
    if (!isDialogOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const box = boxRef.current;
      if (box && e.target instanceof Node && !box.contains(e.target)) {
        setSelectedId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDialogOpen]);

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
          <p className="mx-auto mt-3 max-w-[54ch] text-sm sm:text-base text-[#A1A1AA]">
            Click any discipline inside the box to read a clear explanation — click outside to return.
          </p>
        </div>

        {/* Single unified translucent dialog box containing ALL 6 items + in-box focused view */}
        <div
          ref={boxRef}
          data-testid="craft-unified-box"
          className="relative mt-10 w-full overflow-hidden rounded-3xl border border-white/[0.12] bg-white/[0.03] p-4 shadow-[0_28px_80px_rgba(0,0,0,0.42)] backdrop-blur-xl sm:mt-12 sm:p-6"
        >
          {/* Background 6-item constellation grid (stays inside the box & softly blurs when an item is clicked) */}
          <div
            ref={gridRef}
            className={`${
              isDialogOpen
                ? 'pointer-events-none absolute inset-4 z-0 overflow-hidden sm:inset-6'
                : 'relative z-10'
            }`}
          >
            {!isDialogOpen && gridSize.w > 0 && (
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
                      <path
                        d={d}
                        fill="none"
                        stroke="url(#craftLinkGrad)"
                        strokeWidth={hoveredId ? 5 : 2}
                        strokeOpacity={hoveredId ? 0.2 : 0.08}
                        strokeLinecap="round"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke="url(#craftLinkGrad)"
                        strokeWidth={hoveredId ? 2 : 1}
                        strokeOpacity={hoveredId ? 0.85 : 0.24}
                        strokeDasharray={hoveredId ? '6 6' : '4 6'}
                        strokeLinecap="round"
                      >
                        {!reducedMotion && hoveredId && (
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
                const dimmed = Boolean(hoveredId && !isDialogOpen && !isFocused && !isLinked);

                return (
                  <TiltCraftCard
                    key={tile.id}
                    tile={tile}
                    selected={isSelected}
                    isLinked={isLinked}
                    dimmed={dimmed}
                    blurredMenu={isDialogOpen}
                    onSelect={() => setSelectedId(tile.id)}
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

          {/* Focused in-box detail layer over the softly blurred 6-item translucent menu */}
          {selectedTile && (
            <div
              data-testid="craft-detail-panel"
              className="relative z-20 flex flex-col justify-between gap-6 rounded-2xl border border-white/[0.14] bg-[#09090B]/68 p-5 text-left shadow-[0_24px_64px_rgba(0,0,0,0.48)] backdrop-blur-xl sm:min-h-[380px] sm:p-8"
            >
              {/* Top translucent 6-item quick menu so switching works smoothly without closing */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                <div
                  role="tablist"
                  aria-label="Switch studio discipline"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {CRAFT_TILES.map((item) => {
                    const active = item.id === selectedTile.id;
                    const linked = selectedConnectedIds.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedId(item.id)}
                        style={{
                          borderColor: active ? item.accent : linked ? `${item.accent}44` : undefined,
                        }}
                        className={`min-h-[34px] rounded-full border px-3 py-1 font-mono text-[11px] transition-all duration-200 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white/[0.14] text-white font-semibold'
                            : linked
                              ? 'bg-white/[0.05] text-[#E4E4E7] opacity-85 hover:opacity-100'
                              : 'border-white/10 bg-white/[0.02] text-[#A1A1AA] opacity-60 hover:opacity-100 hover:text-white'
                        }`}
                      >
                        {item.index} · {item.title}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  aria-label="Back to all six disciplines"
                  onClick={() => setSelectedId(null)}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Main clear explanation of the clicked discipline */}
              <div className="max-w-[68ch] space-y-4">
                <div>
                  <p
                    className="font-mono text-[11px] uppercase tracking-[0.08em]"
                    style={{ color: selectedTile.accent }}
                  >
                    {selectedTile.index} · {selectedTile.tag}
                  </p>
                  <h3 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-[-0.025em] text-white">
                    {selectedTile.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#A1A1AA]">{selectedTile.subtitle}</p>
                </div>

                <div className="space-y-3 text-sm sm:text-[15px] leading-[1.75] text-[#E4E4E7]/90">
                  {selectedTile.explanation.map((para) => (
                    <p key={para}>{para}</p>
                  ))}
                </div>
              </div>

              {/* Bottom row: how it connects + verified link */}
              <div className="flex flex-col gap-4 border-t border-white/[0.09] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#A1A1AA]">
                  <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A78BFA]" aria-hidden="true" />
                  <span>{selectedTile.connectionNote}</span>
                </div>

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
      </div>
    </section>
  );
}
