export type PartOfSpeech =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "phrase"
  | "pronoun"
  | "preposition"
  | "interjection"
  | "conjunction"
  | "number";

export interface VocabularyEntry {
  id: string;
  es: string;
  en: string;
  category: string;
  partOfSpeech: PartOfSpeech;
  exampleEs?: string;
  exampleEn?: string;
  difficulty?: 1 | 2 | 3 | 4 | 5;
}

export type ReviewGrade = "correct" | "incorrect";

export type ReviewStatus = "new" | "learning" | "review" | "mastered";

export interface SrsReviewState {
  wordId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string;
  lastReviewedAt: string | null;
  lapses: number;
  suspended: boolean;
  status: ReviewStatus;
}

export interface SessionLogEntry {
  date: string;
  wordsReviewed: number;
  correctCount: number;
  durationSeconds: number;
}

export type VoiceLocale = "es-ES" | "es-MX" | "es-419";

export interface Settings {
  dailyNewWordLimit: number;
  dailyReviewLimit: number;
  autoPlayAudio: boolean;
  voiceLocale: VoiceLocale;
}

export interface StorageEnvelope {
  version: 1;
  reviewState: Record<string, SrsReviewState>;
  sessionLog: SessionLogEntry[];
  settings: Settings;
}
