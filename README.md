# desvelo

A self-hosted, single-user Spanish vocabulary trainer built around spaced repetition (SRS). It schedules word reviews based on how well you recall them — due words show up more often, well-known words less often — with the goal of minimizing daily study time while maximizing long-term retention.

Everything runs client-side: all 200 seed words ship in the app, all progress lives in your browser's `localStorage`, and pronunciation audio comes from the browser's built-in Web Speech API. No account, no server, no database.

## Features

- **Dashboard** — today's due count as a glowing circular "stamp" that fills in as you clear the queue, a streak indicator, and daily new-word/review caps.
- **Quiz** — reveal-then-self-grade flashcards (Correct/Incorrect), full keyboard control (`space` reveal, `←`/`→` grade, `P` replay audio), end-of-session summary with a next-day forecast.
- **Vocabulary browser** — search and filter the full word list by category/status, suspend individual words, or reset their progress.
- **Stats** — a GitHub-style activity heatmap, a retention-over-time line chart, and a per-category breakdown of weakest topics.
- **Backup** — export/import your entire progress + settings as a single JSON file.

## Tech stack

- **Next.js 16** (App Router) + TypeScript
- **MUI v9** with a custom dark theme (Emotion under the hood) — no default Material look, see `theme/theme.ts`
- **Web Speech API** for pronunciation, no audio assets
- **`localStorage`** as a versioned JSON envelope (`lib/storage.ts`), no backend
- **Vitest** for unit tests on the scheduling algorithm and queue logic

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
npm run build   # production build
npm run start   # run a production build locally
npm run lint    # eslint
npm run test    # vitest (lib/srs.ts, lib/queue.ts)
```

## Project structure

```
app/            # routes: dashboard (/), /quiz, /vocabulary, /stats
components/     # Flashcard, GradeButtons, DueCounter, ProgressRing, charts, etc.
lib/            # srs.ts (scheduling algorithm), storage.ts, queue.ts, stats.ts, speech.ts, types.ts
theme/          # theme.ts (MUI createTheme) + ThemeRegistry
data/           # seed-vocabulary.json — ~200 A1/A2 words across 6 categories
```

The spaced-repetition algorithm (`lib/srs.ts`) is a simplified SM-2 variant with a binary Correct/Incorrect grading scale — see `spanish-srs-app-spec.md` for the full design spec, including the scheduling rules and the design-direction brief behind the theme.

## Environment note

This project was scaffolded against Next.js 16 and MUI v9 — both notably newer than most tooling assumes, with real breaking changes from older versions (e.g. MUI's `Stack`/`Box` no longer take bare `alignItems`/`justifyContent` props; those must go through `sx`). See `AGENTS.md` before assuming APIs match older docs or training data.
