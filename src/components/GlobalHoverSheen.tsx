import { useEffect } from 'react';
import {
  computeSheenRadius,
  isNearWhiteInk,
  isSolidWhiteSurface,
  parseRgba,
} from '../utils/sheen';

interface GlobalHoverSheenProps {
  reducedMotion: boolean;
}

type SheenMode = 'text' | 'button';

interface ResolvedTarget {
  element: HTMLElement;
  mode: SheenMode;
}

const HEADING_SELECTOR = 'h1, h2, h3, h4, h5, h6';
const TEXT_SELECTOR = 'h1, h2, h3, h4, h5, h6, p, li, strong, dt, dd, label, span';
const BUTTON_SELECTOR = 'a, button, [role="tab"], [role="button"]';

function hasLargeSvg(el: HTMLElement): boolean {
  const svgs = el.querySelectorAll('svg');
  for (const svg of svgs) {
    const r = svg.getBoundingClientRect();
    if (r.width > 48 || r.height > 48) return true;
  }
  return false;
}

function hasTextContent(el: HTMLElement): boolean {
  return Boolean(el.textContent && el.textContent.trim().length > 0);
}

function hasDirectText(el: HTMLElement): boolean {
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE && node.textContent && node.textContent.trim().length > 0) {
      return true;
    }
  }
  return false;
}

function resolveSheenTarget(rawTarget: EventTarget | null): ResolvedTarget | null {
  if (!(rawTarget instanceof Element)) return null;
  const el = rawTarget as HTMLElement;

  // Never override the Hero headline's bespoke overlay sheen or explicitly excluded media/card buttons
  if (el.closest('[data-sheen-native="true"]') || el.closest('[data-no-sheen="true"]')) {
    return null;
  }

  // 1. Buttons & Links first: solid white buttons get pill sheen; dark/transparent buttons get text-only sheen
  const control = el.closest(BUTTON_SELECTOR) as HTMLElement | null;
  if (control) {
    if (control.hasAttribute('data-no-sheen') || hasLargeSvg(control)) {
      return null;
    }
    const rect = control.getBoundingClientRect();
    if (rect.height > 96 || rect.width === 0) {
      // Skip large card-style links (e.g. WorkSection rows / social cards); allow white text inside them below
    } else {
      const cStyle = window.getComputedStyle(control);
      const bg = parseRgba(cStyle.backgroundColor);

      if (isSolidWhiteSurface(bg)) {
        return { element: control, mode: 'button' };
      }

      if (hasTextContent(control) && isNearWhiteInk(parseRgba(cStyle.color))) {
        // If button has a translucent background fill (e.g. bg-white/[0.06]), sheen the text <span> inside
        // so background-clip: text never hides the button's translucent pill fill.
        if (bg && bg.a > 0.01) {
          const textSpan = Array.from(control.querySelectorAll('span')).find((sp) => {
            const sStyle = window.getComputedStyle(sp);
            const spBg = parseRgba(sStyle.backgroundColor);
            return (
              hasDirectText(sp) &&
              isNearWhiteInk(parseRgba(sStyle.color)) &&
              (!spBg || spBg.a < 0.02)
            );
          });
          if (textSpan) {
            return { element: textSpan, mode: 'text' };
          }
          return null;
        }
        return { element: control, mode: 'text' };
      }
    }
  }

  // 2. Headings: hovering any part of a white heading lights up the whole heading cleanly
  const heading = el.closest(HEADING_SELECTOR) as HTMLElement | null;
  if (heading && hasTextContent(heading)) {
    const hStyle = window.getComputedStyle(heading);
    if (isNearWhiteInk(parseRgba(hStyle.color))) {
      return { element: heading, mode: 'text' };
    }
  }

  // 3. Other white text elements (paragraphs, labels, metrics, list items, inline white spans)
  const textEl = el.closest(TEXT_SELECTOR) as HTMLElement | null;
  if (textEl && hasTextContent(textEl)) {
    // Avoid selecting huge wrapper elements or text already inside a solid white button
    const parentCtrl = textEl.closest(BUTTON_SELECTOR) as HTMLElement | null;
    if (parentCtrl && isSolidWhiteSurface(parseRgba(window.getComputedStyle(parentCtrl).backgroundColor))) {
      return { element: parentCtrl, mode: 'button' };
    }

    const tStyle = window.getComputedStyle(textEl);
    const bg = parseRgba(tStyle.backgroundColor);
    // Skip elements with opaque/translucent backgrounds so we never create a rectangular box edge
    if (bg && bg.a > 0.02) return null;

    if (isNearWhiteInk(parseRgba(tStyle.color))) {
      // Only activate on leaf-ish text nodes or headings so large wrappers never hijack hover
      if (hasDirectText(textEl) || textEl.matches(HEADING_SELECTOR)) {
        return { element: textEl, mode: 'text' };
      }
    }
  }

  return null;
}

