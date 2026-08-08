import { describe, expect, it } from "vitest";
import {
  addDaysISO,
  createInitialReviewState,
  DEFAULT_EASE_FACTOR,
  deriveStatus,
  gradeReview,
  isDue,
  toISODate,
} from "./srs";

const TODAY = "2026-08-08";

describe("toISODate / addDaysISO", () => {
  it("formats a date as YYYY-MM-DD", () => {
    expect(toISODate(new Date("2026-08-08T15:30:00.000Z"))).toBe("2026-08-08");
  });

  it("adds days across month boundaries", () => {
    expect(addDaysISO("2026-08-30", 3)).toBe("2026-09-02");
  });

  it("adds zero days as a no-op", () => {
    expect(addDaysISO(TODAY, 0)).toBe(TODAY);
  });
});

describe("createInitialReviewState", () => {
  it("creates a fresh, due, unreviewed word", () => {
    const state = createInitialReviewState("food-001", TODAY);
    expect(state).toMatchObject({
      wordId: "food-001",
      easeFactor: DEFAULT_EASE_FACTOR,
      intervalDays: 0,
      repetitions: 0,
      dueDate: TODAY,
      lastReviewedAt: null,
      lapses: 0,
      suspended: false,
      status: "new",
    });
  });
});

describe("gradeReview", () => {
  it("schedules the first correct rep 1 day out and marks it learning", () => {
    const initial = createInitialReviewState("w1", TODAY);
    const next = gradeReview(initial, "correct", TODAY);
    expect(next.repetitions).toBe(1);
    expect(next.intervalDays).toBe(1);
    expect(next.dueDate).toBe("2026-08-09");
    expect(next.lastReviewedAt).toBe(TODAY);
    expect(next.status).toBe("learning");
  });

  it("schedules the second correct rep 6 days out", () => {
    let state = createInitialReviewState("w1", TODAY);
    state = gradeReview(state, "correct", TODAY);
    state = gradeReview(state, "correct", TODAY);
    expect(state.repetitions).toBe(2);
    expect(state.intervalDays).toBe(6);
    expect(state.status).toBe("learning");
  });

  it("multiplies the interval by the ease factor from the third correct rep onward", () => {
    let state = createInitialReviewState("w1", TODAY);
    state = gradeReview(state, "correct", TODAY); // interval 1
    state = gradeReview(state, "correct", TODAY); // interval 6
    state = gradeReview(state, "correct", TODAY); // interval round(6*2.5)=15
    expect(state.intervalDays).toBe(15);
    expect(state.repetitions).toBe(3);
    expect(state.status).toBe("review");

    state = gradeReview(state, "correct", TODAY); // interval round(15*2.5)=38
    expect(state.intervalDays).toBe(38);
    expect(state.status).toBe("review");

    state = gradeReview(state, "correct", TODAY); // interval round(38*2.5)=95 -> mastered
    expect(state.intervalDays).toBe(95);
    expect(state.status).toBe("mastered");
  });

  it("resets repetitions and interval to 1 day on an incorrect grade, and counts a lapse", () => {
    let state = createInitialReviewState("w1", TODAY);
    state = gradeReview(state, "correct", TODAY);
    state = gradeReview(state, "correct", TODAY);
    state = gradeReview(state, "incorrect", TODAY);
    expect(state.repetitions).toBe(0);
    expect(state.intervalDays).toBe(1);
    expect(state.lapses).toBe(1);
    expect(state.status).toBe("learning");
  });

  it("keeps the ease factor constant regardless of grade", () => {
    let state = createInitialReviewState("w1", TODAY);
    state = gradeReview(state, "correct", TODAY);
    state = gradeReview(state, "incorrect", TODAY);
    expect(state.easeFactor).toBe(DEFAULT_EASE_FACTOR);
  });
});

describe("deriveStatus", () => {
  it("is new only when never reviewed", () => {
    expect(deriveStatus({ lastReviewedAt: null, repetitions: 0, intervalDays: 0 })).toBe("new");
  });

  it("is mastered once the interval passes 60 days, even if reps are low", () => {
    expect(
      deriveStatus({ lastReviewedAt: TODAY, repetitions: 1, intervalDays: 61 })
    ).toBe("mastered");
  });

  it("is review once 3+ reps and not yet mastered", () => {
    expect(
      deriveStatus({ lastReviewedAt: TODAY, repetitions: 3, intervalDays: 15 })
    ).toBe("review");
  });

  it("is learning for reps 1-2, and for a freshly lapsed word (reps 0 but reviewed before)", () => {
    expect(deriveStatus({ lastReviewedAt: TODAY, repetitions: 1, intervalDays: 1 })).toBe(
      "learning"
    );
    expect(deriveStatus({ lastReviewedAt: TODAY, repetitions: 0, intervalDays: 1 })).toBe(
      "learning"
    );
  });
});

describe("isDue", () => {
  it("is due when dueDate is today or earlier", () => {
    const state = createInitialReviewState("w1", TODAY);
    expect(isDue(state, TODAY)).toBe(true);
    expect(isDue({ ...state, dueDate: "2026-08-01" }, TODAY)).toBe(true);
    expect(isDue({ ...state, dueDate: "2026-08-09" }, TODAY)).toBe(false);
  });

  it("is never due when suspended", () => {
    const state = { ...createInitialReviewState("w1", TODAY), suspended: true };
    expect(isDue(state, TODAY)).toBe(false);
  });
});
