export type MacAppId =
  | 'audit'
  | 'finance'
  | 'resume'
  | 'calc'
  | 'finder'
  | 'safari'
  | 'calendar'
  | 'notes'
  | 'mail'
  | 'terminal'
  | 'settings';

export interface MacAppMeta {
  id: MacAppId;
  title: string;
  shortTitle: string;
  description: string;
  accent: string;
}

export type DeviceKind = 'mac' | 'ipad' | 'iphone';

export function detectDeviceKind(
  width: number,
  userAgent = '',
  maxTouchPoints = 0
): DeviceKind {
  const ua = userAgent.toLowerCase();
  // Explicit mobile phone widths always show iPhone
  if (width < 640) return 'iphone';
  // Explicit mobile phone user-agents on landscape or compact screens
  const isPhoneUA = /iphone|ipod|android.*mobile|windows phone/.test(ua);
  if (isPhoneUA && width < 920) return 'iphone';
  // Tablet detection: viewport width 640-1023, explicit tablet UA, or iPadOS desktop-mode UA (Macintosh + multi-touch)
  const isTabletUA =
    /ipad|tablet|playbook|silk|kindle/.test(ua) ||
    (/android/.test(ua) && !/mobile/.test(ua)) ||
    (/macintosh/.test(ua) && maxTouchPoints > 1);
  if (isTabletUA || width < 1024) return 'ipad';
  return 'mac';
}

export interface MacWindowState {
  id: MacAppId;
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  x: number;
  y: number;
  z: number;
  widthPct?: number;
  heightPct?: number;
}

export type MacWallpaperId = 'obsidian' | 'violet' | 'horizon' | 'graphite';
export type MacAccentId = 'violet' | 'sky' | 'rose' | 'amber';

export const MAC_ACCENTS: Record<MacAccentId, { id: MacAccentId; label: string; hex: string }> = {
  violet: { id: 'violet', label: 'Violet', hex: '#A78BFA' },
  sky: { id: 'sky', label: 'Sky', hex: '#38BDF8' },
  rose: { id: 'rose', label: 'Rose', hex: '#FB7185' },
  amber: { id: 'amber', label: 'Amber', hex: '#FBBF24' },
};

export const MAC_APPS: MacAppMeta[] = [
  {
    id: 'audit',
    title: 'Strategy & Margin Audit',
    shortTitle: 'Audit',
    description: 'Book a profit-aligned strategy review with Desi Muchads',
    accent: '#A78BFA',
  },
  {
    id: 'finance',
    title: 'Finance Suite & Checkup',
    shortTitle: 'Finance',
    description: 'In-screen 360° health checkup, calculators & downloadable reports',
    accent: '#38BDF8',
  },
  {
    id: 'resume',
    title: 'Resume & Achievements',
    shortTitle: 'Resume',
    description: 'Omkar Dutta executive CV, experience, education & honors',
    accent: '#C084FC',
  },
  {
    id: 'calc',
    title: 'Margin Calculator',
    shortTitle: 'Margins',
    description: 'Quick unit-economics margin & break-even ROAS check',
    accent: '#38BDF8',
  },
  {
    id: 'finder',
    title: 'Finder — Desi Muchads',
    shortTitle: 'Finder',
    description: 'Browse studio folders, documents, and services',
    accent: '#C084FC',
  },
  {
    id: 'safari',
    title: 'Safari',
    shortTitle: 'Safari',
    description: 'Quick-browse Desi Muchads & social profiles',
    accent: '#38BDF8',
  },
  {
    id: 'calendar',
    title: 'Calendar',
    shortTitle: 'Calendar',
    description: 'Monthly schedule with live festival highlights',
    accent: '#FB7185',
  },
  {
    id: 'notes',
    title: 'Notes',
    shortTitle: 'Notes',
    description: 'Interactive audit checklist and editable scratchpad',
    accent: '#FBBF24',
  },
  {
    id: 'mail',
    title: 'Mail',
    shortTitle: 'Mail',
    description: 'Direct email addresses for Omkar Dutta',
    accent: '#FB7185',
  },
  {
    id: 'terminal',
    title: 'Terminal',
    shortTitle: 'Terminal',
    description: 'Interactive studio command shell',
    accent: '#E4E4E7',
  },
  {
    id: 'settings',
    title: 'System Settings',
    shortTitle: 'Settings',
    description: 'Wallpaper, brightness, accent color & dock options',
    accent: '#A1A1AA',
  },
];

export const MAC_WALLPAPERS: Record<
  MacWallpaperId,
  { id: MacWallpaperId; label: string; style: string }
> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian Silk',
    style:
      'radial-gradient(ellipse 90% 70% at 22% 18%, rgba(56,189,248,0.24), transparent 60%), radial-gradient(ellipse 85% 65% at 78% 72%, rgba(167,139,250,0.3), transparent 62%), radial-gradient(ellipse 65% 50% at 52% 48%, rgba(192,132,252,0.12), transparent 70%), linear-gradient(155deg, #0D0E14 0%, #11101C 48%, #09090D 100%)',
  },
  violet: {
    id: 'violet',
    label: 'Midnight Violet',
    style:
      'radial-gradient(ellipse 80% 70% at 72% 20%, rgba(192,132,252,0.38), transparent 58%), radial-gradient(ellipse 75% 65% at 20% 82%, rgba(124,58,237,0.3), transparent 62%), linear-gradient(145deg, #161026 0%, #0E0B1A 52%, #09080E 100%)',
  },
  horizon: {
    id: 'horizon',
    label: 'Cool Horizon',
    style:
      'radial-gradient(ellipse 95% 60% at 50% 100%, rgba(56,189,248,0.28), transparent 60%), radial-gradient(ellipse 70% 55% at 20% 22%, rgba(167,139,250,0.2), transparent 60%), linear-gradient(180deg, #0A0D14 0%, #101624 56%, #0B0D12 100%)',
  },
  graphite: {
    id: 'graphite',
    label: 'Studio Graphite',
    style:
      'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,255,255,0.1), transparent 60%), linear-gradient(160deg, #1A1A20 0%, #101014 55%, #09090B 100%)',
  },
};

export function createInitialMacWindows(): Record<MacAppId, MacWindowState> {
  return {
    audit: { id: 'audit', open: true, minimized: false, maximized: false, x: 3, y: 3, z: 20 },
    finance: { id: 'finance', open: false, minimized: false, maximized: false, x: 4, y: 3, z: 21 },
    resume: { id: 'resume', open: false, minimized: false, maximized: false, x: 6, y: 4, z: 22 },
    calc: { id: 'calc', open: false, minimized: false, maximized: false, x: 11, y: 7, z: 12 },
    finder: { id: 'finder', open: false, minimized: false, maximized: false, x: 8, y: 8, z: 13 },
    safari: { id: 'safari', open: false, minimized: false, maximized: false, x: 6, y: 6, z: 14 },
    calendar: { id: 'calendar', open: false, minimized: false, maximized: false, x: 14, y: 7, z: 15 },
    notes: { id: 'notes', open: false, minimized: false, maximized: false, x: 16, y: 8, z: 16 },
    mail: { id: 'mail', open: false, minimized: false, maximized: false, x: 12, y: 10, z: 17 },
    terminal: { id: 'terminal', open: false, minimized: false, maximized: false, x: 15, y: 9, z: 18 },
    settings: { id: 'settings', open: false, minimized: false, maximized: false, x: 10, y: 7, z: 19 },
  };
}

export function getMaxZ(windows: Record<MacAppId, MacWindowState>): number {
  return Object.values(windows).reduce((max, w) => (w.z > max ? w.z : max), 10);
}

export function focusMacApp(
  windows: Record<MacAppId, MacWindowState>,
  id: MacAppId
): Record<MacAppId, MacWindowState> {
  const nextZ = getMaxZ(windows) + 1;
  return {
    ...windows,
    [id]: { ...windows[id], z: nextZ },
  };
}

export function openMacApp(
  windows: Record<MacAppId, MacWindowState>,
  id: MacAppId
): Record<MacAppId, MacWindowState> {
  const nextZ = getMaxZ(windows) + 1;
  return {
    ...windows,
    [id]: { ...windows[id], open: true, minimized: false, z: nextZ },
  };
}

export function closeMacApp(
  windows: Record<MacAppId, MacWindowState>,
  id: MacAppId
): Record<MacAppId, MacWindowState> {
  return {
    ...windows,
    [id]: { ...windows[id], open: false, minimized: false, maximized: false },
  };
}

export function minimizeMacApp(
  windows: Record<MacAppId, MacWindowState>,
  id: MacAppId
): Record<MacAppId, MacWindowState> {
  return {
    ...windows,
    [id]: { ...windows[id], minimized: true, maximized: false },
  };
}

export function toggleMaximizeMacApp(
  windows: Record<MacAppId, MacWindowState>,
  id: MacAppId
): Record<MacAppId, MacWindowState> {
  const nextZ = getMaxZ(windows) + 1;
  return {
    ...windows,
    [id]: { ...windows[id], open: true, minimized: false, maximized: !windows[id].maximized, z: nextZ },
  };
}

