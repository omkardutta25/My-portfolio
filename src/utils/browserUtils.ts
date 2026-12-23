export interface BrowserHistoryState {
  entries: string[];
  index: number;
}

export interface ResolvedBrowserTarget {
  url: string;
  displayUrl: string;
  isSearch: boolean;
  query?: string;
  likelyBlocksEmbed: boolean;
  externalSearchUrl?: string;
}

const KNOWN_EMBED_BLOCKERS = [
  'google.com',
  'linkedin.com',
  'instagram.com',
  'facebook.com',
  'x.com',
  'twitter.com',
  'whatsapp.com',
  'wa.me',
  'github.com',
  'reddit.com',
  'youtube.com',
  'youtu.be',
  'duckduckgo.com',
];

const BLOCKED_PROTOCOLS = /^(javascript|data|vbscript|file|blob|about):/i;

export function sanitizeHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || BLOCKED_PROTOCOLS.test(trimmed)) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function isLikelyUrl(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  if (BLOCKED_PROTOCOLS.test(trimmed)) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  // Bare domain like desimuchads.in or sub.example.com/path
  return /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?(\.[a-z]{2,})(\/.*)?$/i.test(trimmed);
}

export function hostLikelyBlocksEmbed(url: string): boolean {
  const safe = sanitizeHttpUrl(url);
  if (!safe) return true;
  try {
    const host = new URL(safe).hostname.toLowerCase();
    return KNOWN_EMBED_BLOCKERS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
  } catch {
    return true;
  }
}

export function resolveBrowserInput(rawInput: string, fallbackUrl = 'https://desimuchads.in'): ResolvedBrowserTarget {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      url: fallbackUrl,
      displayUrl: fallbackUrl,
      isSearch: false,
      likelyBlocksEmbed: hostLikelyBlocksEmbed(fallbackUrl),
    };
  }

  if (BLOCKED_PROTOCOLS.test(trimmed)) {
    return {
      url: fallbackUrl,
      displayUrl: fallbackUrl,
      isSearch: false,
      likelyBlocksEmbed: hostLikelyBlocksEmbed(fallbackUrl),
    };
  }

  if (isLikelyUrl(trimmed)) {
    const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const safe = sanitizeHttpUrl(candidate) ?? fallbackUrl;
    return {
      url: safe,
      displayUrl: safe,
      isSearch: false,
      likelyBlocksEmbed: hostLikelyBlocksEmbed(safe),
    };
  }

  // Search query: embed live Wikipedia search (frame-friendly) and also expose external Google search link
  const encoded = encodeURIComponent(trimmed);
  const searchUrl = `https://en.m.wikipedia.org/w/index.php?search=${encoded}`;
  const externalSearchUrl = `https://www.google.com/search?q=${encoded}`;
  return {
    url: searchUrl,
    displayUrl: trimmed,
    isSearch: true,
    query: trimmed,
    likelyBlocksEmbed: false,
    externalSearchUrl,
  };
}

export function formatShortHost(url: string): string {
  const safe = sanitizeHttpUrl(url);
  if (!safe) return 'Safari';
  try {
    const parsed = new URL(safe);
    if (parsed.hostname.includes('wikipedia.org') && parsed.searchParams.get('search')) {
      return parsed.searchParams.get('search') ?? 'Search';
    }
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return 'Safari';
  }
}

export function createBrowserHistory(initialUrl: string): BrowserHistoryState {
  const safe = sanitizeHttpUrl(initialUrl) ?? 'https://desimuchads.in';
  return { entries: [safe], index: 0 };
}

export function getCurrentUrl(history: BrowserHistoryState): string {
  return history.entries[history.index] ?? history.entries[0] ?? 'https://desimuchads.in';
}

export function pushBrowserHistory(history: BrowserHistoryState, url: string): BrowserHistoryState {
  const safe = sanitizeHttpUrl(url);
  if (!safe) return history;
  const current = getCurrentUrl(history);
  if (current === safe) return history;
  const nextEntries = history.entries.slice(0, history.index + 1);
  nextEntries.push(safe);
  return {
    entries: nextEntries,
    index: nextEntries.length - 1,
  };
}

export function goBrowserBack(history: BrowserHistoryState): BrowserHistoryState {
  if (history.index <= 0) return history;
  return { ...history, index: history.index - 1 };
}

export function goBrowserForward(history: BrowserHistoryState): BrowserHistoryState {
  if (history.index >= history.entries.length - 1) return history;
  return { ...history, index: history.index + 1 };
}
