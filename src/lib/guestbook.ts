export interface GuestReply {
  id: string;
  name: string;
  snippet: string;
}

export interface GuestMessage {
  id: string;
  name: string;
  text: string;
  ts: string;
  visitorId: string;
  replyTo?: GuestReply;
}

export interface GuestMessageInput {
  name: string;
  text: string;
  replyTo?: GuestReply | null;
}

export interface GuestbookBackend {
  /** Label shown under the form so visitors know where messages live. */
  storageNote: string;
  loadMessages(): Promise<GuestMessage[]>;
  addMessage(input: GuestMessageInput & { visitorId: string }): Promise<GuestMessage>;
  deleteMessage?(id: string): Promise<void>;
  subscribe?(onChange: () => void): () => void;
}

export const GUESTBOOK_MAX_NAME = 40;
export const GUESTBOOK_MAX_MESSAGE = 300;
export const GUESTBOOK_MAX_VISITOR_ID = 80;
export const GUESTBOOK_MAX_MESSAGES = 200;
export const GUESTBOOK_MAX_REPLY_SNIPPET = 80;
export const GUESTBOOK_OWNER_NAME = 'dario';
export const GUESTBOOK_VISITOR_KEY = 'dario_guestbook_visitor_id';
const GUESTBOOK_STORAGE_KEY = 'dario_guestbook_messages_v1';

// C0/C1 controls, zero-width characters, and bidi overrides. Newlines are
// preserved for message bodies by the caller; names use the single-line path.
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g;

function stripUnsafeCharacters(value: string, multiline: boolean): string {
  let clean = value.replace(/\r\n?/g, '\n').replace(CONTROL_CHARS, '');
  clean = clean.replace(/\t/g, ' ');
  if (!multiline) clean = clean.replace(/[\r\n]+/g, ' ');
  return clean;
}

export function cleanGuestName(value: string): string {
  return stripUnsafeCharacters(value, false).replace(/\s+/g, ' ').trim();
}