/**
 * Replicates the front-page Hero cursor-following gradient sheen globally across
 * every white heading, white text element, and button — zero box edges, zero React re-renders.
 */
export function GlobalHoverSheen({ reducedMotion }: GlobalHoverSheenProps) {
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!mq.matches) return;

    let activeEl: HTMLElement | null = null;
    let activeMode: SheenMode | null = null;
    let markedAccents: HTMLElement[] = [];

    const clearActive = () => {
      if (activeEl) {
        activeEl.classList.remove('sheen-text-active', 'sheen-button-active');
        activeEl.style.removeProperty('--sx');
        activeEl.style.removeProperty('--sy');
        activeEl.style.removeProperty('--sheen-r');
        activeEl.style.removeProperty('--sheen-base');
      }
      for (const accent of markedAccents) {
        accent.removeAttribute('data-sheen-accent');
      }
      markedAccents = [];
      activeEl = null;
      activeMode = null;
    };

    const activate = (next: ResolvedTarget, clientX: number, clientY: number) => {
      const { element, mode } = next;
      const isSwitching = element !== activeEl || mode !== activeMode;

      if (isSwitching) {
        clearActive();
        activeEl = element;
        activeMode = mode;

        if (mode === 'text') {
          // Capture original crisp white/near-white base color BEFORE applying background-clip: text
          const baseColor = window.getComputedStyle(element).color;
          element.style.setProperty('--sheen-base', baseColor);

          // Protect colored inline accent spans (e.g. emerald/cyan/violet keywords inside white headings)
          const spans = element.querySelectorAll('span');
          for (const sp of spans) {
            const spColor = parseRgba(window.getComputedStyle(sp).color);
            if (spColor && !isNearWhiteInk(spColor)) {
              sp.setAttribute('data-sheen-accent', 'true');
              markedAccents.push(sp);
            }
          }

          element.classList.add('sheen-text-active');
        } else {
          element.classList.add('sheen-button-active');
        }
      }

      const rect = element.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const radius = computeSheenRadius(rect.width, rect.height, mode === 'button');
      element.style.setProperty('--sx', `${x.toFixed(1)}px`);
      element.style.setProperty('--sy', `${y.toFixed(1)}px`);
      element.style.setProperty('--sheen-r', `${radius}px`);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      // Keep active solid white button sheen locked even if hover transitions its underlying bg color
      if (
        activeEl &&
        activeMode === 'button' &&
        e.target instanceof Node &&
        activeEl.contains(e.target)
      ) {
        activate({ element: activeEl, mode: 'button' }, e.clientX, e.clientY);
        return;
      }
      const resolved = resolveSheenTarget(e.target);
      if (!resolved) {
        clearActive();
        return;
      }
      activate(resolved, e.clientX, e.clientY);
    };

    const handleClear = () => clearActive();

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handleClear);
    window.addEventListener('blur', handleClear);
    window.addEventListener('scroll', handleClear, { passive: true });

    return () => {
      clearActive();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handleClear);
      window.removeEventListener('blur', handleClear);
      window.removeEventListener('scroll', handleClear);
    };
  }, [reducedMotion]);

  return null;
}
