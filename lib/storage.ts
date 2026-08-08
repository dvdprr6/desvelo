import type { SessionLogEntry, Settings, SrsReviewState, StorageEnvelope } from "./types";

const STORAGE_KEY = "spanish-srs:v1";

export const DEFAULT_SETTINGS: Settings = {
  dailyNewWordLimit: 10,
  dailyReviewLimit: 50,
  autoPlayAudio: true,
  voiceLocale: "es-ES",
};

function createEmptyEnvelope(): StorageEnvelope {
  return {
    version: 1,
    reviewState: {},
    sessionLog: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validates and coerces unknown parsed JSON into a well-formed envelope,
 * filling in anything missing/malformed with defaults rather than throwing —
 * a corrupt or hand-edited blob should degrade gracefully, not brick the app.
 */
function normalizeEnvelope(raw: unknown): StorageEnvelope {
  const fallback = createEmptyEnvelope();
  if (!isPlainObject(raw)) return fallback;

  const reviewState: Record<string, SrsReviewState> = {};
  if (isPlainObject(raw.reviewState)) {
    for (const [wordId, value] of Object.entries(raw.reviewState)) {
      if (isPlainObject(value)) {
        reviewState[wordId] = { ...value, wordId } as unknown as SrsReviewState;
      }
    }
  }

  const sessionLog: SessionLogEntry[] = Array.isArray(raw.sessionLog)
    ? (raw.sessionLog as SessionLogEntry[])
    : [];

  const settings: Settings = {
    ...DEFAULT_SETTINGS,
    ...(isPlainObject(raw.settings) ? (raw.settings as Partial<Settings>) : {}),
  };

  return { version: 1, reviewState, sessionLog, settings };
}

export function loadEnvelope(): StorageEnvelope {
  if (typeof window === "undefined") return createEmptyEnvelope();
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return createEmptyEnvelope();
  try {
    return normalizeEnvelope(JSON.parse(raw));
  } catch {
    return createEmptyEnvelope();
  }
}

export function saveEnvelope(envelope: StorageEnvelope): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
}

// --- Shared in-memory snapshot, for useSyncExternalStore-based reactive reads ---

const SERVER_ENVELOPE: StorageEnvelope = createEmptyEnvelope();
let cache: StorageEnvelope | null = null;
const listeners = new Set<() => void>();

function setCache(envelope: StorageEnvelope): StorageEnvelope {
  cache = envelope;
  listeners.forEach((listener) => listener());
  return envelope;
}

export function getEnvelopeSnapshot(): StorageEnvelope {
  if (cache === null) cache = loadEnvelope();
  return cache;
}

export function getServerEnvelopeSnapshot(): StorageEnvelope {
  return SERVER_ENVELOPE;
}

export function subscribeToEnvelope(listener: () => void): () => void {
  listeners.add(listener);
  function onStorageEvent(event: StorageEvent) {
    if (event.key === null || event.key === STORAGE_KEY) {
      cache = loadEnvelope();
      listener();
    }
  }
  window.addEventListener("storage", onStorageEvent);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorageEvent);
  };
}

export function upsertReviewState(state: SrsReviewState): StorageEnvelope {
  const envelope = loadEnvelope();
  envelope.reviewState[state.wordId] = state;
  saveEnvelope(envelope);
  return setCache(envelope);
}

export function deleteReviewState(wordId: string): StorageEnvelope {
  const envelope = loadEnvelope();
  delete envelope.reviewState[wordId];
  saveEnvelope(envelope);
  return setCache(envelope);
}

export function appendSessionLogEntry(entry: SessionLogEntry): StorageEnvelope {
  const envelope = loadEnvelope();
  envelope.sessionLog.push(entry);
  saveEnvelope(envelope);
  return setCache(envelope);
}

export function updateSettings(partial: Partial<Settings>): StorageEnvelope {
  const envelope = loadEnvelope();
  envelope.settings = { ...envelope.settings, ...partial };
  saveEnvelope(envelope);
  return setCache(envelope);
}

export function exportBackup(): string {
  return JSON.stringify(loadEnvelope(), null, 2);
}

export function importBackup(json: string): StorageEnvelope {
  const envelope = normalizeEnvelope(JSON.parse(json));
  saveEnvelope(envelope);
  return setCache(envelope);
}

export { STORAGE_KEY };
