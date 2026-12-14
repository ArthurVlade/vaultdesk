import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  BookOpen,
  FileText,
  Globe,
  LogIn,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Puzzle,
  RotateCcw,
  StickyNote,
  Sun,
  X,
} from 'lucide-react';
import type {
  AgentProfile,
  ChatTurn,
  CrawledGuideEntry,
  LiveNote,
  NavView,
  QuickReply,
  QuickReplyCategory,
  StructuredAssistResponse,
} from './types/helpdesk';
import {
  BUILT_IN_QUICK_REPLIES,
  INITIAL_LOCAL_SHIFT_NOTES,
} from './data/internalSupportGuide';
import {
  auth,
  createFirestoreLiveNote,
  createFirestoreQuickReply,
  deleteFirestoreLiveNote,
  deleteFirestoreQuickReply,
  ensureAgentProfile,
  signInAgentWithGoogle,
  signOutAgent,
  subscribeTeamLiveNotes,
  subscribeTeamQuickReplies,
  testFirestoreConnection,
  updateFirestoreLiveNote,
} from './services/firebase';
import { generateSafeDocId } from './utils/validation';
import { parsePanelQuickRepliesImport } from './utils/knowledgeEngine';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LiveAssistView } from './components/LiveAssistView';
import { LiveNotesView } from './components/LiveNotesView';
import { QuickRepliesView } from './components/QuickRepliesView';
import { SupportGuideView } from './components/SupportGuideView';
import { WebsiteDocsView } from './components/WebsiteDocsView';
import { ExtensionView } from './components/ExtensionView';
import { ExtensionLivePanel } from './components/ExtensionLivePanel';
import { NoteModal } from './components/NoteModal';
import { QuickReplyModal } from './components/QuickReplyModal';

const LOCAL_NOTES_KEY = 'vaultdesk_local_notes_v1';
const LOCAL_REPLIES_KEY = 'vaultdesk_local_custom_replies_v1';
const THEME_STORAGE_KEY = 'vaultdesk_theme_v1';

function loadLocalNotes(): LiveNote[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_NOTES_KEY);
    if (!raw) return INITIAL_LOCAL_SHIFT_NOTES;
    const parsed = JSON.parse(raw) as LiveNote[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_LOCAL_SHIFT_NOTES;
  } catch {
    return INITIAL_LOCAL_SHIFT_NOTES;
  }
}

