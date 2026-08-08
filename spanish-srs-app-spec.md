# Spanish Vocabulary Trainer — Product & Technical Specification

## 1. Overview

A self-hosted, single-user Next.js web app for learning Spanish vocabulary using spaced repetition (SRS). The app schedules word reviews based on how well the user recalls them, showing due words more often and well-known words less often.

**Primary goal:** minimize daily time spent while maximizing long-term retention.

**Non-goals (v1):** multi-user accounts, cloud sync, mobile app, gamification/leaderboards.

---

## 2. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 14+ (App Router) | TypeScript throughout |
| Styling | MUI (Material UI) v6 | Dark mode only (`palette.mode: 'dark'`), with a custom `createTheme` palette/typography — not MUI's default dark theme |
| State | React state + Context | No external state library needed for v1 |
| Persistence | `localStorage` (v1) | Structured as a versioned JSON blob; swappable for IndexedDB or a backend later |
| Data | Static JSON seed file | User-editable, versionable, no database required |
| Audio | Web Speech API (`SpeechSynthesisUtterance`) | Browser-native TTS for pronunciation, no audio assets or hosting required for v1 |
| Deployment | Vercel or local `npm run dev` | No server-side data needed, so it can be fully static/exported |

---

## 3. Project Structure

```
spanish-srs/
├── app/
│   ├── page.tsx                 # Dashboard
│   ├── quiz/page.tsx             # Quiz session
│   ├── vocabulary/page.tsx       # Browse/manage word list
│   ├── stats/page.tsx            # Progress & history
│   └── layout.tsx
├── lib/
│   ├── srs.ts                    # Scheduling algorithm (pure functions)
│   ├── storage.ts                 # localStorage read/write + migration
│   └── types.ts                   # Shared TypeScript types
├── theme/
│   └── theme.ts                    # MUI createTheme() — palette, typography, component overrides
├── data/
│   └── seed-vocabulary.json       # Starter word list
├── components/
│   ├── Flashcard.tsx
│   ├── GradeButtons.tsx
│   ├── DueCounter.tsx
│   └── ProgressRing.tsx
└── spec.md                        # this document
```

---

## 4. Data Model

### 4.1 Vocabulary entry (static, seeded from JSON)

| Field | Type | Description |
|---|---|---|
| `id` | string | Stable unique ID (e.g. `"food-042"`) |
| `es` | string | Spanish term |
| `en` | string | English translation |
| `category` | string | e.g. `travel`, `food`, `verbs`, `everyday` |
| `partOfSpeech` | string | `noun`, `verb`, `adjective`, `phrase`, etc. |
| `exampleEs` | string (optional) | Example sentence in Spanish |
| `exampleEn` | string (optional) | Translated example sentence |
| `difficulty` | 1–5 (optional) | Author-assigned starting difficulty, used only to seed initial interval |

### 4.2 SRS review state (dynamic, stored per word in localStorage)

| Field | Type | Description |
|---|---|---|
| `wordId` | string | FK to vocabulary entry |
| `easeFactor` | number | SM-2 ease factor, starts at 2.5 |
| `intervalDays` | number | Current interval until next review |
| `repetitions` | number | Consecutive correct reviews |
| `dueDate` | ISO date string | When this word is next due |
| `lastReviewedAt` | ISO date string \| null | |
| `lapses` | number | Count of times marked "Incorrect" after being learned |
| `status` | `"new" \| "learning" \| "review" \| "mastered"` | Derived display state |

### 4.3 Session log (for stats page)

| Field | Type | Description |
|---|---|---|
| `date` | ISO date | Day of session |
| `wordsReviewed` | number | |
| `correctCount` | number | |
| `durationSeconds` | number | |

### 4.4 Storage envelope

All of the above is stored under one versioned key so schema migrations are simple:

```
localStorage["spanish-srs:v1"] = {
  reviewState: Record<wordId, SrsReviewState>,
  sessionLog: SessionLogEntry[],
  settings: { dailyNewWordLimit: number, dailyReviewLimit: number, autoPlayAudio: boolean, voiceLocale: "es-ES" | "es-MX" | "es-419" }
}
```

---

