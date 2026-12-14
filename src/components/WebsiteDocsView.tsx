import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  FolderOpen,
  Info,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { CrawledGuideEntry, CrawledGuidePage } from '../types/helpdesk';
import { OFFICIAL_DOCS_BASE_URL } from '../data/internalSupportGuide';
import { isSafeHttpUrl } from '../utils/validation';
import { CopyButton } from './CopyButton';

interface WebsiteDocsViewProps {
  entries: CrawledGuideEntry[];
  fetchedAt: string | null;
  loadingIndex: boolean;
  indexError: string | null;
  onRefreshIndex: () => Promise<void>;
  onAskAboutGuide: (guide: CrawledGuideEntry) => void;
}

const PINNED_CATEGORIES = [
  'Common Problems',
  'General Information',
  'Rust',
  'Rob Run',
  'Tom Clancys Rainbow Six Siege',
  'Valorant',
  'Apex Legends',
  'Fortnite',
  'Escape From Tarkov',
  'Spoofers',
  'Dayz',
  'Battlefield 6',
  'Counter Strike 2',
  'Black Ops 6',
  'Black Ops 7',
];

function categorySortOrder(a: string, b: string): number {
  const ia = PINNED_CATEGORIES.findIndex((p) => p.toLowerCase() === a.toLowerCase());
  const ib = PINNED_CATEGORIES.findIndex((p) => p.toLowerCase() === b.toLowerCase());
  if (ia !== -1 && ib !== -1) return ia - ib;
  if (ia !== -1) return -1;
  if (ib !== -1) return 1;
  return a.localeCompare(b);
}

