import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ExternalLink,
  Globe,
  Home,
  Lock,
  Plus,
  RotateCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { COMPANY_CONFIG, SOCIAL_LINKS } from '../data/portfolioData';
import {
  BrowserHistoryState,
  createBrowserHistory,
  formatShortHost,
  getCurrentUrl,
  goBrowserBack,
  goBrowserForward,
  hostLikelyBlocksEmbed,
  pushBrowserHistory,
  resolveBrowserInput,
} from '../utils/browserUtils';

interface SafariBookmark {
  id: string;
  title: string;
  url: string;
  note: string;
}

const SAFARI_BOOKMARKS: SafariBookmark[] = [
  { id: 'home', title: 'Desi Muchads', url: COMPANY_CONFIG.links.mainSite, note: 'Company homepage — strategy, marketing, commerce & engineering.' },
  { id: 'services', title: 'Services', url: COMPANY_CONFIG.links.services, note: 'Unit economics, paid media, CRO, quick commerce & ERP systems.' },
  { id: 'about', title: 'About', url: COMPANY_CONFIG.links.about, note: 'Leadership & studio story behind Desi Muchads.' },
  { id: 'contact', title: 'Contact', url: COMPANY_CONFIG.links.contact, note: 'Book a strategy or margin audit session directly.' },
  { id: 'wiki', title: 'Wikipedia', url: 'https://en.m.wikipedia.org/wiki/Unit_economics', note: 'Live reference & fast web search inside Safari.' },
  { id: 'linkedin', title: 'LinkedIn', url: SOCIAL_LINKS.linkedin, note: 'Connect with Omkar Dutta (in/reodomkar) on LinkedIn.' },
  { id: 'instagram', title: 'Instagram', url: SOCIAL_LINKS.instagram, note: 'Follow @reodomkar on Instagram.' },
];

interface SafariTab {
  id: string;
  history: BrowserHistoryState;
  displayInput: string;
  externalSearchUrl?: string;
  reloadKey: number;
  loading: boolean;
}

function makeTab(id: string, initialUrl: string): SafariTab {
  return {
    id,
    history: createBrowserHistory(initialUrl),
    displayInput: initialUrl,
    reloadKey: 0,
    loading: !hostLikelyBlocksEmbed(initialUrl),
  };
}

let tabCounter = 1;

