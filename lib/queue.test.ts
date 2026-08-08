import { describe, expect, it } from "vitest";
import { getQueueCounts, selectDueWords, selectNewWords } from "./queue";
import { createInitialReviewState, gradeReview } from "./srs";
import type { SrsReviewState, VocabularyEntry } from "./types";

const TODAY = "2026-08-08";

const words: VocabularyEntry[] = [
  { id: "a", es: "uno", en: "one", category: "numtime", partOfSpeech: "number" },
  { id: "b", es: "dos", en: "two", category: "numtime", partOfSpeech: "number" },
  { id: "c", es: "tres", en: "three", category: "numtime", partOfSpeech: "number" },
];

describe("selectNewWords", () => {
  it("treats words with no review state as new", () => {
    expect(selectNewWords(words, {})).toHaveLength(3);
  });

  it("excludes a word that has actually been reviewed", () => {
    const reviewed = gradeReview(createInitialReviewState("a", TODAY), "correct", TODAY);
    const reviewState: Record<string, SrsReviewState> = { a: reviewed };
    expect(selectNewWords(words, reviewState).map((w) => w.id)).toEqual(["b", "c"]);
  });

  it("excludes a suspended-but-never-reviewed word from the new pool", () => {
    const suspended: SrsReviewState = { ...createInitialReviewState("a", TODAY), suspended: true };
    const reviewState: Record<string, SrsReviewState> = { a: suspended };
    expect(selectNewWords(words, reviewState).map((w) => w.id)).toEqual(["b", "c"]);
  });
});

describe("selectDueWords", () => {
  it("never counts an unreviewed word as due, even if its dueDate has passed", () => {
    const fresh = createInitialReviewState("a", TODAY);
    const reviewState: Record<string, SrsReviewState> = { a: fresh };
    expect(selectDueWords(words, reviewState, TODAY)).toHaveLength(0);
  });

  it("counts a previously-reviewed word once its dueDate arrives", () => {
    const reviewed = gradeReview(createInitialReviewState("a", TODAY), "correct", TODAY);
    const reviewState: Record<string, SrsReviewState> = { a: reviewed };
    expect(selectDueWords(words, reviewState, reviewed.dueDate)).toHaveLength(1);
    expect(selectDueWords(words, reviewState, TODAY)).toHaveLength(0);
  });

  it("excludes suspended words regardless of due date", () => {
    const reviewed = gradeReview(createInitialReviewState("a", TODAY), "correct", TODAY);
    const suspended: SrsReviewState = { ...reviewed, suspended: true };
    const reviewState: Record<string, SrsReviewState> = { a: suspended };
    expect(selectDueWords(words, reviewState, suspended.dueDate)).toHaveLength(0);
  });
});

describe("getQueueCounts", () => {
  it("caps due and new counts independently by their own daily limits", () => {
    const reviewState: Record<string, SrsReviewState> = {
      a: gradeReview(createInitialReviewState("a", TODAY), "correct", TODAY),
    };
    const counts = getQueueCounts(words, reviewState, { dailyNewWordLimit: 1, dailyReviewLimit: 0 }, reviewState.a.dueDate);
    expect(counts.dueCount).toBe(1);
    expect(counts.newAvailableCount).toBe(2);
    expect(counts.queueSize).toBe(0 + 1);
  });
});