## 5. Spaced Repetition Algorithm

Use a simplified **SM-2**-family algorithm (the same lineage used by Anki), reduced to a 2-button grading scale for a lower-friction review UI:

**Grades:** `Correct` · `Incorrect`

`easeFactor` is fixed at a constant `2.5` in v1 (no per-grade adjustment, since a binary grade doesn't carry enough signal to tune it meaningfully) — it stays in the schema as a reserved field so a future version could reintroduce adaptive difficulty without a migration.

**On each review:**
1. If grade is `Incorrect`: reset `repetitions` to 0, set `intervalDays` to 1, increment `lapses`.
2. If grade is `Correct`:
   - `repetitions += 1`
   - First correct rep → `intervalDays = 1`
   - Second correct rep → `intervalDays = 6`
   - Subsequent reps → `intervalDays = round(previousInterval * easeFactor)` (i.e. × 2.5 each time)
3. `dueDate = today + intervalDays`
4. `status` is derived: `new` (never reviewed) → `learning` (repetitions 1–2) → `review` (repetitions 3+) → `mastered` (interval > 60 days).

This logic lives entirely in `lib/srs.ts` as pure, unit-testable functions with no side effects — easy to hand to Claude Code as a scoped implementation task.

---

## 6. Core User Flows

### 6.1 Dashboard (`/`)
- Shows count of words due today, new words available, and a "Start session" button.
- Shows a small streak indicator (consecutive days with ≥1 completed session).
- Settings for daily new-word cap and daily review cap (defaults: 10 new / 50 reviews).

### 6.2 Quiz session (`/quiz`)
- Pulls due words + capped new words into a session queue, shuffled.
- **Card front:** Spanish term (+ part of speech tag) with a 🔊 audio button that plays pronunciation via the Web Speech API. Auto-plays on card reveal if `autoPlayAudio` is on (default), always available to replay manually.
- User reveals answer (tap/click or spacebar), then self-grades **Correct** / **Incorrect**.
- Example sentence shown on the back if present, also with its own 🔊 playback button.
- Progress bar for session (e.g. "12 / 30").
- End-of-session summary: reviewed count, accuracy, next-due forecast ("14 words due tomorrow").

### 6.3 Vocabulary browser (`/vocabulary`)
- Table/list of all words with filters by category, status, and search by Spanish/English text.
- Manual actions: "Suspend" a word (excludes from queue), "Reset progress" on a word.
- (v2 idea, not required for v1): add custom words via a form.

### 6.4 Stats (`/stats`)
- Calendar heatmap of daily review activity (like GitHub's contribution graph).
- Line chart of retention rate over time.
- Breakdown by category (which topics are weakest).

---

## 7. Design Direction

Per the studio brief: avoid generic AI-app defaults (cream + terracotta, dark + neon accent, or newspaper-hairline layouts) unless deliberately chosen. Since this app is dark mode by requirement, the specific cliché to steer away from is *near-black background + single bright acid-green or vermilion accent* — the most common AI-generated dark-mode look. With MUI specifically, the additional default to avoid is *out-of-the-box Material Design* (including MUI's own default dark palette), which reads as unstyled MUI rather than a designed product.

**Suggested direction for this subject specifically:** a *night study / language-lab after hours* aesthetic — the feeling of a desk lamp over a notebook late at night, rather than a generic near-black SaaS dashboard. Concretely:
- Background: a warm, dark espresso/charcoal (e.g. near `#1C1815`, deliberately warm rather than a cool near-`#0D0D0D` black) so it doesn't read as the default dark-mode cliché.
- Accent: a warm brass or amber (evoking lamp light) or a deep oxblood, rather than acid-green or vermilion.
- Card surfaces: a slightly lighter warm charcoal panel ("paper under lamp light") with a soft border rather than heavy Material elevation shadows. Defined via a custom `createTheme({ palette: { mode: 'dark', background: {...}, primary: {...} } })` rather than MUI's default dark values.
- A serif display face for the Spanish word, set in a warm off-white/cream ink tone, paired with a plain grotesk for UI chrome and English translations in a dimmer gray for hierarchy — reinforcing "this is the word being learned" vs. "this is app furniture."
- The due-word counter as the signature element: a circular "stamp" that fills in as the day's queue is cleared, with a soft glow/bloom (rather than a flat fill) to echo the lamp-light motif — likely a custom SVG/Canvas component rather than a stock MUI `CircularProgress`.
- Component overrides (`components.MuiButton.styleOverrides`, `MuiCard.styleOverrides`, etc.) in the theme file to flatten default elevation/shadows and squared-off default corners into something closer to a printed card lit from above than a Material dashboard.

This is a starting direction, not a locked decision — worth a quick brainstorm pass before implementation.

---

## 8. Non-Functional Requirements
- Fully responsive down to a 360px-wide mobile viewport.
- Keyboard-operable quiz flow (space to reveal, ← for Incorrect / → for Correct, `P` to replay audio).
- Works fully offline after first load for all core functionality. **Caveat:** the Web Speech API's pronunciation quality depends on voices installed on the user's OS/browser — most modern platforms ship offline Spanish voices, but some browsers fall back to a network-backed voice, which would make audio (only) require connectivity. Worth a quick check on target devices.
- No account/login; all data lives in the browser. A "Backup" button exports the storage blob as JSON; an "Import" button restores it.

---

## 9. Seed Content Scope (v1)
- ~150–200 words/phrases across 5–6 categories: everyday essentials, food & dining, travel, common verbs, numbers & time, small talk phrases.
- Each with an example sentence pair where practical.

### 9.1 Word source

Base the initial word selection on **hermitdave/FrequencyWords** (`github.com/hermitdave/FrequencyWords`, `content/2018/es/es_50k.txt`), an openly available Spanish word-frequency list generated from the OpenSubtitles corpus, ranked by occurrence count. The repo's code is MIT-licensed and the list is widely reused (Wikipedia, keyboard input methods, etc.), so it's safe to pull from directly rather than scraping a commercial source.

As a secondary reference, cross-check level-appropriateness against the **Instituto Cervantes' Plan Curricular** (its CEFR-aligned A1/A2 vocabulary inventories) — useful for confirming the initial ~150–200 words are genuinely beginner-appropriate rather than just "frequent," since raw subtitle-frequency rankings surface a lot of filler and colloquial terms alongside core vocabulary.

**Curation process** (manual, one-time, not automated in the app):
1. Pull the top ~500–1000 ranked words from the frequency list.
2. Filter out closed-class function words (articles, pronouns, basic prepositions) that don't work as standalone flashcards.
3. Cross-check the remainder against the Instituto Cervantes A1/A2 lists to confirm level fit.
4. Hand-pick ~150–200 into the 5–6 categories in §9, adding the English translation, part of speech, and example sentence pair yourself — the frequency list only provides the bare word and its count, so translations/categories/examples are still authored manually, not derived from the source.
5. Save the result as `data/seed-vocabulary.json` per the schema in §4.1.

---

## 10. Suggested Build Order (for Claude Code)
1. Scaffold Next.js project, install MUI (+ Emotion, its default styling engine), set up `theme/theme.ts` and wrap the app in `ThemeProvider` + `CssBaseline`.
2. Implement `lib/types.ts` and `lib/srs.ts` with unit tests for the algorithm.
3. Implement `lib/storage.ts` (get/set/migrate) against the schema in §4.4.
4. Build seed vocabulary JSON (~150 words).
5. Build Dashboard → Quiz flow end-to-end with placeholder styling, including Web Speech API playback.
6. Apply the design direction from §7.
7. Add Vocabulary browser and Stats pages.
8. Add export/import backup feature.

---

## 11. Confirmed Decisions
- **Grading:** 2-button (Correct/Incorrect) — simpler UI, `easeFactor` held constant rather than tuned per-grade.
- **Review interaction:** reveal-answer-then-self-grade (not typed recall).
- **Audio:** included in v1, via the browser's built-in Web Speech API rather than pre-recorded/hosted audio files — no asset pipeline needed, at the cost of pronunciation quality varying slightly by device/OS voice.
- **Theme:** dark mode only for v1 (no light mode / theme toggle) — see §7 for the specific palette direction.