export function moveMacWindow(
  windows: Record<MacAppId, MacWindowState>,
  id: MacAppId,
  xPct: number,
  yPct: number
): Record<MacAppId, MacWindowState> {
  const win = windows[id];
  const widthPct = win.widthPct ?? (id === 'audit' || id === 'finance' || id === 'resume' ? 77 : 62);
  const heightPct = win.heightPct ?? (id === 'finance' || id === 'resume' ? 86 : 74);
  const maxX = Math.max(0, 100 - widthPct);
  const maxY = Math.max(0, 100 - heightPct);
  const clampedX = Math.max(0, Math.min(maxX, xPct));
  const clampedY = Math.max(0, Math.min(maxY, yPct));
  return {
    ...windows,
    [id]: { ...win, x: clampedX, y: clampedY },
  };
}

export type ResizeEdge = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

export interface WindowRect {
  x: number;
  y: number;
  widthPct: number;
  heightPct: number;
}

export function clampWindowRect(
  rect: WindowRect,
  minWidthPct = 34,
  minHeightPct = 36
): WindowRect {
  const widthPct = Math.max(minWidthPct, Math.min(100, rect.widthPct));
  const heightPct = Math.max(minHeightPct, Math.min(100, rect.heightPct));
  const x = Math.max(0, Math.min(100 - widthPct, rect.x));
  const y = Math.max(0, Math.min(100 - heightPct, rect.y));
  return {
    x: Number(x.toFixed(2)),
    y: Number(y.toFixed(2)),
    widthPct: Number(widthPct.toFixed(2)),
    heightPct: Number(heightPct.toFixed(2)),
  };
}

export function computeResizedRect(
  origin: WindowRect,
  edge: ResizeEdge,
  deltaXPct: number,
  deltaYPct: number,
  minWidthPct = 34,
  minHeightPct = 36
): WindowRect {
  let { x, y, widthPct, heightPct } = origin;
  const right = origin.x + origin.widthPct;
  const bottom = origin.y + origin.heightPct;

  if (edge.includes('e')) {
    widthPct = Math.max(minWidthPct, Math.min(100 - origin.x, origin.widthPct + deltaXPct));
  }
  if (edge.includes('s')) {
    heightPct = Math.max(minHeightPct, Math.min(100 - origin.y, origin.heightPct + deltaYPct));
  }
  if (edge.includes('w')) {
    const nextX = Math.max(0, Math.min(right - minWidthPct, origin.x + deltaXPct));
    x = nextX;
    widthPct = right - nextX;
  }
  if (edge.includes('n')) {
    const nextY = Math.max(0, Math.min(bottom - minHeightPct, origin.y + deltaYPct));
    y = nextY;
    heightPct = bottom - nextY;
  }

  return clampWindowRect({ x, y, widthPct, heightPct }, minWidthPct, minHeightPct);
}

export function resizeMacWindow(
  windows: Record<MacAppId, MacWindowState>,
  id: MacAppId,
  origin: WindowRect,
  edge: ResizeEdge,
  deltaXPct: number,
  deltaYPct: number
): Record<MacAppId, MacWindowState> {
  const nextRect = computeResizedRect(origin, edge, deltaXPct, deltaYPct, 34, 36);
  return {
    ...windows,
    [id]: {
      ...windows[id],
      open: true,
      minimized: false,
      maximized: false,
      x: nextRect.x,
      y: nextRect.y,
      widthPct: nextRect.widthPct,
      heightPct: nextRect.heightPct,
    },
  };
}

export function tileMacWindow(
  windows: Record<MacAppId, MacWindowState>,
  id: MacAppId,
  placement: 'left' | 'right' | 'center'
): Record<MacAppId, MacWindowState> {
  const nextZ = getMaxZ(windows) + 1;
  if (placement === 'left') {
    return {
      ...windows,
      [id]: {
        ...windows[id],
        open: true,
        minimized: false,
        maximized: false,
        x: 0.5,
        y: 1,
        widthPct: 49,
        heightPct: 97,
        z: nextZ,
      },
    };
  }
  if (placement === 'right') {
    return {
      ...windows,
      [id]: {
        ...windows[id],
        open: true,
        minimized: false,
        maximized: false,
        x: 50.5,
        y: 1,
        widthPct: 49,
        heightPct: 97,
        z: nextZ,
      },
    };
  }
  return {
    ...windows,
    [id]: {
      ...windows[id],
      open: true,
      minimized: false,
      maximized: false,
      x: 10,
      y: 4,
      widthPct: 76,
      heightPct: 88,
      z: nextZ,
    },
  };
}