export function WebsiteDocsView({
  entries,
  fetchedAt,
  loadingIndex,
  indexError,
  onRefreshIndex,
  onAskAboutGuide,
}: WebsiteDocsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    'Common Problems': true,
    Rust: true,
    'Rob Run': true,
    'Tom Clancys Rainbow Six Siege': true,
  });
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<CrawledGuidePage | null>(null);
  const [loadingPage, setLoadingPage] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const e of entries) {
      counts.set(e.category, (counts.get(e.category) || 0) + 1);
    }
    const sorted = Array.from(counts.keys()).sort(categorySortOrder);
    return sorted.map((name) => ({ name, count: counts.get(name) || 0 }));
  }, [entries]);

  const filteredGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map = new Map<string, CrawledGuideEntry[]>();

    for (const e of entries) {
      if (selectedCategory !== 'All' && e.category !== selectedCategory) continue;
      if (
        q &&
        !e.title.toLowerCase().includes(q) &&
        !e.category.toLowerCase().includes(q) &&
        !e.slug.toLowerCase().includes(q)
      ) {
        continue;
      }
      const list = map.get(e.category) || [];
      list.push(e);
      map.set(e.category, list);
    }

    return Array.from(map.entries())
      .sort(([catA], [catB]) => categorySortOrder(catA, catB))
      .map(([category, items]) => ({
        category,
        items: items.sort((a, b) => a.title.localeCompare(b.title)),
      }));
  }, [entries, searchQuery, selectedCategory]);

  const totalMatchingCount = useMemo(
    () => filteredGroups.reduce((sum, g) => sum + g.items.length, 0),
    [filteredGroups]
  );

  // Select first visible entry automatically once index loads
  useEffect(() => {
    if (!selectedUrl && filteredGroups.length > 0 && filteredGroups[0].items.length > 0) {
      setSelectedUrl(filteredGroups[0].items[0].url);
    }
  }, [filteredGroups, selectedUrl]);

  useEffect(() => {
    if (!selectedUrl) return;
    let cancelled = false;
    setLoadingPage(true);
    setPageError(null);

    fetch(`/api/guides/page?url=${encodeURIComponent(selectedUrl)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to load guide page.');
        return data as CrawledGuidePage;
      })
      .then((page) => {
        if (!cancelled) {
          setActivePage(page);
          setLoadingPage(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPageError(err instanceof Error ? err.message : 'Unable to fetch guide page.');
          setActivePage(null);
          setLoadingPage(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedUrl]);

  const selectedEntry = useMemo(
    () => entries.find((e) => e.url === selectedUrl) || null,
    [entries, selectedUrl]
  );

  const toggleGroup = (category: string) => {
    setExpandedGroups((prev) => ({ ...prev, [category]: !prev[category] }));
  };

  const handleCategoryChange = (nextCategory: string) => {
    setSelectedCategory(nextCategory);
    if (nextCategory !== 'All') {
      setExpandedGroups((prev) => ({ ...prev, [nextCategory]: true }));
    }
  };

  const quickFilterGames = useMemo(() => {
    const quickNames = ['Common Problems', 'Rust', 'Rob Run', 'Tom Clancys Rainbow Six Siege', 'Valorant', 'Apex Legends', 'Spoofers'];
    return quickNames.filter((name) => categories.some((c) => c.name === name));
  }, [categories]);

  const isSearchingOrFiltered = searchQuery.trim().length > 0 || selectedCategory !== 'All';

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Top Directory Controls */}
      <div className="shrink-0 px-5 py-4 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Priority 4 Knowledge Source · Organized by Game & Software ·{' '}
              <span className="font-mono tabular-nums">{entries.length}</span> guides across{' '}
              <span className="font-mono tabular-nums">{categories.length}</span> categories
            </p>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 font-display">
              Official Website Support Guides
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={loadingIndex}
              onClick={() => void onRefreshIndex()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingIndex ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh Crawl</span>
            </button>
            <a
              href={OFFICIAL_DOCS_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open Site</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Search + Full Category Dropdown + Quick Game Jump Buttons */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="docs-search" className="sr-only">
              Search crawled website guides
            </label>
            <input
              id="docs-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search software (Motion, Cobra, Kenzo, dControl, VBS)..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="sm:w-64 shrink-0">
            <label htmlFor="docs-category-select" className="sr-only">
              Filter by game or category
            </label>
            <select
              id="docs-category-select"
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
            >
              <option value="All">All Games & Categories ({entries.length})</option>
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name} ({cat.count})
                </option>
              ))}
            </select>
          </div>

          {quickFilterGames.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5" role="tablist" aria-label="Quick game filters">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'All'}
                onClick={() => handleCategoryChange('All')}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-slate-900 text-white dark:bg-sky-600'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                All
              </button>
              {quickFilterGames.map((game) => {
                const shortLabel = game === 'Tom Clancys Rainbow Six Siege' ? 'R6 Siege' : game;
                return (
                  <button
                    key={game}
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === game}
                    onClick={() => handleCategoryChange(game)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedCategory === game
                        ? 'bg-slate-900 text-white dark:bg-sky-600'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Split Grouped Directory + Formatted Live Reader */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left Grouped Game -> Software Directory */}
        <aside
          aria-label="Games and software guide directory"
          className="lg:w-80 xl:w-96 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950 overflow-y-auto max-h-72 lg:max-h-none"
        >
          {indexError ? (
            <div className="p-5 text-sm text-rose-700 dark:text-rose-400 space-y-2">
              <div className="flex items-center gap-2 font-semibold">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Crawl unavailable</span>
              </div>
              <p className="text-xs leading-relaxed">{indexError}</p>
            </div>
          ) : loadingIndex && entries.length === 0 ? (
            <div className="p-6 flex items-center gap-2.5 text-sm text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" aria-hidden="true" />
              <span>Indexing guide.cheatvault.net...</span>
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="p-6 text-sm text-slate-500 space-y-2">
              <p>No software guides match &ldquo;{searchQuery}&rdquo;.</p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                }}
                className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200/80 dark:divide-slate-800" data-testid="crawled-docs-list">
              <div className="px-4 py-2 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between bg-slate-100/70 dark:bg-slate-900/60">
                <span>
                  Showing <strong className="font-mono tabular-nums text-slate-700 dark:text-slate-200">{totalMatchingCount}</strong> software guides
                </span>
                <span className="font-mono tabular-nums">{filteredGroups.length} games</span>
              </div>

              {filteredGroups.map((group) => {
                const isExpanded =
                  isSearchingOrFiltered ||
                  Boolean(expandedGroups[group.category]) ||
                  group.items.some((it) => it.url === selectedUrl);

                return (
                  <div key={group.category}>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => toggleGroup(group.category)}
                      className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-white/70 dark:hover:bg-slate-900/60 transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        )}
                        <FolderOpen className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400 shrink-0" aria-hidden="true" />
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate font-display">
                          {group.category}
                        </span>
                      </span>
                      <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                        {group.items.length}
                      </span>
                    </button>

                    {isExpanded && (
                      <ul className="bg-white/50 dark:bg-slate-950/60 border-t border-slate-200/50 dark:border-slate-800/60 divide-y divide-slate-100 dark:divide-slate-900">
                        {group.items.map((entry) => {
                          const isSelected = entry.url === selectedUrl;
                          return (
                            <li key={entry.url}>
                              <button
                                type="button"
                                onClick={() => setSelectedUrl(entry.url)}
                                className={`w-full text-left pl-9 pr-4 py-2.5 transition-colors cursor-pointer flex items-baseline justify-between gap-2 ${
                                  isSelected
                                    ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200 font-semibold'
                                    : 'text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900/70'
                                }`}
                              >
                                <span className="text-xs leading-snug truncate">{entry.title}</span>
                                {entry.lastmod && (
                                  <span className="text-[10px] font-mono tabular-nums text-slate-400 shrink-0">
                                    {entry.lastmod}
                                  </span>
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* Right Formatted Live Article Reader */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-900 p-5 sm:p-8">
          {loadingPage ? (
            <div className="flex items-center gap-2.5 text-sm text-slate-500 py-8">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" aria-hidden="true" />
              <span>Loading formatted software guide...</span>
            </div>
          ) : pageError ? (
            <div className="rounded-xl p-5 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 space-y-2 max-w-xl">
              <p className="text-sm font-semibold text-rose-800 dark:text-rose-300">
                Could not parse guide page
              </p>
              <p className="text-xs text-rose-700 dark:text-rose-400">{pageError}</p>
            </div>
          ) : activePage ? (
            <article className="max-w-3xl space-y-6" data-testid="crawled-doc-reader">
              {/* Guide Header */}
              <header className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1.5 min-w-0 flex-1">
                  <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                    {activePage.category}
                    {activePage.lastmod ? ` · Updated ${activePage.lastmod}` : ''}
                    {fetchedAt ? ' · Live guide' : ''}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 font-display">
                    {activePage.title}
                  </h2>
                  {isSafeHttpUrl(activePage.url) && (
                    <a
                      href={activePage.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono text-slate-500 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-400 hover:underline break-all"
                    >
                      <span>{activePage.url}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <CopyButton
                    text={`${activePage.title} (${activePage.url})\n\n${activePage.plainText}`}
                    label="Copy Guide"
                    ariaLabel={`Copy text of ${activePage.title}`}
                    variant="subtle"
                  />
                  {selectedEntry && (
                    <button
                      type="button"
                      onClick={() => onAskAboutGuide(selectedEntry)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Ask AI about this guide</span>
                    </button>
                  )}
                </div>
              </header>

              {/* Section Jump Bar when guide has multiple sections */}
              {activePage.sections.length > 2 && (
                <nav
                  aria-label="Guide sections"
                  className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-100 dark:border-slate-800/80"
                >
                  <span className="text-xs text-slate-400 mr-1">Jump to:</span>
                  {activePage.sections.map((sec, idx) => (
                    <a
                      key={idx}
                      href={`#guide-sec-${idx}`}
                      className="px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 bg-slate-100/80 dark:bg-slate-800/70 hover:bg-sky-50 hover:text-sky-800 dark:hover:bg-sky-950/60 dark:hover:text-sky-300 transition-colors whitespace-nowrap"
                    >
                      {idx === 0 ? 'Overview' : sec.heading}
                    </a>
                  ))}
                </nav>
              )}

              {/* Structured Sections */}
              <div className="space-y-6">
                {activePage.sections.length > 0 ? (
                  activePage.sections.map((section, idx) => {
                    const blocks = section.blocks && section.blocks.length > 0 ? section.blocks : null;
                    const safeLinks = (section.links || []).filter((l) => isSafeHttpUrl(l.href));

                    return (
                      <section
                        key={idx}
                        id={`guide-sec-${idx}`}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 p-5 space-y-3.5"
                      >
                        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-slate-800/80">
                          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                            {idx === 0 && section.heading === activePage.title
                              ? 'Overview'
                              : section.heading}
                          </h3>
                          <span className="text-[11px] font-mono tabular-nums text-slate-400">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                        </div>

                        {blocks ? (
                          <div className="space-y-3">
                            {blocks.map((blk, bIdx) => {
                              if (blk.type === 'paragraph' && blk.text) {
                                return (
                                  <p
                                    key={bIdx}
                                    className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                                  >
                                    {blk.text}
                                  </p>
                                );
                              }
                              if (blk.type === 'callout' && blk.text) {
                                const toneClass =
                                  blk.tone === 'danger'
                                    ? 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-900/70 text-rose-900 dark:text-rose-200'
                                    : blk.tone === 'warning'
                                      ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900/70 text-amber-900 dark:text-amber-200'
                                      : 'bg-sky-50 dark:bg-sky-950/30 border-sky-200 dark:border-sky-900/70 text-sky-900 dark:text-sky-200';
                                return (
                                  <div
                                    key={bIdx}
                                    className={`rounded-lg border p-3.5 flex items-start gap-2.5 text-xs leading-relaxed ${toneClass}`}
                                  >
                                    <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                                    <span>{blk.text}</span>
                                  </div>
                                );
                              }
                              if (blk.type === 'ordered_list' && blk.items && blk.items.length > 0) {
                                return (
                                  <ol key={bIdx} className="space-y-2 text-sm text-slate-800 dark:text-slate-200">
                                    {blk.items.map((item, iIdx) => (
                                      <li key={iIdx} className="flex items-start gap-3 leading-relaxed">
                                        <span className="mt-0.5 text-xs font-mono tabular-nums font-semibold text-sky-700 dark:text-sky-400 shrink-0 w-5">
                                          {iIdx + 1}.
                                        </span>
                                        <span className="min-w-0">{item}</span>
                                      </li>
                                    ))}
                                  </ol>
                                );
                              }
                              if (blk.type === 'unordered_list' && blk.items && blk.items.length > 0) {
                                return (
                                  <ul
                                    key={bIdx}
                                    className="list-disc list-outside pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300"
                                  >
                                    {blk.items.map((item, iIdx) => (
                                      <li key={iIdx} className="leading-relaxed">
                                        {item}
                                      </li>
                                    ))}
                                  </ul>
                                );
                              }
                              if (blk.type === 'code' && blk.text) {
                                return (
                                  <div
                                    key={bIdx}
                                    className="rounded-lg bg-slate-950 text-slate-100 p-3.5 flex items-start justify-between gap-3"
                                  >
                                    <pre className="text-xs font-mono overflow-x-auto leading-relaxed">
                                      {blk.text}
                                    </pre>
                                    <CopyButton
                                      text={blk.text}
                                      label="Copy"
                                      ariaLabel="Copy command block"
                                      variant="subtle"
                                    />
                                  </div>
                                );
                              }
                              return null;
                            })}
                          </div>
                        ) : (
                          <>
                            {section.paragraphs.map((p, pIdx) => (
                              <p
                                key={pIdx}
                                className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                              >
                                {p}
                              </p>
                            ))}
                            {section.listItems.length > 0 && (
                              <ul className="list-disc list-outside pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                                {section.listItems.map((li, lIdx) => (
                                  <li key={lIdx} className="leading-relaxed">
                                    {li}
                                  </li>
                                ))}
                              </ul>
                            )}
                            {section.codeBlocks.map((code, cIdx) => (
                              <div
                                key={cIdx}
                                className="rounded-lg bg-slate-950 text-slate-100 p-3.5 flex items-start justify-between gap-3"
                              >
                                <pre className="text-xs font-mono overflow-x-auto leading-relaxed">
                                  {code}
                                </pre>
                                <CopyButton
                                  text={code}
                                  label="Copy"
                                  ariaLabel="Copy code block"
                                  variant="subtle"
                                />
                              </div>
                            ))}
                          </>
                        )}

                        {safeLinks.length > 0 && (
                          <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                            <span className="text-slate-500 dark:text-slate-400 font-medium">
                              Links in section:
                            </span>
                            {safeLinks.map((lnk) => (
                              <a
                                key={lnk.href}
                                href={lnk.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-sky-700 dark:text-sky-400 hover:underline font-medium"
                              >
                                <span>{lnk.label}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                              </a>
                            ))}
                          </div>
                        )}
                      </section>
                    );
                  })
                ) : (
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {activePage.plainText}
                  </p>
                )}
              </div>
            </article>
          ) : (
            <p className="text-sm text-slate-500 py-8">
              Choose a game and software on the left to read its formatted guide from guide.cheatvault.net.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
