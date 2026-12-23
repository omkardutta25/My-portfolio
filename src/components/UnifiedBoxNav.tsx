import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface BoxNavItem {
  id: string;
  title: string;
  accent: string;
}

interface UnifiedBoxNavProps {
  items: BoxNavItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
  closeLabel: string;
}

/**
 * Compact dot + Left/Right arrow navigation bar for all unified frosted dialog boxes.
 * Supports clicking dots, clicking arrows, and keyboard ArrowLeft / ArrowRight navigation.
 */
export function UnifiedBoxNav({
  items,
  activeId,
  onSelect,
  onClose,
  closeLabel,
}: UnifiedBoxNavProps) {
  const activeIdx = Math.max(0, items.findIndex((i) => i.id === activeId));
  const activeItem = items[activeIdx] ?? items[0];

  const goPrev = () => {
    const nextIdx = (activeIdx - 1 + items.length) % items.length;
    onSelect(items[nextIdx].id);
  };

  const goNext = () => {
    const nextIdx = (activeIdx + 1) % items.length;
    onSelect(items[nextIdx].id);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const idxLabel = `${String(activeIdx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;

  return (
    <div
      data-unified-box-nav="true"
      className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5"
    >
      {/* Compact active item index + short name */}
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums"
          style={{
            color: activeItem.accent,
            borderColor: `${activeItem.accent}55`,
            backgroundColor: `${activeItem.accent}14`,
          }}
        >
          {idxLabel}
        </span>
        <span className="truncate font-mono text-[11px] font-medium text-[#E4E4E7]">
          {activeItem.title}
        </span>
      </div>

      {/* Center clickable dot pagination + Prev / Next arrows + Close */}
      <div className="flex items-center gap-2.5">
        <div role="tablist" aria-label="Navigate items" className="flex items-center gap-1.5">
          {items.map((item, idx) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View ${String(idx + 1).padStart(2, '0')} ${item.title}`}
                data-no-sheen="true"
                onClick={() => onSelect(item.id)}
                style={{
                  backgroundColor: isActive ? item.accent : 'rgba(255, 255, 255, 0.22)',
                }}
                className={`h-2 cursor-pointer rounded-full transition-all duration-250 ${
                  isActive ? 'w-6 shadow-[0_0_10px_rgba(167,139,250,0.55)]' : 'w-2 hover:bg-white/55'
                }`}
              />
            );
          })}
        </div>

        <div className="flex items-center gap-1 pl-1">
          <button
            type="button"
            aria-label="Previous item"
            data-testid="box-nav-prev"
            data-no-sheen="true"
            onClick={goPrev}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next item"
            data-testid="box-nav-next"
            data-no-sheen="true"
            onClick={goNext}
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={closeLabel}
            data-no-sheen="true"
            onClick={onClose}
            className="ml-0.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-[#D4D4D8] transition-colors hover:border-white/35 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