export function cleanGuestMessage(value: string): string {
  return stripUnsafeCharacters(value, true)
    .replace(/[ ]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function makeGuestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `m_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function getVisitorId(): string {
  if (typeof window === 'undefined') return '';
  try {
    const existing = window.localStorage.getItem(GUESTBOOK_VISITOR_KEY);
    if (existing) return existing;
    const next = `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(GUESTBOOK_VISITOR_KEY, next);
    return next;
  } catch {
    return `v_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function snippetFor(text: string, max = 64): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

function isStoredGuestMessage(value: unknown): value is Omit<GuestMessage, 'id'> & {
  id?: string;
} {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.name === 'string' &&
    typeof item.text === 'string' &&
    typeof item.ts === 'string'
  );
}

function toReply(value: unknown): GuestReply | undefined {
  if (!value || typeof value !== 'object') return undefined;
  const item = value as Record<string, unknown>;
  if (
    typeof item.id !== 'string' ||
    typeof item.name !== 'string' ||
    typeof item.snippet !== 'string'
  ) {
    return undefined;
  }
  const id = cleanGuestName(item.id).slice(0, 100);
  const name = cleanGuestName(item.name).slice(0, GUESTBOOK_MAX_NAME);
  const snippet = cleanGuestName(item.snippet).slice(0, GUESTBOOK_MAX_REPLY_SNIPPET);
  if (!id || !name || !snippet) return undefined;
  return { id, name, snippet };
}

function toGuestMessage(value: unknown, fallbackId: string): GuestMessage | null {
  if (!isStoredGuestMessage(value)) return null;
  const item = value as Record<string, unknown>;
  const name = cleanGuestName(value.name).slice(0, GUESTBOOK_MAX_NAME);
  const text = cleanGuestMessage(value.text).slice(0, GUESTBOOK_MAX_MESSAGE);
  const date = new Date(value.ts);
  if (!name || !text || Number.isNaN(date.getTime())) return null;

  const rawId =
    typeof item.id === 'string' && item.id
      ? item.id
      : fallbackId || makeGuestId();
  const id = cleanGuestName(rawId).slice(0, 100) || makeGuestId();
  const visitorId =
    typeof item.visitorId === 'string'
      ? cleanGuestName(item.visitorId).slice(0, GUESTBOOK_MAX_VISITOR_ID)
      : '';
  const replyTo = toReply(item.replyTo);

  return {
    id,
    name,
    text,
    ts: date.toISOString(),
    visitorId,
    ...(replyTo ? { replyTo } : {}),
  };
}

function sortByTime(messages: GuestMessage[]): GuestMessage[] {
  return [...messages].sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
}

function capMessages(messages: GuestMessage[]): GuestMessage[] {
  return sortByTime(messages).slice(-GUESTBOOK_MAX_MESSAGES);
}

function normalizeInput(
  input: GuestMessageInput & { visitorId: string },
): Omit<GuestMessage, 'id' | 'ts'> {
  const name = cleanGuestName(input.name);
  const text = cleanGuestMessage(input.text);
  if (!name || name.length > GUESTBOOK_MAX_NAME) {
    throw new Error('Invalid guestbook name');
  }
  if (!text || text.length > GUESTBOOK_MAX_MESSAGE) {
    throw new Error('Invalid guestbook message');
  }
  const visitorId =
    cleanGuestName(input.visitorId).slice(0, GUESTBOOK_MAX_VISITOR_ID) || makeGuestId();
  const replyTo = input.replyTo ? toReply(input.replyTo) : undefined;
  return {
    name,
    text,
    visitorId,
    ...(replyTo ? { replyTo } : {}),
  };
}

export function createSeedMessages(now = Date.now()): GuestMessage[] {
  const minutesAgo = (minutes: number) => new Date(now - minutes * 60_000).toISOString();
  const hana: GuestMessage = {
    id: 'seed-hana',
    name: 'Hana',
    text: 'Hi Dario! The loop checkpoint at the bottom made me smile. 👋',
    ts: minutesAgo(52),
    visitorId: 'seed-visitor-hana',
  };
  return [
    hana,
    {
      id: 'seed-dario',
      name: 'Dario',
      text: "Thanks Hana! Glad you found the checkpoint — don't poke it too many times. 😄",
      ts: minutesAgo(44),
      visitorId: 'seed-visitor-dario',
      replyTo: { id: hana.id, name: hana.name, snippet: snippetFor(hana.text) },
    },
    {
      id: 'seed-bima',
      name: 'Bima',
      text: 'Just tried KalkuLab — the step-by-step derivatives are really clean. Keep building!',
      ts: minutesAgo(27),
      visitorId: 'seed-visitor-bima',
    },
    {
      id: 'seed-sora',
      name: 'Sora',
      text: 'Stopping by to say hello from Jakarta. Good luck with AI engineering!',
      ts: minutesAgo(9),
      visitorId: 'seed-visitor-sora',
    },
  ];
}

function readLocalMessages(): GuestMessage[] {
  try {
    const raw = window.localStorage.getItem(GUESTBOOK_STORAGE_KEY);
    if (raw === null) {
      const seeds = createSeedMessages();
      window.localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(seeds));
      return seeds;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return capMessages(
      parsed.flatMap((item, index) => {
        const message = toGuestMessage(item, `local-${index}`);
        return message ? [message] : [];
      }),
    );
  } catch {
    return createSeedMessages();
  }
}

function writeLocalMessages(messages: GuestMessage[]): void {
  try {
    window.localStorage.setItem(GUESTBOOK_STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // Storage may be unavailable (private mode, quota). The in-memory list still works.
  }
}

export function createLocalGuestbookBackend(): GuestbookBackend {
  return {
    storageNote: 'Local demo · saved in this browser',
    async loadMessages() {
      if (typeof window === 'undefined') return [];
      return readLocalMessages();
    },
    async addMessage(input) {
      const normalized = normalizeInput(input);
      const message: GuestMessage = {
        id: makeGuestId(),
        ...normalized,
        ts: new Date().toISOString(),
      };
      const next = capMessages([...readLocalMessages(), message]);
      writeLocalMessages(next);
      return message;
    },
    async deleteMessage(id) {
      const cleanId = cleanGuestName(id).slice(0, 100);
      if (!cleanId) throw new Error('Invalid guestbook message id');
      const next = readLocalMessages().filter((message) => message.id !== cleanId);
      writeLocalMessages(next);
    },
    subscribe(onChange) {
      if (typeof window === 'undefined') return () => undefined;
      const handler = (event: StorageEvent) => {
        if (event.key === GUESTBOOK_STORAGE_KEY) onChange();
      };
      window.addEventListener('storage', handler);
      return () => window.removeEventListener('storage', handler);
    },
  };
}

interface RestBackendOptions {
  baseUrl: string;
  path?: string;
  pollMs?: number;
}

/**
 * Firebase Realtime Database REST adapter. Set VITE_GUESTBOOK_DB_URL (for
 * example https://your-project-default-rtdb.firebaseio.com) and optionally
 * VITE_GUESTBOOK_DB_PATH (defaults to "guestbook") to share messages across
 * visitors without adding an SDK. Without those env vars the site falls back
 * to the local browser demo above. Apply firebase.rules.json to the database
 * so validation and create-only writes are enforced server-side too.
 */
export function createRestGuestbookBackend({
  baseUrl,
  path = 'guestbook',
  pollMs = 20_000,
}: RestBackendOptions): GuestbookBackend {
  const cleanBase = baseUrl.replace(/\/+$/, '');
  const cleanPath = path.replace(/^\/+|\/+$/g, '');
  const endpoint = `${cleanBase}/${cleanPath}.json`;

  async function request<T>(init?: RequestInit): Promise<T> {
    const response = await fetch(endpoint, init);
    if (!response.ok) throw new Error(`Guestbook request failed (${response.status})`);
    return (await response.json()) as T;
  }

  return {
    storageNote: 'Public board · synced across visitors',
    async loadMessages() {
      const data = await request<Record<string, unknown> | null>();
      if (!data) return [];
      const rows = Object.entries(data).flatMap(([id, value]) => {
        const message = toGuestMessage(value, id);
        return message ? [message] : [];
      });
      return capMessages(rows);
    },
    async addMessage(input) {
      const normalized = normalizeInput(input);
      const payload = {
        ...normalized,
        ts: new Date().toISOString(),
      };
      const created = await request<{ name?: unknown }>({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const createdId =
        typeof created?.name === 'string' && created.name ? created.name : makeGuestId();
      return { id: createdId, ...payload };
    },
    subscribe(onChange) {
      if (typeof window === 'undefined' || pollMs <= 0) return () => undefined;
      const timer = window.setInterval(onChange, pollMs);
      return () => window.clearInterval(timer);
    },
  };
}

let activeBackend: GuestbookBackend | null = null;

export function getGuestbookBackend(): GuestbookBackend {
  if (activeBackend) return activeBackend;
  const dbUrl = import.meta.env.VITE_GUESTBOOK_DB_URL as string | undefined;
  if (dbUrl) {
    activeBackend = createRestGuestbookBackend({
      baseUrl: dbUrl,
      path: (import.meta.env.VITE_GUESTBOOK_DB_PATH as string | undefined) || 'guestbook',
    });
  } else {
    activeBackend = createLocalGuestbookBackend();
  }
  return activeBackend;
}

/** Test helper to reset the module-level backend between test cases. */
export function resetGuestbookBackend(): void {
  activeBackend = null;
}
