import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  Calendar as CalendarIcon,
  Check,
  Copy,
  Folder,
  Globe,
  LayoutGrid,
  List,
  Mail,
  MessageCircle,
  Plus,
  Send,
  Settings,
  StickyNote,
  Terminal,
} from 'lucide-react';
import {
  COMPANY_CONFIG,
  EXECUTIVE_PROFILE,
  SOCIAL_LINKS,
  STUDIO_DISCIPLINES,
} from '../data/portfolioData';
import { computeMarginMetrics } from '../utils/strategySim';
import { detectActiveFestival } from '../utils/festivals';
import {
  MAC_ACCENTS,
  MAC_WALLPAPERS,
  MacAccentId,
  MacAppId,
  MacWallpaperId,
  runTerminalCommand,
} from '../utils/macOsState';

export const AUDIT_MODES = [
  {
    id: 'margin',
    label: 'Margin Audit',
    accent: '#A78BFA',
    note: 'Break down unit costs, fees & safe ad spend ceilings.',
    ctaLabel: 'Book a Strategy / Margin Audit',
  },
  {
    id: 'paid',
    label: 'Paid Growth',
    accent: '#FB7185',
    note: 'Align Meta, Google & Q-Commerce spend with payback targets.',
    ctaLabel: 'Book a Paid Growth Review',
  },
  {
    id: 'systems',
    label: 'Web & Systems',
    accent: '#38BDF8',
    note: 'Speed up storefronts, tracking & internal reporting workflows.',
    ctaLabel: 'Book a Systems Consultation',
  },
] as const;

export type AuditModeId = (typeof AUDIT_MODES)[number]['id'];

