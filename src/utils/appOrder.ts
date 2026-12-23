import { MAC_APPS, MacAppId } from './macOsState';

export const DEFAULT_APP_ORDER: MacAppId[] = MAC_APPS.map((a) => a.id);

export function normalizeAppOrder(
  saved: unknown,
  defaults: readonly MacAppId[] = DEFAULT_APP_ORDER
): MacAppId[] {
  const validSet = new Set<MacAppId>(defaults);
  const result: MacAppId[] = [];
  const seen = new Set<MacAppId>();

  if (Array.isArray(saved)) {
    for (const item of saved) {
      if (typeof item === 'string' && validSet.has(item as MacAppId)) {
        const id = item as MacAppId;
        if (!seen.has(id)) {
          seen.add(id);
          result.push(id);
        }
      }
    }
  }

  for (const id of defaults) {
    if (!seen.has(id)) {
      result.push(id);
    }
  }

  return result;
}

export function reorderAppIds(
  order: readonly MacAppId[],
  draggedId: MacAppId,
  targetId: MacAppId
): MacAppId[] {
  if (draggedId === targetId) return [...order];
  const fromIdx = order.indexOf(draggedId);
  const toIdx = order.indexOf(targetId);
  if (fromIdx === -1 || toIdx === -1) return [...order];
  const next = [...order];
  const [moved] = next.splice(fromIdx, 1);
  next.splice(toIdx, 0, moved);
  return next;
}

function getSafeLocalStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadSavedAppOrder(
  storageKey: string,
  defaults: readonly MacAppId[] = DEFAULT_APP_ORDER
): MacAppId[] {
  const storage = getSafeLocalStorage();
  if (!storage) return [...defaults];
  try {
    const raw = storage.getItem(storageKey);
    if (!raw) return [...defaults];
    return normalizeAppOrder(JSON.parse(raw), defaults);
  } catch {
    return [...defaults];
  }
}

export function saveAppOrder(storageKey: string, order: readonly MacAppId[]): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;
  try {
    storage.setItem(storageKey, JSON.stringify(order));
  } catch {
    // Ignore storage quota/privacy mode failures
  }
}

export function clearSavedAppOrder(storageKey: string): void {
  const storage = getSafeLocalStorage();
  if (!storage) return;
  try {
    storage.removeItem(storageKey);
  } catch {
    // Ignore
  }
}