export function minimizeAllMacApps(
  windows: Record<MacAppId, MacWindowState>
): Record<MacAppId, MacWindowState> {
  const next = { ...windows };
  for (const key of Object.keys(next) as MacAppId[]) {
    if (next[key].open) {
      next[key] = { ...next[key], minimized: true, maximized: false };
    }
  }
  return next;
}

export function restoreAllMacApps(
  windows: Record<MacAppId, MacWindowState>
): Record<MacAppId, MacWindowState> {
  const next = { ...windows };
  for (const key of Object.keys(next) as MacAppId[]) {
    if (next[key].open) {
      next[key] = { ...next[key], minimized: false };
    }
  }
  return next;
}

export function getActiveAppId(windows: Record<MacAppId, MacWindowState>): MacAppId | null {
  const visible = Object.values(windows).filter((w) => w.open && !w.minimized);
  if (visible.length === 0) return null;
  visible.sort((a, b) => b.z - a.z);
  return visible[0].id;
}

export function filterSpotlightApps(query: string): MacAppMeta[] {
  const q = query.trim().toLowerCase();
  if (!q) return MAC_APPS;
  return MAC_APPS.filter(
    (app) =>
      app.title.toLowerCase().includes(q) ||
      app.shortTitle.toLowerCase().includes(q) ||
      app.description.toLowerCase().includes(q)
  );
}

export interface TerminalCommandResult {
  clear?: boolean;
  openApp?: MacAppId;
  navigateFinance?: boolean;
  lines: string[];
}

export function runTerminalCommand(rawInput: string): TerminalCommandResult {
  const cmd = rawInput.trim().toLowerCase();
  if (!cmd) return { lines: [] };

  switch (cmd) {
    case 'help':
      return {
        lines: [
          'Available commands:',
          '  whoami      — Executive summary',
          '  neofetch    — Studio Display & OS specs',
          '  services    — Core Desi Muchads disciplines',
          '  finance     — Open Finance Suite & Checkup in-screen',
          '  resume      — Open Resume & Achievements in-screen',
          '  email       — Direct email addresses',
          '  ls          — List available OS apps',
          '  open <app>  — Launch audit, finance, resume, calc, finder, safari, calendar, notes, mail, settings',
          '  date        — Local system date',
          '  clear       — Clear terminal history',
        ],
      };
    case 'neofetch':
      return {
        lines: [
          'Omkar@StudioDisplay',
          '-------------------',
          'Display:   27" 5K Retina Aluminum',
          'OS:        Desi Muchads StudioOS 15',
          'Role:      Co-founder & CFO',
          'Focus:     Margin · Growth · Systems',
          'Apps:      11 Interactive Native Tools',
        ],
      };
    case 'finance':
      return {
        openApp: 'finance',
        lines: ['Opening Finance Suite & Checkup inside StudioOS...'],
      };
    case 'resume':
      return {
        openApp: 'resume',
        lines: ['Opening Resume & Achievements inside StudioOS...'],
      };
    case 'whoami':
      return {
        lines: [
          'Omkar Dutta — Co-founder & CFO, Desi Muchads',
          'Focus: Unit economics, profitable paid ads, & digital systems',
          'Locations: Bengaluru (HQ) · New Delhi · Mumbai',
        ],
      };
    case 'services':
      return {
        lines: [
          '01. Unit Economics & Margin Auditing',
          '02. Paid Ads (Meta & Google Ads)',
          '03. Social Media Management',
          '04. Websites, Custom ERP & Technical SEO',
          '05. Branding, Packaging & Quick Commerce',
        ],
      };
    case 'email':
    case 'contact':
      return {
        lines: [
          'omkardutta25@gmail.com',
          'omkardesimuchads@gmail.com',
          'WhatsApp: +91 70020 82831',
        ],
      };
    case 'ls':
      return {
        lines: ['Audit.app  Finance.app  Resume.app  Margins.app  Finder.app  Safari.app  Calendar.app  Notes.app  Mail.app  Terminal.app  Settings.app'],
      };
    case 'date':
      return {
        lines: [new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })],
      };
    case 'clear':
      return { clear: true, lines: [] };
    default: {
      if (cmd.startsWith('open ')) {
        const target = cmd.slice(5).trim().replace(/\.app$/, '');
        const match = MAC_APPS.find(
          (a) => a.id === target || a.shortTitle.toLowerCase() === target
        );
        if (match) {
          return { openApp: match.id, lines: [`Opening ${match.title}...`] };
        }
        return { lines: [`App not found: "${target}". Type "ls" to see installed apps.`] };
      }
      return {
        lines: [`Command not found: ${rawInput.trim()}. Type "help" for available commands.`],
      };
    }
  }
}
