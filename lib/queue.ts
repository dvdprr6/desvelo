import { isDue } from "./srs";
import type { Settings, SrsReviewState, VocabularyEntry } from "./types";

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function selectDueWords(
  words: VocabularyEntry[],
  reviewState: Record<string, SrsReviewState>,
  today: string
): VocabularyEntry[] {
  return words.filter((word) => {
    const state = reviewState[word.id];
    return state !== undefined && state.lastReviewedAt !== null && isDue(state, today);
  });
}

export function selectNewWords(
  words: VocabularyEntry[],
  reviewState: Record<string, SrsReviewState>
): VocabularyEntry[] {
  return words.filter((word) => {
    const state = reviewState[word.id];
    return (state === undefined || state.lastReviewedAt === null) && !state?.suspended;
  });
}

export interface QueueCounts {
  dueCount: number;
  newAvailableCount: number;
  queueSize: number;
}

export function getQueueCounts(
  words: VocabularyEntry[],
  reviewState: Record<string, SrsReviewState>,
  settings: Pick<Settings, "dailyNewWordLimit" | "dailyReviewLimit">,
  today: string
): QueueCounts {
  const dueCount = selectDueWords(words, reviewState, today).length;
  const newAvailableCount = selectNewWords(words, reviewState).length;
  const queueSize =
    Math.min(dueCount, settings.dailyReviewLimit) +
    Math.min(newAvailableCount, settings.dailyNewWordLimit);
  return { dueCount, newAvailableCount, queueSize };
}

export function buildSessionQueue(
  words: VocabularyEntry[],
  reviewState: Record<string, SrsReviewState>,
  settings: Pick<Settings, "dailyNewWordLimit" | "dailyReviewLimit">,
  today: string,
  rng: () => number = Math.random
): VocabularyEntry[] {
  const due = shuffle(selectDueWords(words, reviewState, today), rng).slice(
    0,
    settings.dailyReviewLimit
  );
  const fresh = shuffle(selectNewWords(words, reviewState), rng).slice(
    0,
    settings.dailyNewWordLimit
  );
  return shuffle([...due, ...fresh], rng);
}