function loadLocalCustomReplies(): QuickReply[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_REPLIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QuickReply[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const VIEW_LABELS: Record<NavView, string> = {
  assist: 'Live Assist',
  notes: 'Live Notes',
  replies: 'Quick Replies',
  guide: 'Support Guide',
  docs: 'Website Docs',
  extension: 'Chrome Extension',
};

function VaultDeskWorkspace() {
  const [activeView, setActiveView] = useState<NavView>('assist');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Theme state synced cleanly with documentElement.classList ('dark')
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  // Firebase Auth & Firestore connectivity
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [agentProfile, setAgentProfile] = useState<AgentProfile | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  // Data collections (Cloud Synced when authenticated, Local Session before sign-in)
  const [localNotes, setLocalNotes] = useState<LiveNote[]>(loadLocalNotes);
  const [cloudNotes, setCloudNotes] = useState<LiveNote[]>([]);
  const [localCustomReplies, setLocalCustomReplies] = useState<QuickReply[]>(loadLocalCustomReplies);
  const [cloudReplies, setCloudReplies] = useState<QuickReply[]>([]);

  // Live crawled website docs (`guide.cheatvault.net`)
  const [crawledEntries, setCrawledEntries] = useState<CrawledGuideEntry[]>([]);
  const [crawledFetchedAt, setCrawledFetchedAt] = useState<string | null>(null);
  const [loadingCrawl, setLoadingCrawl] = useState(false);
  const [crawlError, setCrawlError] = useState<string | null>(null);

  // Live Assist conversation state
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [isAssisting, setIsAssisting] = useState(false);
  const [draftPrompt, setDraftPrompt] = useState('');

  // Modals
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<LiveNote | null>(null);
  const [replyModalOpen, setReplyModalOpen] = useState(false);

  const isCloudSynced = Boolean(authReady && firebaseUser && agentProfile);

  // Persist local session items
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(localNotes));
    } catch {
      // ignore
    }
  }, [localNotes]);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_REPLIES_KEY, JSON.stringify(localCustomReplies));
    } catch {
      // ignore
    }
  }, [localCustomReplies]);

  // Startup Firestore connectivity test + auth listener
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const profile = await ensureAgentProfile({
            uid: user.uid,
            displayName: user.displayName || user.email?.split('@')[0] || 'Support Agent',
            email: user.email,
          });
          setAgentProfile(profile);
          setAuthError(null);
        } catch (err) {
          console.error('Agent profile setup error:', err);
          setAgentProfile(null);
          setAuthError('Signed in, but could not initialize team sync profile.');
        }
      } else {
        setAgentProfile(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Subscribe to Firestore collections only when auth is ready & agent profile exists
  useEffect(() => {
    if (!authReady || !firebaseUser?.uid || !agentProfile) return;

    const unsubNotes = subscribeTeamLiveNotes(
      (notes) => setCloudNotes(notes),
      (err) => setAuthError(`Notes sync error: ${err.message}`)
    );

    const unsubReplies = subscribeTeamQuickReplies(
      (replies) => setCloudReplies(replies),
      (err) => setAuthError(`Quick Replies sync error: ${err.message}`)
    );

    return () => {
      unsubNotes();
      unsubReplies();
    };
  }, [authReady, firebaseUser?.uid, agentProfile]);

  // Load live sitemap from https://guide.cheatvault.net/
  const loadGuideIndex = useCallback(async (forceRefresh = false) => {
    setLoadingCrawl(true);
    setCrawlError(null);
    try {
      const res = await fetch(`/api/guides/index${forceRefresh ? '?refresh=1' : ''}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to load guide.cheatvault.net index.');
      }
      setCrawledEntries(Array.isArray(data.entries) ? data.entries : []);
      setCrawledFetchedAt(data.fetchedAt || null);
    } catch (err) {
      setCrawlError(err instanceof Error ? err.message : 'Unable to reach guide.cheatvault.net');
    } finally {
      setLoadingCrawl(false);
    }
  }, []);

  useEffect(() => {
    void loadGuideIndex(false);
  }, [loadGuideIndex]);

  // Combined effective notes and quick replies
  const allNotes = useMemo(
    () => (isCloudSynced ? cloudNotes : localNotes),
    [isCloudSynced, cloudNotes, localNotes]
  );

  const activeNotes = useMemo(
    () => allNotes.filter((n) => n.status === 'Active'),
    [allNotes]
  );

  const allQuickReplies = useMemo(() => {
    const custom = isCloudSynced ? cloudReplies : localCustomReplies;
    return [...custom, ...BUILT_IN_QUICK_REPLIES];
  }, [isCloudSynced, cloudReplies, localCustomReplies]);

  // Note CRUD handlers
  const handleSaveNote = async (data: {
    date: string;
    topic: string;
    issue: string;
    fix: string;
  }) => {
    if (isCloudSynced && firebaseUser && agentProfile) {
      if (editingNote && !editingNote.isLocalOnly) {
        await updateFirestoreLiveNote(editingNote.id, data);
      } else {
        await createFirestoreLiveNote({
          ...data,
          authorName: agentProfile.displayName,
          ownerId: firebaseUser.uid,
        });
      }
      setEditingNote(null);
      return;
    }

    // Local Session persistence
    if (editingNote) {
      setLocalNotes((prev) =>
        prev.map((n) => (n.id === editingNote.id ? { ...n, ...data } : n))
      );
      setEditingNote(null);
    } else {
      const newNote: LiveNote = {
        id: generateSafeDocId('note'),
        ...data,
        status: 'Active',
        authorName: 'Shift Agent',
        ownerId: 'local-session',
        visibility: 'team',
        isLocalOnly: true,
      };
      setLocalNotes((prev) => [newNote, ...prev]);
    }
  };

  const handleToggleNoteStatus = async (note: LiveNote) => {
    const nextStatus = note.status === 'Active' ? 'Archived' : 'Active';
    if (isCloudSynced && !note.isLocalOnly) {
      await updateFirestoreLiveNote(note.id, { status: nextStatus });
      return;
    }
    setLocalNotes((prev) =>
      prev.map((n) => (n.id === note.id ? { ...n, status: nextStatus } : n))
    );
  };

  const handleDeleteNote = async (note: LiveNote) => {
    if (isCloudSynced && !note.isLocalOnly) {
      await deleteFirestoreLiveNote(note.id);
      return;
    }
    setLocalNotes((prev) => prev.filter((n) => n.id !== note.id));
  };

  // Quick Reply CRUD handlers
  const handleSaveQuickReply = async (data: {
    category: QuickReplyCategory;
    scenario: string;
    subtitle: string;
    reply: string;
  }) => {
    if (isCloudSynced && firebaseUser) {
      await createFirestoreQuickReply({
        ...data,
        ownerId: firebaseUser.uid,
      });
      return;
    }
    const newReply: QuickReply = {
      id: generateSafeDocId('qr'),
      ...data,
      source: 'Custom Team Macro (Local Session)',
      ownerId: 'local-session',
      visibility: 'team',
      isBuiltIn: false,
    };
    setLocalCustomReplies((prev) => [newReply, ...prev]);
  };

  const handleDeleteCustomReply = async (reply: QuickReply) => {
    if (reply.isBuiltIn) return;
    if (isCloudSynced && reply.ownerId && reply.ownerId !== 'local-session') {
      await deleteFirestoreQuickReply(reply.id);
      return;
    }
    setLocalCustomReplies((prev) => prev.filter((r) => r.id !== reply.id));
  };

  const handleImportQuickReplies = async (rawJson: string) => {
    const parsed = parsePanelQuickRepliesImport(rawJson);
    if (!parsed.ok) {
      return { ok: false, importedCount: 0, skippedCount: 0, error: parsed.error };
    }
    const existingScenarios = new Set(allQuickReplies.map((r) => r.scenario.trim().toLowerCase()));
    const fresh = parsed.replies.filter((r) => !existingScenarios.has(r.scenario.trim().toLowerCase()));
    const skippedCount = parsed.replies.length - fresh.length;

    if (fresh.length === 0) {
      return {
        ok: true,
        importedCount: 0,
        skippedCount,
      };
    }

    if (isCloudSynced && firebaseUser) {
      for (const item of fresh) {
        await createFirestoreQuickReply({
          ...item,
          ownerId: firebaseUser.uid,
        });
      }
    } else {
      const created: QuickReply[] = fresh.map((item) => ({
        id: generateSafeDocId('qr'),
        ...item,
        source: 'Imported from Support Panel (⚡ Quick Replies)',
        ownerId: 'local-session',
        visibility: 'team',
        isBuiltIn: false,
      }));
      setLocalCustomReplies((prev) => [...created, ...prev]);
    }

    return { ok: true, importedCount: fresh.length, skippedCount };
  };

  // Core Live Chat Assist & `/add-note` workflow
  const handleSendMessage = async (message: string) => {
    const agentTurn: ChatTurn = {
      id: generateSafeDocId('msg'),
      role: 'agent',
      rawText: message,
      createdAt: new Date().toISOString(),
    };
    setTurns((prev) => [...prev, agentTurn]);
    setIsAssisting(true);

    try {
      const historyPayload = turns.slice(-6).map((t) => ({
        role: t.role,
        text:
          t.role === 'agent'
            ? t.rawText
            : t.structured?.suggestedChatReply || t.rawText,
      }));

      const res = await fetch('/api/assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          history: historyPayload,
          activeNotes,
          quickReplies: allQuickReplies,
        }),
      });

      const rawText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
      } catch {
        throw new Error(
          res.ok
            ? 'Received unexpected non-JSON response from VaultDesk server.'
            : `VaultDesk server error (HTTP ${res.status}): ${rawText.slice(0, 140)}`
        );
      }
      if (!res.ok) {
        throw new Error(
          typeof data.error === 'string' && data.error
            ? data.error
            : `Failed to generate helpdesk response (HTTP ${res.status}).`
        );
      }

      const structured = data as unknown as StructuredAssistResponse;
      let savedNoteId: string | undefined;

      // Workflow 2: immediately save captured `/add-note` and apply to all future queries
      if (structured.mode === 'add_note' && structured.extractedNote) {
        if (isCloudSynced && firebaseUser && agentProfile) {
          savedNoteId = await createFirestoreLiveNote({
            date: structured.extractedNote.date,
            topic: structured.extractedNote.topic,
            issue: structured.extractedNote.issue,
            fix: structured.extractedNote.fix,
            authorName: agentProfile.displayName,
            ownerId: firebaseUser.uid,
          });
        } else {
          const localId = generateSafeDocId('note');
          savedNoteId = localId;
          const newNote: LiveNote = {
            id: localId,
            date: structured.extractedNote.date,
            topic: structured.extractedNote.topic,
            issue: structured.extractedNote.issue,
            fix: structured.extractedNote.fix,
            status: 'Active',
            authorName: 'Shift Agent',
            ownerId: 'local-session',
            visibility: 'team',
            isLocalOnly: true,
          };
          setLocalNotes((prev) => [newNote, ...prev]);
        }
      }

      const assistantTurn: ChatTurn = {
        id: generateSafeDocId('msg'),
        role: 'assistant',
        rawText: structured.suggestedChatReply || structured.extractedNote?.topic || '',
        structured,
        savedNoteId,
        createdAt: new Date().toISOString(),
      };
      setTurns((prev) => [...prev, assistantTurn]);
    } catch (err) {
      const errorTurn: ChatTurn = {
        id: generateSafeDocId('msg'),
        role: 'assistant',
        rawText: '',
        error: err instanceof Error ? err.message : 'Unexpected assistant error.',
        createdAt: new Date().toISOString(),
      };
      setTurns((prev) => [...prev, errorTurn]);
    } finally {
      setIsAssisting(false);
    }
  };

  const handleSignIn = async () => {
    setAuthError(null);
    try {
      await signInAgentWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in was cancelled or failed.');
    }
  };

  const handleSignOut = async () => {
    await signOutAgent();
    setAgentProfile(null);
    setCloudNotes([]);
    setCloudReplies([]);
  };

  const navItems: { id: NavView; label: string; count?: number; icon: typeof MessageSquare }[] = [
    { id: 'assist', label: 'Live Assist', icon: MessageSquare },
    { id: 'notes', label: 'Live Notes', count: activeNotes.length, icon: StickyNote },
    { id: 'replies', label: 'Quick Replies', count: allQuickReplies.length, icon: FileText },
    { id: 'guide', label: 'Support Guide', count: 7, icon: BookOpen },
    {
      id: 'docs',
      label: 'Website Docs',
      count: crawledEntries.length > 0 ? crawledEntries.length : undefined,
      icon: Globe,
    },
    { id: 'extension', label: 'Chrome Extension', icon: Puzzle },
  ];

  return (
    <div className="h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar (256px) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Single-element Brand Zone */}
        <div className="h-14 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => {
              setActiveView('assist');
              setMobileMenuOpen(false);
            }}
            className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-50 font-display whitespace-nowrap shrink-0 cursor-pointer"
          >
            VaultDesk
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 lg:hidden cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Workspace sections" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  setActiveView(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-600 ${
                  isActive
                    ? 'bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
                    : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/70'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span className="text-xs font-mono tabular-nums opacity-70">{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer: Agent Account Sync & Theme Switch */}
        <div className="p-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
          {authError && (
            <p className="px-2 text-[11px] text-rose-600 dark:text-rose-400 leading-snug">
              {authError}
            </p>
          )}

          {isCloudSynced && agentProfile ? (
            <div className="px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {agentProfile.displayName}
                </p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400 truncate">
                  Team Cloud Sync · {agentProfile.role === 'admin' ? 'Admin' : 'Agent'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          ) : (
            <div className="px-2.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 space-y-2">
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                Local session active. Sign in to sync shift notes across the support team.
              </p>
              <button
                type="button"
                onClick={() => void handleSignIn()}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md bg-slate-900 hover:bg-slate-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign in with Google</span>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <span>{isDark ? 'Dark surface' : 'Light surface'}</span>
            {isDark ? (
              <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        {/* Top Bar Contract: Breadcrumb Left + 1-2 Actions Right */}
        <header className="h-14 shrink-0 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 -ml-1 text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 dark:text-slate-500 hidden sm:inline whitespace-nowrap">
                VaultDesk
              </span>
              <span className="text-slate-300 dark:text-slate-700 hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 dark:text-slate-100 font-display truncate">
                {VIEW_LABELS[activeView]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activeView === 'assist' && turns.length > 0 && (
              <button
                type="button"
                onClick={() => setTurns([])}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>New Chat</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setEditingNote(null);
                setNoteModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-sky-600 dark:hover:bg-sky-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Log Note</span>
            </button>
          </div>
        </header>

        {/* Active View */}
        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {activeView === 'assist' && (
            <LiveAssistView
              turns={turns}
              isLoading={isAssisting}
              activeNotes={activeNotes}
              quickRepliesCount={allQuickReplies.length}
              crawledDocsCount={crawledEntries.length > 0 ? crawledEntries.length : null}
              draftPrompt={draftPrompt}
              onDraftChange={setDraftPrompt}
              onSendMessage={handleSendMessage}
              onNavigate={setActiveView}
              onOpenLogNoteModal={() => {
                setEditingNote(null);
                setNoteModalOpen(true);
              }}
            />
          )}

          {activeView === 'notes' && (
            <LiveNotesView
              notes={allNotes}
              isCloudSynced={isCloudSynced}
              canRestoreArchived={agentProfile?.role === 'admin'}
              currentUid={firebaseUser?.uid || null}
              onOpenAddModal={() => {
                setEditingNote(null);
                setNoteModalOpen(true);
              }}
              onEditNote={(note) => {
                setEditingNote(note);
                setNoteModalOpen(true);
              }}
              onToggleStatus={handleToggleNoteStatus}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeView === 'replies' && (
            <QuickRepliesView
              replies={allQuickReplies}
              currentUid={firebaseUser?.uid || null}
              isAdmin={agentProfile?.role === 'admin'}
              onOpenAddModal={() => setReplyModalOpen(true)}
              onDeleteCustomReply={handleDeleteCustomReply}
              onImportQuickReplies={handleImportQuickReplies}
            />
          )}

          {activeView === 'guide' && <SupportGuideView />}

          {activeView === 'docs' && (
            <WebsiteDocsView
              entries={crawledEntries}
              fetchedAt={crawledFetchedAt}
              loadingIndex={loadingCrawl}
              indexError={crawlError}
              onRefreshIndex={() => loadGuideIndex(true)}
              onAskAboutGuide={(guide) => {
                setDraftPrompt(
                  `Customer needs troubleshooting help with ${guide.category} — ${guide.title} (${guide.url}). What are the key setup checks and internal notes?`
                );
                setActiveView('assist');
              }}
            />
          )}

          {activeView === 'extension' && (
            <ExtensionView activeNotes={activeNotes} allQuickReplies={allQuickReplies} />
          )}
        </main>
      </div>

      {/* Modals */}
      <NoteModal
        isOpen={noteModalOpen}
        editingNote={editingNote}
        onClose={() => {
          setNoteModalOpen(false);
          setEditingNote(null);
        }}
        onSave={handleSaveNote}
      />

      <QuickReplyModal
        isOpen={replyModalOpen}
        onClose={() => setReplyModalOpen(false)}
        onSave={handleSaveQuickReply}
      />
    </div>
  );
}

function isExtensionLivePanelMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('mode') === 'extension-panel' || window.location.pathname === '/extension-panel';
}

export default function App() {
  const isLiveExtensionPanel = isExtensionLivePanelMode();
  return (
    <ErrorBoundary>
      {isLiveExtensionPanel ? <ExtensionLivePanel /> : <VaultDeskWorkspace />}
    </ErrorBoundary>
  );
}
