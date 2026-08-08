import { addDaysISO } from "./srs";
import type { ReviewStatus, SessionLogEntry, SrsReviewState, VocabularyEntry } from "./types";

export function computeStreak(sessionLog: SessionLogEntry[], today: string): number {
  const activeDays = new Set(
    sessionLog.filter((entry) => entry.wordsReviewed > 0).map((entry) => entry.date)
  );
  let cursor = activeDays.has(today) ? today : addDaysISO(today, -1);
  let streak = 0;
  while (activeDays.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}

export interface DailyActivity {
  date: string;
  wordsReviewed: number;
}

export function dailyActivity(sessionLog: SessionLogEntry[]): DailyActivity[] {
  const byDate = new Map<string, number>();
  for (const entry of sessionLog) {
    byDate.set(entry.date, (byDate.get(entry.date) ?? 0) + entry.wordsReviewed);
  }
  return Array.from(byDate.entries())
    .map(([date, wordsReviewed]) => ({ date, wordsReviewed }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export interface RetentionPoint {
  date: string;
  accuracy: number;
  wordsReviewed: number;
}

export function retentionSeries(sessionLog: SessionLogEntry[]): RetentionPoint[] {
  const byDate = new Map<string, { reviewed: number; correct: number }>();
  for (const entry of sessionLog) {
    const bucket = byDate.get(entry.date) ?? { reviewed: 0, correct: 0 };
    bucket.reviewed += entry.wordsReviewed;
    bucket.correct += entry.correctCount;
    byDate.set(entry.date, bucket);
  }
  return Array.from(byDate.entries())
    .filter(([, bucket]) => bucket.reviewed > 0)
    .map(([date, bucket]) => ({
      date,
      accuracy: (bucket.correct / bucket.reviewed) * 100,
      wordsReviewed: bucket.reviewed,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export interface CategoryBreakdown {
  category: string;
  total: number;
  statusCounts: Record<ReviewStatus, number>;
  masteryPct: number;
  avgLapses: number;
}

export function categoryBreakdown(
  words: VocabularyEntry[],
  reviewState: Record<string, SrsReviewState>
): CategoryBreakdown[] {
  const byCategory = new Map<string, VocabularyEntry[]>();
  for (const word of words) {
    const list = byCategory.get(word.category) ?? [];
    list.push(word);
    byCategory.set(word.category, list);
  }

  return Array.from(byCategory.entries())
    .map(([category, categoryWords]) => {
      const statusCounts: Record<ReviewStatus, number> = {
        new: 0,
        learning: 0,
        review: 0,
        mastered: 0,
      };
      let reviewedWordCount = 0;
      let totalLapses = 0;

      for (const word of categoryWords) {
        const state = reviewState[word.id];
        if (state === undefined) {
          statusCounts.new += 1;
          continue;
        }
        statusCounts[state.status] += 1;
        if (state.lastReviewedAt !== null) {
          reviewedWordCount += 1;
          totalLapses += state.lapses;
        }
      }

      const total = categoryWords.length;
      const masteryPct = total === 0 ? 0 : ((statusCounts.review + statusCounts.mastered) / total) * 100;
      const avgLapses = reviewedWordCount === 0 ? 0 : totalLapses / reviewedWordCount;

      return { category, total, statusCounts, masteryPct, avgLapses };
    })
    .sort((a, b) => a.masteryPct - b.masteryPct);
}