export function SafariBrowserApp({
  onOpenFinanceInScreen,
}: {
  onOpenFinanceInScreen: () => void;
}) {
  const [tabs, setTabs] = useState<SafariTab[]>(() => [
    makeTab('tab-1', COMPANY_CONFIG.links.mainSite),
  ]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-1');
  const [draftInput, setDraftInput] = useState<string>(COMPANY_CONFIG.links.mainSite);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];
  const currentUrl = getCurrentUrl(activeTab.history);
  const canGoBack = activeTab.history.index > 0;
  const canGoForward = activeTab.history.index < activeTab.history.entries.length - 1;
  const blockedByPolicy = hostLikelyBlocksEmbed(currentUrl);
  const matchingBookmark = SAFARI_BOOKMARKS.find(
    (b) => currentUrl.startsWith(b.url.replace(/\/$/, ''))
  );

  useEffect(() => {
    setDraftInput(activeTab.displayInput);
  }, [activeTab.id, activeTab.displayInput]);

  useEffect(() => {
    if (!activeTab.loading || blockedByPolicy) return;
    const timer = window.setTimeout(() => {
      setTabs((prev) =>
        prev.map((t) => (t.id === activeTab.id ? { ...t, loading: false } : t))
      );
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [activeTab.id, activeTab.loading, activeTab.reloadKey, blockedByPolicy]);

  const updateActiveTab = (updater: (tab: SafariTab) => SafariTab) => {
    setTabs((prev) => prev.map((t) => (t.id === activeTab.id ? updater(t) : t)));
  };

  const navigateTo = (rawInput: string) => {
    const resolved = resolveBrowserInput(rawInput, COMPANY_CONFIG.links.mainSite);
    updateActiveTab((tab) => ({
      ...tab,
      history: pushBrowserHistory(tab.history, resolved.url),
      displayInput: resolved.displayUrl,
      externalSearchUrl: resolved.externalSearchUrl,
      reloadKey: tab.reloadKey + 1,
      loading: !resolved.likelyBlocksEmbed,
    }));
    setDraftInput(resolved.displayUrl);
  };

  const handleBack = () => {
    if (!canGoBack) return;
    updateActiveTab((tab) => {
      const nextHistory = goBrowserBack(tab.history);
      const nextUrl = getCurrentUrl(nextHistory);
      return {
        ...tab,
        history: nextHistory,
        displayInput: nextUrl,
        externalSearchUrl: undefined,
        loading: !hostLikelyBlocksEmbed(nextUrl),
      };
    });
  };

  const handleForward = () => {
    if (!canGoForward) return;
    updateActiveTab((tab) => {
      const nextHistory = goBrowserForward(tab.history);
      const nextUrl = getCurrentUrl(nextHistory);
      return {
        ...tab,
        history: nextHistory,
        displayInput: nextUrl,
        externalSearchUrl: undefined,
        loading: !hostLikelyBlocksEmbed(nextUrl),
      };
    });
  };

  const handleReload = () => {
    updateActiveTab((tab) => ({
      ...tab,
      reloadKey: tab.reloadKey + 1,
      loading: !hostLikelyBlocksEmbed(getCurrentUrl(tab.history)),
    }));
  };

  const handleNewTab = () => {
    tabCounter += 1;
    const id = `tab-${tabCounter}`;
    const newTab = makeTab(id, 'https://en.m.wikipedia.org/wiki/Unit_economics');
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(id);
  };

  const handleCloseTab = (id: string) => {
    if (tabs.length <= 1) {
      navigateTo(COMPANY_CONFIG.links.mainSite);
      return;
    }
    const idx = tabs.findIndex((t) => t.id === id);
    const nextTabs = tabs.filter((t) => t.id !== id);
    setTabs(nextTabs);
    if (activeTabId === id) {
      const nextActive = nextTabs[Math.max(0, idx - 1)] ?? nextTabs[0];
      setActiveTabId(nextActive.id);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo(draftInput);
  };

  return (
    <div
      data-testid="safari-browser"
      className="flex h-full min-h-0 w-full flex-col bg-[#0B0B11] text-left"
    >
      {/* Tab Strip */}
      <div className="no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/[0.08] bg-[#0D0D14] px-2 py-1">
        {tabs.map((tab) => {
          const isCurrent = tab.id === activeTab.id;
          const label = formatShortHost(getCurrentUrl(tab.history));
          return (
            <div
              key={tab.id}
              className={`group flex min-w-[92px] max-w-[160px] shrink-0 items-center gap-1.5 rounded-lg border px-2 py-1 text-[10px] transition-colors ${
                isCurrent
                  ? 'border-white/18 bg-white/[0.11] text-white'
                  : 'border-transparent bg-white/[0.03] text-[#A1A1AA] hover:bg-white/[0.07] hover:text-white'
              }`}
            >
              <button
                type="button"
                data-no-sheen="true"
                onClick={() => setActiveTabId(tab.id)}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 text-left"
              >
                <Globe className="h-2.5 w-2.5 shrink-0 text-[#38BDF8]" />
                <span className="truncate font-medium">{label}</span>
              </button>
              <button
                type="button"
                data-no-sheen="true"
                aria-label={`Close tab ${label}`}
                onClick={() => handleCloseTab(tab.id)}
                className="cursor-pointer rounded p-0.5 text-[#71717A] hover:bg-white/12 hover:text-white"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          );
        })}

        <button
          type="button"
          data-no-sheen="true"
          data-testid="safari-new-tab"
          aria-label="Open new Safari tab"
          onClick={handleNewTab}
          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#A1A1AA] hover:bg-white/10 hover:text-white"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Navigation & Address/Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 items-center gap-1.5 border-b border-white/[0.08] bg-white/[0.03] px-2 py-1.5 sm:px-2.5"
      >
        <button
          type="button"
          data-no-sheen="true"
          data-testid="safari-back"
          aria-label="Go back"
          disabled={!canGoBack}
          onClick={handleBack}
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#D4D4D8] hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          data-no-sheen="true"
          data-testid="safari-forward"
          aria-label="Go forward"
          disabled={!canGoForward}
          onClick={handleForward}
          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#D4D4D8] hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          data-no-sheen="true"
          aria-label="Reload page"
          onClick={handleReload}
          className="hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#D4D4D8] hover:bg-white/10 hover:text-white sm:inline-flex"
        >
          <RotateCw className={`h-3 w-3 ${activeTab.loading ? 'animate-spin text-[#38BDF8]' : ''}`} />
        </button>
        <button
          type="button"
          data-no-sheen="true"
          aria-label="Safari home"
          onClick={() => navigateTo(COMPANY_CONFIG.links.mainSite)}
          className="hidden h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#D4D4D8] hover:bg-white/10 hover:text-white sm:inline-flex"
        >
          <Home className="h-3 w-3" />
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#09090B]/85 px-2.5 py-1 focus-within:border-[#38BDF8]/70">
          {currentUrl.startsWith('https://') ? (
            <Lock className="h-3 w-3 shrink-0 text-[#38BDF8]" aria-hidden="true" />
          ) : (
            <Search className="h-3 w-3 shrink-0 text-[#A1A1AA]" aria-hidden="true" />
          )}
          <input
            type="text"
            value={draftInput}
            data-testid="safari-address-input"
            aria-label="Search or enter website name"
            onChange={(e) => setDraftInput(e.target.value)}
            onFocus={(e) => e.currentTarget.select()}
            placeholder="Search or enter website (e.g. desimuchads.in)"
            className="min-w-0 flex-1 bg-transparent font-mono text-[10.5px] text-white placeholder:text-[#71717A] focus:outline-none"
          />
          <button
            type="submit"
            data-no-sheen="true"
            data-testid="safari-go"
            className="shrink-0 cursor-pointer rounded-md bg-[#38BDF8]/20 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#38BDF8] hover:bg-[#38BDF8]/30 hover:text-white"
          >
            Go
          </button>
        </div>

        <a
          href={currentUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open current website in new browser tab"
          title="Open in new tab"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#D4D4D8] hover:bg-white/10 hover:text-white"
        >
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </form>

      {/* Bookmarks Bar */}
      <div className="no-scrollbar flex shrink-0 items-center gap-1 overflow-x-auto border-b border-white/[0.06] bg-[#0D0D14]/80 px-2 py-1">
        {SAFARI_BOOKMARKS.map((bm) => {
          const active = currentUrl.replace(/\/$/, '') === bm.url.replace(/\/$/, '');
          return (
            <button
              key={bm.id}
              type="button"
              data-no-sheen="true"
              onClick={() => navigateTo(bm.url)}
              className={`shrink-0 cursor-pointer rounded-md px-2 py-0.5 text-[10px] font-medium transition-colors ${
                active ? 'bg-white/16 text-white' : 'text-[#A1A1AA] hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {bm.title}
            </button>
          );
        })}
        <button
          type="button"
          data-no-sheen="true"
          onClick={onOpenFinanceInScreen}
          className="ml-auto shrink-0 cursor-pointer rounded-md border border-[#A78BFA]/35 bg-[#A78BFA]/12 px-2 py-0.5 text-[10px] font-medium text-[#DDD6FE] hover:bg-[#A78BFA]/22"
        >
          Finance App
        </button>
      </div>

      {/* Loading shimmer bar */}
      <div className="h-[2px] w-full shrink-0 overflow-hidden bg-transparent">
        {activeTab.loading && !blockedByPolicy && (
          <div className="h-full w-2/3 animate-pulse rounded-r-full bg-gradient-to-r from-[#38BDF8] via-[#A78BFA] to-[#38BDF8]" />
        )}
      </div>

      {/* Viewport: Real-time Sandboxed Iframe OR Honest Fallback Card */}
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#111118]">
        {blockedByPolicy ? (
          <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto p-5 text-center">
            <div className="max-w-sm rounded-2xl border border-white/12 bg-white/[0.04] p-5 backdrop-blur-xl">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-[#38BDF8]/15 text-[#38BDF8]">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-white">
                {matchingBookmark?.title ?? formatShortHost(currentUrl)} restricts embedded viewing
              </h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-[#A1A1AA]">
                {matchingBookmark?.note ??
                  'This website blocks inline iframe previews using browser security headers. Open it directly in a new tab for the live full experience.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#09090B] hover:bg-[#E4E4E7]"
                >
                  <span>Open Live Site</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  data-no-sheen="true"
                  onClick={() => navigateTo(COMPANY_CONFIG.links.mainSite)}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs text-white hover:bg-white/10"
                >
                  <span>Desi Muchads</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <iframe
            key={`${activeTab.id}-${activeTab.reloadKey}-${currentUrl}`}
            data-testid="safari-iframe"
            title={`Safari browser preview: ${formatShortHost(currentUrl)}`}
            src={currentUrl}
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            referrerPolicy="no-referrer-when-downgrade"
            onLoad={() => {
              setTabs((prev) =>
                prev.map((t) => (t.id === activeTab.id ? { ...t, loading: false } : t))
              );
            }}
            className="h-full w-full flex-1 border-0 bg-white"
          />
        )}

        {/* Compact Helper Footer */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/[0.08] bg-[#0B0B11]/96 px-2.5 py-1 text-[10px] text-[#A1A1AA]">
          <span className="truncate font-mono">
            {blockedByPolicy
              ? 'External preview protected'
              : activeTab.loading
                ? 'Loading live website…'
                : formatShortHost(currentUrl)}
          </span>
          <div className="flex shrink-0 items-center gap-2">
            {activeTab.externalSearchUrl && (
              <a
                href={activeTab.externalSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#C4B5FD] hover:text-white"
              >
                <span>Google</span>
                <ArrowUpRight className="h-2.5 w-2.5" />
              </a>
            )}
            <a
              href={currentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[#38BDF8] hover:text-white"
            >
              <span>Open externally</span>
              <ArrowUpRight className="h-2.5 w-2.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
