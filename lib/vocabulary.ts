import seedData from "@/data/seed-vocabulary.json";
import type { VocabularyEntry } from "./types";

export const vocabulary: VocabularyEntry[] = seedData as VocabularyEntry[];

const byId = new Map(vocabulary.map((word) => [word.id, word]));

export function getWordById(id: string): VocabularyEntry | undefined {
  return byId.get(id);
}

export function getCategories(): string[] {
  return Array.from(new Set(vocabulary.map((word) => word.category))).sort();
}
