import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { CrawledGuideEntry, CrawledGuidePage } from '../types/helpdesk';
import { OFFICIAL_DOCS_BASE_URL } from '../data/internalSupportGuide';
import { isSafeHttpUrl } from '../utils/validation';

interface WebsiteDocsViewProps {
  entries: CrawledGuideEntry[];
  fetchedAt: string | null;
  loadingIndex: boolean;
  indexError: string | null;
  onRefreshIndex: () => Promise<void>;
  onAskAboutGuide: (guide: CrawledGuideEntry) => void;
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
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);
  const [activePage, setActivePage] = useState<CrawledGuidePage | null>(null);
  const [loadingPage, setLoadingPage] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const e of entries) set.add(e.category);
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (selectedCategory !== 'All' && e.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.slug.toLowerCase().includes(q)
      );
    });
  }, [entries, searchQuery, selectedCategory]);

  // Select first visible entry automatically once index loads
  useEffect(() => {
    if (!selectedUrl && filteredEntries.length > 0) {
      setSelectedUrl(filteredEntries[0].url);
    }
  }, [filteredEntries, selectedUrl]);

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

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      {/* Top Directory Controls */}
      <div className="shrink-0 px-5 py-5 sm:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Priority 4 Knowledge Source · Live crawled from {OFFICIAL_DOCS_BASE_URL}
              {entries.length > 0 ? ` · ${entries.length} guides indexed` : ''}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 font-display">
              Official Website Support Guide
            </h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={loadingIndex}
              onClick={() => void onRefreshIndex()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <span>Open Site</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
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
              placeholder="Search game, product, or error..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="sm:w-60">
            <label htmlFor="docs-category-select" className="sr-only">
              Filter by game or category
            </label>
            <select
              id="docs-category-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-sky-600"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? `All Games & Categories (${entries.length})` : cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Split Directory + Live Reader */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left List */}
        <div className="lg:w-80 xl:w-96 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 overflow-y-auto max-h-64 lg:max-h-none">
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
              <span>Crawling guide.cheatvault.net sitemap...</span>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="p-6 text-sm text-slate-500">
              No guide pages match "{searchQuery}".
            </div>
          ) : (
            <ul className="divide-y divide-slate-200/70 dark:divide-slate-800" data-testid="crawled-docs-list">
              {filteredEntries.slice(0, 120).map((entry) => {
                const isSelected = entry.url === selectedUrl;
                return (
                  <li key={entry.url}>
                    <button
                      type="button"
                      onClick={() => setSelectedUrl(entry.url)}
                      className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-white dark:bg-slate-900 text-sky-800 dark:text-sky-300'
                          : 'hover:bg-white/70 dark:hover:bg-slate-900/50 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <p className="text-sm font-medium truncate">{entry.title}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center justify-between gap-2">
                        <span className="truncate">{entry.category}</span>
                        {entry.lastmod && (
                          <span className="font-mono tabular-nums text-[11px] shrink-0">
                            {entry.lastmod}
                          </span>
                        )}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Live Parsed Article */}
        <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-900 p-5 sm:p-8">
          {loadingPage ? (
            <div className="flex items-center gap-2.5 text-sm text-slate-500 py-8">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" aria-hidden="true" />
              <span>Fetching live guide content...</span>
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
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {activePage.category}
                    {activePage.lastmod ? ` · Updated ${activePage.lastmod}` : ''}
                    {fetchedAt ? ` · Live indexed` : ''}
                  </p>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50 font-display">
                    {activePage.title}
                  </h2>
                  {isSafeHttpUrl(activePage.url) && (
                    <a
                      href={activePage.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-mono text-sky-700 dark:text-sky-400 hover:underline break-all"
                    >
                      <span>{activePage.url}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>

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

              <div className="space-y-6">
                {activePage.sections.length > 0 ? (
                  activePage.sections.map((section, idx) => (
                    <section key={idx} className="space-y-2.5">
                      {idx > 0 && (
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                          {section.heading}
                        </h3>
                      )}
                      {section.paragraphs.map((p, pIdx) => (
                        <p
                          key={pIdx}
                          className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                        >
                          {p}
                        </p>
                      ))}
                      {section.listItems.length > 0 && (
                        <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                          {section.listItems.map((li, lIdx) => (
                            <li key={lIdx} className="leading-relaxed">
                              {li}
                            </li>
                          ))}
                        </ul>
                      )}
                      {section.codeBlocks.map((code, cIdx) => (
                        <pre
                          key={cIdx}
                          className="rounded-lg bg-slate-950 text-slate-100 p-3.5 text-xs font-mono overflow-x-auto leading-relaxed"
                        >
                          {code}
                        </pre>
                      ))}
                    </section>
                  ))
                ) : (
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {activePage.plainText}
                  </p>
                )}
              </div>
            </article>
          ) : (
            <p className="text-sm text-slate-500 py-8">
              Select a guide on the left to inspect its live documentation from guide.cheatvault.net.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
