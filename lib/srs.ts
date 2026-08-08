import type { ReviewGrade, ReviewStatus, SrsReviewState } from "./types";

export const DEFAULT_EASE_FACTOR = 2.5;
const MASTERED_INTERVAL_THRESHOLD_DAYS = 60;

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDaysISO(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return toISODate(date);
}

export function isDue(state: SrsReviewState, today: string = toISODate(new Date())): boolean {
  return !state.suspended && state.dueDate <= today;
}

export function deriveStatus(state: Pick<SrsReviewState, "lastReviewedAt" | "repetitions" | "intervalDays">): ReviewStatus {
  if (state.lastReviewedAt === null) return "new";
  if (state.intervalDays > MASTERED_INTERVAL_THRESHOLD_DAYS) return "mastered";
  if (state.repetitions >= 3) return "review";
  return "learning";
}

export function createInitialReviewState(wordId: string, today: string = toISODate(new Date())): SrsReviewState {
  return {
    wordId,
    easeFactor: DEFAULT_EASE_FACTOR,
    intervalDays: 0,
    repetitions: 0,
    dueDate: today,
    lastReviewedAt: null,
    lapses: 0,
    suspended: false,
    status: "new",
  };
}

export function gradeReview(
  state: SrsReviewState,
  grade: ReviewGrade,
  today: string = toISODate(new Date())
): SrsReviewState {
  let repetitions: number;
  let intervalDays: number;
  let lapses = state.lapses;

  if (grade === "incorrect") {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
  } else {
    repetitions = state.repetitions + 1;
    if (repetitions === 1) {
      intervalDays = 1;
    } else if (repetitions === 2) {
      intervalDays = 6;
    } else {
      intervalDays = Math.round(state.intervalDays * state.easeFactor);
    }
  }

  const next: SrsReviewState = {
    ...state,
    repetitions,
    intervalDays,
    lapses,
    dueDate: addDaysISO(today, intervalDays),
    lastReviewedAt: today,
    status: "new",
  };
  next.status = deriveStatus(next);
  return next;
}
