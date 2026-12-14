export type NavView = 'assist' | 'notes' | 'replies' | 'guide' | 'docs' | 'extension';

export type QuickReplyCategory =
  | 'Follow-ups & Ticket Closures'
  | 'Escalations & Software Updates'
  | 'Billing, Payments & Reseller Inquiries'
  | 'Troubleshooting & Intake'
  | 'Custom Team Macro';

export interface LiveNote {
  id: string;
  date: string; // YYYY-MM-DD
  topic: string;
  issue: string;
  fix: string;
  status: 'Active' | 'Archived';
  authorName: string;
  ownerId: string;
  visibility: 'team';
  createdAt?: string;
  updatedAt?: string;
  isLocalOnly?: boolean;
}

export interface QuickReply {
  id: string;
  category: QuickReplyCategory;
  scenario: string;
  subtitle: string;
  reply: string;
  source: string;
  page?: number;
  ownerId?: string;
  visibility?: 'team';
  isBuiltIn?: boolean;
}

export interface SupportToolLink {
  name: string;
  url: string;
  notes: string;
  page: number;
}

export interface DiagnosticChecklistItem {
  number: number;
  item: string;
  whereToFind: string;
}

export interface TroubleshootingProcedure {
  id: string;
  section: string;
  title: string;
  page: number;
  summary?: string;
  warning?: string;
  steps: string[];
  commands?: string[];
  footnote?: string;
}

export interface ShiftPlaybookEntry {
  id: string;
  category: string;
  product?: string;
  game?: string;
  title: string;
  source: string;
  summary: string;
  warning?: string;
  steps: string[];
  commands?: string[];
}

export interface TicketContextMessage {
  role: 'customer' | 'agent';
  text: string;
}

export interface TicketContext {
  ticketId?: string;
  department?: string;
  product?: string;
  topic?: string;
  status?: string;
  problemType?: string;
  recentMessages?: TicketContextMessage[];
}

export interface VendorEscalation {
  product: string;
  channel: 'Discord' | 'Telegram' | 'Web Portals & Other Platforms';
  platformOrUrl: string;
  notes: string;
}

export interface CrawledGuideEntry {
  url: string;
  slug: string;
  category: string;
  title: string;
  lastmod?: string;
}

export interface CrawledGuideLink {
  label: string;
  href: string;
}

export interface CrawledGuideBlock {
  type: 'paragraph' | 'ordered_list' | 'unordered_list' | 'code' | 'callout';
  text?: string;
  items?: string[];
  tone?: 'info' | 'warning' | 'danger' | 'tip';
}

export interface CrawledGuidePage {
  url: string;
  title: string;
  category: string;
  lastmod?: string;
  excerpt: string;
  sections: {
    heading: string;
    paragraphs: string[];
    listItems: string[];
    codeBlocks: string[];
    blocks?: CrawledGuideBlock[];
    links?: CrawledGuideLink[];
  }[];
  plainText: string;
  fetchedAt: string;
}

export interface StructuredAssistResponse {
  mode: 'live_assist' | 'add_note';
  quickReplyMatch: {
    matched: boolean;
    scenario?: string;
    reply?: string;
    source?: string;
  };
  suggestedChatReply: string;
  internalContext: {
    point: string;
    source: string;
    needsVerify?: boolean;
  }[];
  closureCheck?: {
    canAskToClose: boolean;
    reason: string;
    suggestedClosureReply: string;
  };
  conflictFlag?: {
    hasConflict: boolean;
    summary?: string;
    internalSource?: string;
    publicSource?: string;
  };
  extractedNote?: {
    date: string;
    topic: string;
    issue: string;
    fix: string;
    status: 'Active';
  };
  crawledSourcesUsed?: {
    title: string;
    url: string;
  }[];
}

export interface ChatTurn {
  id: string;
  role: 'agent' | 'assistant';
  rawText: string;
  structured?: StructuredAssistResponse;
  savedNoteId?: string;
  createdAt: string;
  error?: string;
}

export interface AgentProfile {
  uid: string;
  displayName: string;
  role: 'agent' | 'admin';
  email?: string | null;
}
