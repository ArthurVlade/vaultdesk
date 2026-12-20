import { useMemo, useState } from 'react';
import { AlertTriangle, ExternalLink, FileText, Lock, Search } from 'lucide-react';
import {
  DIAGNOSTIC_SCREENSHOTS_CHECKLIST,
  INITIAL_TRIAGE_QUESTIONS,
  INTERNAL_GUIDE_FILENAME,
  INTERNAL_GUIDE_PDF_URL,
  PC_CHECKER_INSTRUCTIONS,
  SUPPORT_TOOLS,
  TITANX_REQUIREMENT_NOTE,
  TROUBLESHOOTING_PROCEDURES,
  VENDOR_ESCALATIONS,
} from '../data/internalSupportGuide';
import {
  SHIFT_PLAYBOOK_CATEGORIES,
  SHIFT_PLAYBOOK_CORPUS_COUNT,
  SHIFT_PLAYBOOKS,
} from '../data/shiftPlaybooks';
import { isSafeHttpUrl } from '../utils/validation';
import { CopyButton } from './CopyButton';

type GuideSectionTab = 'all' | 'playbooks' | 'tools' | 'intake' | 'troubleshooting' | 'vendors';

export function SupportGuideView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<GuideSectionTab>('all');
  const [playbookCategory, setPlaybookCategory] = useState<string>('All');

  const q = searchQuery.trim().toLowerCase();

  const filteredPlaybooks = useMemo(
    () =>
      SHIFT_PLAYBOOKS.filter((pb) => {
        if (playbookCategory !== 'All' && pb.category !== playbookCategory) return false;
        if (!q) return true;
        return (
          pb.title.toLowerCase().includes(q) ||
          pb.category.toLowerCase().includes(q) ||
          (pb.product?.toLowerCase().includes(q) ?? false) ||
          (pb.game?.toLowerCase().includes(q) ?? false) ||
          pb.summary.toLowerCase().includes(q) ||
          pb.steps.some((s) => s.toLowerCase().includes(q)) ||
          (pb.commands?.some((c) => c.toLowerCase().includes(q)) ?? false)
        );
      }),
    [q, playbookCategory]
  );

  const filteredTools = useMemo(
    () =>
      SUPPORT_TOOLS.filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q) ||
          t.url.toLowerCase().includes(q)
      ),
    [q]
  );

  const filteredProcedures = useMemo(
    () =>
      TROUBLESHOOTING_PROCEDURES.filter((p) => {
        if (!q) return true;
        return (
          p.title.toLowerCase().includes(q) ||
          p.section.includes(q) ||
          (p.summary?.toLowerCase().includes(q) ?? false) ||
          p.steps.some((s) => s.toLowerCase().includes(q)) ||
          (p.commands?.some((c) => c.toLowerCase().includes(q)) ?? false)
        );
      }),
    [q]
  );

  const filteredVendors = useMemo(
    () =>
      VENDOR_ESCALATIONS.filter(
        (v) =>
          !q ||
          v.product.toLowerCase().includes(q) ||
          v.channel.toLowerCase().includes(q) ||
          v.platformOrUrl.toLowerCase().includes(q) ||
          v.notes.toLowerCase().includes(q)
      ),
    [q]
  );

  const showPlaybooks = activeTab === 'all' || activeTab === 'playbooks';
  const showTools = activeTab === 'all' || activeTab === 'tools';
  const showIntake = activeTab === 'all' || activeTab === 'intake';
  const showTroubleshooting = activeTab === 'all' || activeTab === 'troubleshooting';
  const showVendors = activeTab === 'all' || activeTab === 'vendors';

  return (
    <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Priority 2 Knowledge Source · {INTERNAL_GUIDE_FILENAME} (7 pages) + {SHIFT_PLAYBOOK_CORPUS_COUNT}-Ticket Shift Playbooks
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 font-display">
              Internal Support Team Guide & Shift Playbooks
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Distilled real-ticket fixes, intake diagnostics, troubleshooting procedures, command blocks, and internal vendor contacts.
            </p>
          </div>
          <a
            href={INTERNAL_GUIDE_PDF_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Open Original PDF</span>
            <ExternalLink className="w-3 h-3 opacity-60" aria-hidden="true" />
          </a>
        </div>

        {/* Search & Section Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="guide-search" className="sr-only">
              Search internal support guide
            </label>
            <input
              id="guide-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search M407, E101, 0x5A04, Target Civil, Disks step, 502, SPF-0007, E113, AC-FACEIT, CLN-01, Rob Run Private, Krush, Sky Temp, dControl..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter support guide sections"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 rounded-lg self-start"
          >
            {(
              [
                ['all', 'All Sections'],
                ['playbooks', `Shift Playbooks (${SHIFT_PLAYBOOKS.length})`],
                ['tools', 'Tools (p. 3)'],
                ['intake', 'Intake (pp. 3–4)'],
                ['troubleshooting', 'Fixes (pp. 4–6)'],
                ['vendors', 'Vendors (p. 7)'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setActiveTab(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === key
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Verified Shift Playbooks (Distilled from Real Tickets) */}
        {showPlaybooks && (
          <section className="space-y-4" aria-labelledby="sec-playbooks-heading" data-testid="shift-playbooks-section">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="sec-playbooks-heading"
                className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-display"
              >
                Shift Playbooks (Learned from {SHIFT_PLAYBOOK_CORPUS_COUNT} Real Tickets)
              </h2>
              <span className="text-xs font-mono tabular-nums text-sky-700 dark:text-sky-400">
                {filteredPlaybooks.length} of {SHIFT_PLAYBOOKS.length} playbooks · Active in AI
              </span>
            </div>

            {/* Clean Category Filter Bar for Shift Playbooks */}
            <div
              role="tablist"
              aria-label="Filter shift playbooks by topic"
              className="flex flex-wrap items-center gap-1.5"
            >
              {(['All', ...SHIFT_PLAYBOOK_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={playbookCategory === cat}
                  onClick={() => setPlaybookCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    playbookCategory === cat
                      ? 'bg-slate-900 text-white dark:bg-sky-600'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredPlaybooks.length === 0 ? (
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 text-sm text-slate-500">
                No playbooks match &ldquo;{searchQuery}&rdquo; in {playbookCategory}.
              </div>
            ) : (
            <div className="space-y-4">
              {filteredPlaybooks.map((pb) => (
                <article
                  key={pb.id}
                  className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-xs font-medium text-sky-700 dark:text-sky-400">
                        {[pb.category, pb.game, pb.product].filter(Boolean).join(' · ')}
                      </p>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                        {pb.title}
                      </h3>
                    </div>
                    <CopyButton
                      text={pb.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}
                      label="Copy Playbook"
                      ariaLabel={`Copy steps for ${pb.title}`}
                    />
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {pb.summary}
                  </p>

                  {pb.warning && (
                    <div
                      role="note"
                      className="rounded-lg p-3.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 flex items-start gap-2.5 text-xs text-rose-900 dark:text-rose-200 leading-relaxed"
                    >
                      <AlertTriangle
                        className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{pb.warning}</span>
                    </div>
                  )}

                  <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                    {pb.steps.map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>

                  {pb.commands && pb.commands.length > 0 && (
                    <div className="rounded-lg bg-slate-950 text-slate-100 p-3.5 flex items-start justify-between gap-3">
                      <pre className="text-xs font-mono leading-relaxed overflow-x-auto">
                        {pb.commands.join('\n')}
                      </pre>
                      <CopyButton
                        text={pb.commands.join('\n')}
                        label="Copy"
                        ariaLabel={`Copy commands for ${pb.title}`}
                        variant="subtle"
                      />
                    </div>
                  )}
                </article>
              ))}
            </div>
            )}
          </section>
        )}

        {/* Section 2: Useful Links & Support Tools */}
        {showTools && filteredTools.length > 0 && (
          <section className="space-y-3" aria-labelledby="sec-tools-heading">
            <div className="flex items-baseline justify-between">
              <h2 id="sec-tools-heading" className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-display">
                2. Useful Links & Support Tools
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">Page 3</span>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3 px-4">Tool / Resource</th>
                    <th className="py-3 px-4">URL</th>
                    <th className="py-3 px-4">Notes</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTools.map((tool) => (
                    <tr key={tool.name} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {tool.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-sky-700 dark:text-sky-400 break-all">
                        {isSafeHttpUrl(tool.url) ? (
                          <a
                            href={tool.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                          >
                            {tool.url}
                          </a>
                        ) : (
                          tool.url
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{tool.notes}</td>
                      <td className="py-3 px-4 text-right">
                        <CopyButton
                          text={tool.url}
                          label="Copy URL"
                          ariaLabel={`Copy link for ${tool.name}`}
                          variant="subtle"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Section 3: Initial Intake & Diagnostics */}
        {showIntake && (
          <section className="space-y-4" aria-labelledby="sec-intake-heading">
            <div className="flex items-baseline justify-between">
              <h2 id="sec-intake-heading" className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-display">
                3. Initial Intake & Diagnostics
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">Pages 3–4</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* 3.1 Triage Questions */}
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
                    3.1 Initial Triage Questions
                  </h3>
                  <CopyButton
                    text={INITIAL_TRIAGE_QUESTIONS.map((item, i) => `${i + 1}. ${item}`).join('\n')}
                    label="Copy Questions"
                    ariaLabel="Copy Initial Triage Questions"
                  />
                </div>
                <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {INITIAL_TRIAGE_QUESTIONS.map((item) => (
                    <li key={item} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ol>
                <div className="p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                  <strong className="font-semibold">TitanX requirement:</strong> {TITANX_REQUIREMENT_NOTE}
                </div>
              </div>

              {/* 3.2 PC Checker Instructions */}
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
                    3.2 PC Checker Instructions
                  </h3>
                  <CopyButton
                    text={PC_CHECKER_INSTRUCTIONS.map((item, i) => `${i + 1}. ${item}`).join('\n')}
                    label="Copy Steps"
                    ariaLabel="Copy PC Checker Instructions"
                  />
                </div>
                <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300">
                  {PC_CHECKER_INSTRUCTIONS.map((step) => (
                    <li key={step} className="leading-relaxed break-words">
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* 3.3 Full Diagnostic Screenshots Checklist */}
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-display">
                    3.3 Full Diagnostic Screenshots Checklist
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Request when deeper system inspection is required · Page 4
                  </p>
                </div>
                <CopyButton
                  text={DIAGNOSTIC_SCREENSHOTS_CHECKLIST.map(
                    (d) => `${d.number}. ${d.item}: ${d.whereToFind}`
                  ).join('\n')}
                  label="Copy Checklist"
                  ariaLabel="Copy Full Diagnostic Screenshots Checklist"
                />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400">
                      <th className="py-2.5 px-4 w-12">#</th>
                      <th className="py-2.5 px-4">Item</th>
                      <th className="py-2.5 px-4">Where to find it</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {DIAGNOSTIC_SCREENSHOTS_CHECKLIST.map((row) => (
                      <tr key={row.number}>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-xs text-slate-500">
                          {row.number}
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                          {row.item}
                        </td>
                        <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                          {row.whereToFind}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Section 4: Troubleshooting Procedures */}
        {showTroubleshooting && filteredProcedures.length > 0 && (
          <section className="space-y-4" aria-labelledby="sec-fixes-heading">
            <div className="flex items-baseline justify-between">
              <h2 id="sec-fixes-heading" className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-display">
                4. Troubleshooting Procedures
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">Pages 4–6</span>
            </div>

            <div className="space-y-4">
              {filteredProcedures.map((proc) => (
                <article
                  key={proc.id}
                  className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-0.5">
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 font-display">
                        {proc.section} {proc.title}
                      </h3>
                      <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Internal Support Guide · Page {proc.page}
                      </p>
                    </div>
                    <CopyButton
                      text={proc.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}
                      label="Copy Steps"
                      ariaLabel={`Copy steps for ${proc.title}`}
                    />
                  </div>

                  {proc.summary && (
                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {proc.summary}
                    </p>
                  )}

                  {proc.warning && (
                    <div
                      role="note"
                      className="rounded-lg p-3.5 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 flex items-start gap-2.5 text-xs text-rose-900 dark:text-rose-200 leading-relaxed"
                    >
                      <AlertTriangle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{proc.warning}</span>
                    </div>
                  )}

                  <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-800 dark:text-slate-200">
                    {proc.steps.map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>

                  {proc.commands && proc.commands.length > 0 && (
                    <div className="rounded-lg bg-slate-950 text-slate-100 p-3.5 flex items-start justify-between gap-3">
                      <pre className="text-xs font-mono leading-relaxed overflow-x-auto">
                        {proc.commands.join('\n')}
                      </pre>
                      <CopyButton
                        text={proc.commands.join('\n')}
                        label="Copy"
                        ariaLabel={`Copy commands for ${proc.title}`}
                        variant="subtle"
                      />
                    </div>
                  )}

                  {proc.footnote && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
                      {proc.footnote}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Section 5: Internal Vendor & Product Escalation Directory */}
        {showVendors && filteredVendors.length > 0 && (
          <section className="space-y-4" aria-labelledby="sec-vendors-heading">
            <div className="flex items-baseline justify-between">
              <h2 id="sec-vendors-heading" className="text-lg font-semibold text-slate-900 dark:text-slate-100 font-display">
                5. Internal Vendor & Product Escalation Directory
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">Page 7</span>
            </div>

            <div className="rounded-lg p-3.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/70 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200 font-medium">
              <Lock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" aria-hidden="true" />
              <span>
                Internal reference only. Do not share vendor channels, staff names, or developer notes with customers.
              </span>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400">
                    <th className="py-3 px-4">Product / Brand</th>
                    <th className="py-3 px-4">Channel</th>
                    <th className="py-3 px-4">Platform / URL</th>
                    <th className="py-3 px-4">Internal Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredVendors.map((vendor) => (
                    <tr key={`${vendor.channel}-${vendor.product}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100">
                        {vendor.product}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                        {vendor.channel}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                        {isSafeHttpUrl(vendor.platformOrUrl) ? (
                          <a
                            href={vendor.platformOrUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sky-700 dark:text-sky-400 hover:underline"
                          >
                            {vendor.platformOrUrl}
                          </a>
                        ) : (
                          vendor.platformOrUrl
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                        {vendor.notes}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