export function MacAuditApp({
  activeModeId,
  onSelectMode,
  onOpenContact,
  onOpenApp,
}: {
  activeModeId: AuditModeId;
  onSelectMode: (id: AuditModeId) => void;
  onOpenContact: () => void;
  onOpenApp: (id: MacAppId) => void;
  onNavigateFinance?: () => void;
}) {
  const activeMode = AUDIT_MODES.find((m) => m.id === activeModeId) ?? AUDIT_MODES[0];

  return (
    <div className="flex h-full flex-col items-center justify-center px-4 py-5 text-center sm:px-7 sm:py-6">
      <p
        className="font-mono text-[10.5px] tracking-[0.06em]"
        style={{ color: activeMode.accent }}
      >
        {COMPANY_CONFIG.shortName} · Senior Accountability
      </p>

      <h2 className="font-display mt-2 text-2xl sm:text-3xl md:text-[2.1rem] font-extrabold tracking-[-0.035em] leading-[1.08] text-white" style={{ textWrap: 'balance' }}>
        Ready to align spend with profit at {COMPANY_CONFIG.shortName}?
      </h2>

      <div
        role="tablist"
        aria-label="Choose audit focus"
        className="mt-4 inline-flex flex-wrap items-center justify-center gap-1 rounded-xl border border-white/[0.12] bg-white/[0.04] p-1"
      >
        {AUDIT_MODES.map((mode) => {
          const isActive = mode.id === activeMode.id;
          return (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-no-sheen="true"
              onClick={() => onSelectMode(mode.id)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-[11px] transition-all duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-white text-[#09090B] font-semibold shadow-sm'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              {mode.label}
            </button>
          );
        })}
      </div>

      <p className="mt-2 max-w-[46ch] text-xs sm:text-[13px] text-[#A1A1AA]">
        {activeMode.note}
      </p>

      <div className="mt-4 flex flex-col items-center justify-center gap-2 sm:flex-row">
        <a
          href={COMPANY_CONFIG.links.contact}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-white px-5 py-2 text-xs sm:text-[13px] font-semibold text-[#09090B] shadow-[0_8px_28px_rgba(167,139,250,0.22)] transition-transform duration-150 hover:-translate-y-0.5 whitespace-nowrap"
        >
          <span>{activeMode.ctaLabel}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
        <button
          type="button"
          data-no-sheen="true"
          onClick={onOpenContact}
          className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-white/20 bg-white/[0.04] px-4 py-2 text-xs sm:text-[13px] font-medium text-white transition-colors hover:border-white/40 hover:bg-white/[0.09] whitespace-nowrap"
        >
          <span>Send a direct note</span>
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] text-[#A1A1AA]">
        <a
          href={SOCIAL_LINKS.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 transition-colors hover:text-[#C4B5FD]"
        >
          <MessageCircle className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
          <span className="font-mono tabular-nums text-white/90">{SOCIAL_LINKS.whatsappDisplay}</span>
        </a>
        <span aria-hidden="true" className="text-[#52525B]">·</span>
        <button
          type="button"
          data-no-sheen="true"
          onClick={() => onOpenApp('calc')}
          className="inline-flex cursor-pointer items-center gap-1 text-[#38BDF8] hover:text-white"
        >
          <Calculator className="h-3 w-3" aria-hidden="true" />
          <span>Margin Calc</span>
        </button>
        <span aria-hidden="true" className="text-[#52525B]">·</span>
        <button
          type="button"
          data-no-sheen="true"
          onClick={() => onOpenApp('finance')}
          className="inline-flex cursor-pointer items-center gap-1 text-[#C4B5FD] hover:text-white"
        >
          <span>Finance Checkup</span>
        </button>
        <span aria-hidden="true" className="text-[#52525B]">·</span>
        <button
          type="button"
          data-no-sheen="true"
          onClick={() => onOpenApp('resume')}
          className="inline-flex cursor-pointer items-center gap-1 text-[#FBBF24] hover:text-white"
        >
          <span>Resume</span>
        </button>
      </div>
    </div>
  );
}

export function MacCalcApp({
  onOpenFinanceInScreen,
}: {
  onOpenFinanceInScreen: () => void;
}) {
  const [price, setPrice] = useState(1490);
  const [cost, setCost] = useState(460);
  const [ads, setAds] = useState(340);

  const metrics = computeMarginMetrics({ orderPrice: price, productCost: cost, adAndDelivery: ads });
  const accent = metrics.marginPct >= 22 ? '#A78BFA' : metrics.marginPct >= 8 ? '#FBBF24' : '#FB7185';

  return (
    <div className="flex h-full flex-col justify-between gap-3.5 p-4 text-left">
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
          <p className="font-mono text-[10px] text-[#A1A1AA]">Net Profit</p>
          <p data-testid="mac-calc-profit" className="mt-0.5 font-mono text-base font-semibold tabular-nums text-white">
            ₹{metrics.netProfit}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
          <p className="font-mono text-[10px] text-[#A1A1AA]">Margin</p>
          <p className="mt-0.5 font-mono text-base font-semibold tabular-nums" style={{ color: accent }}>
            {metrics.marginPct}%
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-2.5">
          <p className="font-mono text-[10px] text-[#A1A1AA]">Break-even</p>
          <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#38BDF8]">
            {metrics.breakEvenRoas !== null ? `${metrics.breakEvenRoas}x` : '—'}
          </p>
        </div>
      </div>

      <div className="space-y-2.5 text-xs">
        <label className="block">
          <div className="mb-1 flex justify-between text-[#D4D4D8]">
            <span>Selling Price</span>
            <span className="font-mono tabular-nums text-white">₹{price}</span>
          </div>
          <input type="range" min={400} max={5000} step={10} value={price} aria-label="Mac Margin Calculator selling price" onChange={(e) => setPrice(Number(e.target.value))} className="w-full cursor-pointer accent-[#A78BFA]" />
        </label>
        <label className="block">
          <div className="mb-1 flex justify-between text-[#D4D4D8]">
            <span>Product &amp; Packing</span>
            <span className="font-mono tabular-nums text-white">₹{cost}</span>
          </div>
          <input type="range" min={100} max={2500} step={10} value={cost} aria-label="Mac Margin Calculator product cost" onChange={(e) => setCost(Number(e.target.value))} className="w-full cursor-pointer accent-[#38BDF8]" />
        </label>
        <label className="block">
          <div className="mb-1 flex justify-between text-[#D4D4D8]">
            <span>Ads &amp; Delivery</span>
            <span className="font-mono tabular-nums text-white">₹{ads}</span>
          </div>
          <input type="range" min={50} max={1800} step={10} value={ads} aria-label="Mac Margin Calculator ads and delivery" onChange={(e) => setAds(Number(e.target.value))} className="w-full cursor-pointer accent-[#FB7185]" />
        </label>
      </div>

      <div className="space-y-2">
        <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/[0.08]">
          <div style={{ width: `${metrics.costPct}%` }} className="bg-[#38BDF8]" />
          <div style={{ width: `${metrics.adPct}%` }} className="bg-[#FB7185]" />
          <div style={{ width: `${metrics.profitPct}%` }} className="bg-[#A78BFA]" />
        </div>
        <button
          type="button"
          data-no-sheen="true"
          onClick={onOpenFinanceInScreen}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#A78BFA]/45 bg-[#A78BFA]/12 py-1.5 text-[11px] font-semibold text-white hover:bg-[#A78BFA]/24"
        >
          <span>Open Finance Checkup &amp; Reports</span>
        </button>
      </div>
    </div>
  );
}

export function MacFinderApp() {
  const [selectedId, setSelectedId] = useState(STUDIO_DISCIPLINES[0].id);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const current = STUDIO_DISCIPLINES.find((d) => d.id === selectedId) ?? STUDIO_DISCIPLINES[0];

  return (
    <div className="grid h-full grid-cols-1 sm:grid-cols-12 text-left">
      <div className="border-b border-white/[0.08] bg-white/[0.025] p-2.5 sm:col-span-5 sm:border-b-0 sm:border-r">
        <div className="mb-1.5 flex items-center justify-between px-1.5">
          <p className="font-mono text-[10px] text-[#71717A]">Desi Muchads</p>
          <div className="flex gap-1">
            <button type="button" aria-label="List view" onClick={() => setViewMode('list')} className={`cursor-pointer rounded p-1 ${viewMode === 'list' ? 'bg-white/15 text-white' : 'text-[#71717A]'}`}>
              <List className="h-3 w-3" />
            </button>
            <button type="button" aria-label="Grid view" onClick={() => setViewMode('grid')} className={`cursor-pointer rounded p-1 ${viewMode === 'grid' ? 'bg-white/15 text-white' : 'text-[#71717A]'}`}>
              <LayoutGrid className="h-3 w-3" />
            </button>
          </div>
        </div>
        <div className={`max-h-[210px] overflow-y-auto ${viewMode === 'grid' ? 'grid grid-cols-2 gap-1.5' : 'space-y-0.5'}`}>
          {STUDIO_DISCIPLINES.map((item) => {
            const active = item.id === current.id;
            return (
              <button
                key={item.id}
                type="button"
                data-no-sheen="true"
                onClick={() => setSelectedId(item.id)}
                className={`flex cursor-pointer rounded-lg px-2 py-1.5 text-left text-[11px] transition-colors ${
                  viewMode === 'grid' ? 'flex-col items-center text-center gap-1' : 'w-full items-center gap-2'
                } ${active ? 'bg-[#A78BFA]/24 text-white' : 'text-[#A1A1AA] hover:bg-white/[0.05] hover:text-white'}`}
              >
                <Folder className="h-3.5 w-3.5 shrink-0" style={{ color: active ? '#C4B5FD' : '#71717A' }} aria-hidden="true" />
                <span className={viewMode === 'grid' ? 'line-clamp-1' : 'truncate'}>{item.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 p-4 sm:col-span-7">
        <div>
          <p className="font-mono text-[10px] text-[#A78BFA]">{current.index} · Studio Folder</p>
          <h3 className="mt-1 text-base font-bold text-white">{current.title}</h3>
          <p className="mt-2 text-xs leading-[1.6] text-[#D4D4D8]/85">{current.subtitle}</p>
        </div>
        <a href={current.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[34px] w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.05] px-4 py-1 text-xs font-medium text-white hover:border-white/40 hover:bg-white/[0.1]">
          <span>Open service page</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

const SAFARI_BOOKMARKS = [
  { id: 'home', title: 'Desi Muchads', url: COMPANY_CONFIG.links.mainSite, summary: 'Independent performance marketing, commerce, and engineering studio led by Omkar Dutta.' },
  { id: 'services', title: 'Services', url: COMPANY_CONFIG.links.services, summary: 'Unit Economics, Meta & Google Ads, Shopify CRO, Quick Commerce, Web/ERP & Branding.' },
  { id: 'linkedin', title: 'LinkedIn', url: SOCIAL_LINKS.linkedin, summary: 'Connect with Omkar Dutta (in/reodomkar) for executive updates & partnerships.' },
  { id: 'instagram', title: 'Instagram', url: SOCIAL_LINKS.instagram, summary: 'Follow @reodomkar for behind-the-scenes brand building, music & photography.' },
];

export function MacSafariApp({
  onOpenFinanceInScreen,
}: {
  onOpenFinanceInScreen: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const current = SAFARI_BOOKMARKS[idx];

  return (
    <div className="flex h-full flex-col text-left">
      <div className="flex items-center gap-2 border-b border-white/[0.08] bg-white/[0.03] px-3 py-2">
        <button type="button" aria-label="Previous bookmark" onClick={() => setIdx((i) => (i - 1 + SAFARI_BOOKMARKS.length) % SAFARI_BOOKMARKS.length)} className="cursor-pointer rounded p-1 text-[#A1A1AA] hover:text-white">
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
        <button type="button" aria-label="Next bookmark" onClick={() => setIdx((i) => (i + 1) % SAFARI_BOOKMARKS.length)} className="cursor-pointer rounded p-1 text-[#A1A1AA] hover:text-white">
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#09090B]/70 px-2.5 py-1 font-mono text-[10.5px] text-[#D4D4D8]">
          <Globe className="h-3 w-3 shrink-0 text-[#38BDF8]" />
          <span className="truncate">{current.url}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-white/[0.06] px-3 py-1.5">
        {SAFARI_BOOKMARKS.map((bm, i) => (
          <button
            key={bm.id}
            type="button"
            data-no-sheen="true"
            onClick={() => setIdx(i)}
            className={`cursor-pointer rounded-md px-2 py-0.5 text-[10.5px] ${i === idx ? 'bg-white/15 text-white' : 'text-[#A1A1AA] hover:text-white'}`}
          >
            {bm.title}
          </button>
        ))}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <p className="font-mono text-[10.5px] text-[#38BDF8]">Verified Bookmark</p>
          <h3 className="mt-1 text-lg font-bold text-white">{current.title}</h3>
          <p className="mt-2 text-xs leading-[1.6] text-[#A1A1AA]">{current.summary}</p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <a href={current.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#09090B] hover:bg-[#E4E4E7]">
            <span>Visit Live Site</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button type="button" data-no-sheen="true" onClick={onOpenFinanceInScreen} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-4 py-1.5 text-xs text-white hover:bg-white/10">
            <span>Open Finance Checkup</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function MacCalendarApp() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const monthName = today.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const festival = detectActiveFestival(new Date(year, month, selectedDay));

  const cells: Array<number | null> = [
    ...Array.from({ length: firstDay }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  return (
    <div className="flex h-full flex-col gap-3 p-4 text-left">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#FB7185]">
          <CalendarIcon className="h-3.5 w-3.5" />
          <span>{monthName}</span>
        </span>
        <span className="font-mono text-[10px] text-[#A1A1AA]">Day {selectedDay}</span>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center font-mono text-[9.5px] text-[#71717A]">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
          <span key={`${d}-${i}`}>{d}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {cells.map((day, idx) =>
          day === null ? (
            <span key={`empty-${idx}`} />
          ) : (
            <button
              key={day}
              type="button"
              data-no-sheen="true"
              onClick={() => setSelectedDay(day)}
              className={`h-7 cursor-pointer rounded-lg font-mono text-[11px] tabular-nums transition-colors ${
                day === selectedDay
                  ? 'bg-[#FB7185] text-[#09090B] font-bold'
                  : day === today.getDate()
                    ? 'border border-[#A78BFA] text-white'
                    : 'text-[#D4D4D8] hover:bg-white/10'
              }`}
            >
              {day}
            </button>
          )
        )}
      </div>

      <div className="mt-auto rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-[11px] text-[#D4D4D8]">
        {festival ? (
          <span>
            <strong className="text-[#C4B5FD]">{festival.name}</strong> — {festival.greeting}
          </span>
        ) : (
          <span>No festival listed on {monthName.split(' ')[0]} {selectedDay}. Great day for a strategy review.</span>
        )}
      </div>
    </div>
  );
}

export function MacNotesApp() {
  const [items, setItems] = useState([
    { id: '1', text: 'Review product cost & delivery margin', done: true },
    { id: '2', text: 'Audit Meta & Google campaign spend', done: false },
    { id: '3', text: 'Check checkout speed on mobile', done: false },
  ]);
  const [newItem, setNewItem] = useState('');
  const [scratch, setScratch] = useState(
    'Draft your questions or goals for Omkar before booking a margin audit.'
  );

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const addItem = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newItem.trim();
    if (!text) return;
    setItems((prev) => [...prev, { id: String(Date.now()), text, done: false }]);
    setNewItem('');
  };

  return (
    <div className="flex h-full flex-col gap-3 p-4 text-left">
      <div className="flex items-center gap-2 text-xs font-semibold text-[#FBBF24]">
        <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Audit Checklist</span>
      </div>

      <div className="space-y-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            data-no-sheen="true"
            onClick={() => toggleItem(item.id)}
            className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 text-left text-xs hover:bg-white/[0.04]"
          >
            <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${item.done ? 'border-[#A78BFA] bg-[#A78BFA] text-[#09090B]' : 'border-white/25'}`}>
              {item.done && <Check className="h-2.5 w-2.5" />}
            </span>
            <span className={item.done ? 'line-through text-[#71717A]' : 'text-[#E4E4E7]'}>{item.text}</span>
          </button>
        ))}
      </div>

      <form onSubmit={addItem} className="flex items-center gap-2">
        <input type="text" value={newItem} aria-label="Add checklist item" onChange={(e) => setNewItem(e.target.value)} placeholder="Add an item..." className="min-w-0 flex-1 rounded-lg border border-white/[0.12] bg-white/[0.04] px-2.5 py-1.5 text-xs text-white placeholder:text-[#71717A] focus:border-[#A78BFA] focus:outline-none" />
        <button type="submit" aria-label="Submit checklist item" data-no-sheen="true" className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#A78BFA] text-[#09090B]">
          <Plus className="h-3.5 w-3.5" />
        </button>
      </form>

      <textarea value={scratch} aria-label="Scratchpad notes" onChange={(e) => setScratch(e.target.value)} rows={2} className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.025] p-2.5 text-xs text-[#D4D4D8] focus:border-[#A78BFA] focus:outline-none" />
    </div>
  );
}

export function MacMailApp({ onOpenContact }: { onOpenContact: () => void }) {
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleCopy = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // restricted clipboard fallback
    }
    setCopiedEmail(email);
    window.setTimeout(() => setCopiedEmail(null), 1800);
  };

  return (
    <div className="flex h-full flex-col justify-between gap-4 p-4 text-left">
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-[#FB7185]">
          <Mail className="h-3.5 w-3.5" />
          <span>Direct Inbox — {EXECUTIVE_PROFILE.name}</span>
        </div>
        <div className="mt-3 space-y-2">
          {EXECUTIVE_PROFILE.directEmails.map((email) => {
            const copied = copiedEmail === email;
            return (
              <div key={email} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.09] bg-white/[0.03] p-2.5">
                <a href={`mailto:${email}`} className="break-all font-mono text-[11px] text-white hover:text-[#C4B5FD]">
                  {email}
                </a>
                <div className="flex items-center gap-1.5">
                  <button type="button" data-no-sheen="true" onClick={() => handleCopy(email)} className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2 py-1 text-[10.5px] text-[#D4D4D8] hover:text-white">
                    {copied ? <Check className="h-3 w-3 text-[#C4B5FD]" /> : <Copy className="h-3 w-3" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a href={`mailto:${email}`} className="rounded-lg bg-white px-2.5 py-1 text-[10.5px] font-semibold text-[#09090B]">
                    Send
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <button type="button" data-no-sheen="true" onClick={onOpenContact} className="inline-flex min-h-[36px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#A78BFA]/45 bg-[#A78BFA]/14 text-xs font-semibold text-white hover:bg-[#A78BFA]/24">
        <Send className="h-3.5 w-3.5 text-[#C4B5FD]" />
        <span>Compose Message</span>
      </button>
    </div>
  );
}

export function MacTerminalApp({
  onOpenApp,
  onNavigateFinance,
}: {
  onOpenApp: (id: MacAppId) => void;
  onNavigateFinance: () => void;
}) {
  const [history, setHistory] = useState<Array<{ type: 'cmd' | 'out'; text: string }>>([
    { type: 'out', text: 'Desi Muchads StudioOS Shell — try "neofetch", "finance", or "help".' },
  ]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
  }, [history]);

  const execute = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const res = runTerminalCommand(trimmed);
    if (res.clear) {
      setHistory([]);
    } else {
      setHistory((prev) => [
        ...prev,
        { type: 'cmd', text: trimmed },
        ...res.lines.map((line) => ({ type: 'out' as const, text: line })),
      ]);
    }
    if (res.openApp) onOpenApp(res.openApp);
    if (res.navigateFinance) onNavigateFinance();
  };

  return (
    <div className="flex h-full flex-col justify-between bg-[#07070A]/92 p-3.5 font-mono text-[11px] text-left">
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <Terminal className="mr-1 h-3 w-3 text-[#A78BFA]" />
        {['neofetch', 'whoami', 'finance', 'resume', 'services', 'clear'].map((cmd) => (
          <button key={cmd} type="button" data-no-sheen="true" onClick={() => execute(cmd)} className="cursor-pointer rounded border border-white/15 bg-white/[0.04] px-2 py-0.5 text-[10px] text-[#D4D4D8] hover:border-[#A78BFA]/60 hover:text-white">
            {cmd}
          </button>
        ))}
      </div>

      <div data-testid="mac-terminal-output" className="max-h-[155px] min-h-[125px] flex-1 space-y-1 overflow-y-auto pr-1 leading-[1.5]">
        {history.map((entry, idx) => (
          <p key={`${idx}-${entry.text}`} className={entry.type === 'cmd' ? 'text-[#38BDF8]' : 'whitespace-pre-wrap text-[#E4E4E7]'}>
            {entry.type === 'cmd' ? `omkar@mac ~ % ${entry.text}` : entry.text}
          </p>
        ))}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          execute(input);
          setInput('');
        }}
        className="mt-2 flex items-center gap-1.5 border-t border-white/[0.08] pt-2"
      >
        <span className="shrink-0 text-[#A78BFA]">omkar@mac ~ %</span>
        <input type="text" value={input} aria-label="Mac Terminal command input" onChange={(e) => setInput(e.target.value)} placeholder="type help" className="min-w-0 flex-1 bg-transparent text-white placeholder:text-[#52525B] focus:outline-none" />
      </form>
    </div>
  );
}

export function MacSettingsApp({
  wallpaper,
  onChangeWallpaper,
  accentId,
  onChangeAccent,
  brightness,
  onChangeBrightness,
  showDesktopIcons,
  onToggleDesktopIcons,
  dockCompact,
  onToggleDockCompact,
}: {
  wallpaper: MacWallpaperId;
  onChangeWallpaper: (id: MacWallpaperId) => void;
  accentId: MacAccentId;
  onChangeAccent: (id: MacAccentId) => void;
  brightness: number;
  onChangeBrightness: (v: number) => void;
  showDesktopIcons: boolean;
  onToggleDesktopIcons: () => void;
  dockCompact: boolean;
  onToggleDockCompact: () => void;
}) {
  return (
    <div className="flex h-full flex-col gap-3.5 p-4 text-left text-xs">
      <div className="flex items-center gap-2 font-semibold text-white">
        <Settings className="h-3.5 w-3.5 text-[#A78BFA]" />
        <span>System Settings</span>
      </div>

      <div>
        <p className="mb-1.5 font-mono text-[10px] text-[#A1A1AA]">Wallpaper</p>
        <div className="grid grid-cols-2 gap-1.5">
          {Object.values(MAC_WALLPAPERS).map((wp) => (
            <button
              key={wp.id}
              type="button"
              data-no-sheen="true"
              onClick={() => onChangeWallpaper(wp.id)}
              className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-left text-[11px] ${
                wallpaper === wp.id ? 'border-white/50 bg-white/12 text-white' : 'border-white/[0.08] bg-white/[0.02] text-[#A1A1AA]'
              }`}
            >
              {wp.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-1.5 font-mono text-[10px] text-[#A1A1AA]">Accent Color</p>
        <div className="flex gap-2">
          {Object.values(MAC_ACCENTS).map((ac) => (
            <button
              key={ac.id}
              type="button"
              data-no-sheen="true"
              aria-label={`Set accent ${ac.label}`}
              onClick={() => onChangeAccent(ac.id)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] ${
                accentId === ac.id ? 'border-white text-white' : 'border-white/15 text-[#A1A1AA]'
              }`}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: ac.hex }} />
              <span>{ac.label}</span>
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <div className="mb-1 flex justify-between text-[#D4D4D8]">
          <span>Display Brightness</span>
          <span className="font-mono tabular-nums text-white">{brightness}%</span>
        </div>
        <input type="range" min={55} max={115} value={brightness} aria-label="Mac display brightness" onChange={(e) => onChangeBrightness(Number(e.target.value))} className="w-full cursor-pointer accent-[#A78BFA]" />
      </label>

      <div className="flex flex-wrap gap-2 pt-1">
        <button type="button" data-no-sheen="true" onClick={onToggleDesktopIcons} className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] text-white">
          Desktop Icons: {showDesktopIcons ? 'Shown' : 'Hidden'}
        </button>
        <button type="button" data-no-sheen="true" onClick={onToggleDockCompact} className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-[11px] text-white">
          Dock Size: {dockCompact ? 'Compact' : 'Standard'}
        </button>
      </div>
    </div>
  );
}
