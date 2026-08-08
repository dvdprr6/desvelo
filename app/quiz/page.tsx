"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import LinearProgress from "@mui/material/LinearProgress";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Flashcard from "@/components/Flashcard";
import GradeButtons from "@/components/GradeButtons";
import { buildSessionQueue } from "@/lib/queue";
import { speak } from "@/lib/speech";
import { addDaysISO, createInitialReviewState, gradeReview, toISODate } from "@/lib/srs";
import { appendSessionLogEntry, loadEnvelope, upsertReviewState } from "@/lib/storage";
import type { ReviewGrade, Settings, VocabularyEntry } from "@/lib/types";
import { vocabulary } from "@/lib/vocabulary";

interface SessionState {
  today: string;
  settings: Settings;
  queue: VocabularyEntry[];
  startedAt: number;
}

export default function QuizPage() {
  const [session, setSession] = useState<SessionState | null>(null);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [stats, setStats] = useState({ reviewed: 0, correct: 0 });
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    // One-time snapshot of today's queue at mount — intentionally frozen for the
    // rest of the session so grading (which itself writes to storage) can't
    // reshuffle or resize the queue mid-session.
    const today = toISODate(new Date());
    const envelope = loadEnvelope();
    const queue = buildSessionQueue(vocabulary, envelope.reviewState, envelope.settings, today);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time mount snapshot, not an ongoing sync
    setSession({ today, settings: envelope.settings, queue, startedAt: Date.now() });
  }, []);

  const currentWord = session ? session.queue[index] : undefined;

  const handleGrade = useCallback(
    (grade: ReviewGrade) => {
      if (!session || !currentWord) return;
      const existing =
        loadEnvelope().reviewState[currentWord.id] ?? createInitialReviewState(currentWord.id, session.today);
      const next = gradeReview(existing, grade, session.today);
      upsertReviewState(next);
      const nextStats = {
        reviewed: stats.reviewed + 1,
        correct: stats.correct + (grade === "correct" ? 1 : 0),
      };
      setStats(nextStats);

      if (index + 1 < session.queue.length) {
        setIndex(index + 1);
        setRevealed(false);
      } else {
        const durationSeconds = Math.round((Date.now() - session.startedAt) / 1000);
        appendSessionLogEntry({
          date: session.today,
          wordsReviewed: nextStats.reviewed,
          correctCount: nextStats.correct,
          durationSeconds,
        });
        setFinished(true);
      }
    },
    [session, currentWord, index, stats]
  );

  useEffect(() => {
    if (!session || finished) return;
    const activeSession = session;

    function onKeyDown(event: KeyboardEvent) {
      if (event.code === "Space") {
        event.preventDefault();
        if (!revealed) setRevealed(true);
      } else if (event.key === "ArrowLeft" && revealed) {
        handleGrade("incorrect");
      } else if (event.key === "ArrowRight" && revealed) {
        handleGrade("correct");
      } else if ((event.key === "p" || event.key === "P") && currentWord) {
        speak(currentWord.es, activeSession.settings.voiceLocale);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [session, finished, revealed, currentWord, handleGrade]);

  if (session === null) {
    return (
      <Box sx={{ py: 10, textAlign: "center", color: "text.secondary" }}>
        <Typography>Preparing tonight&apos;s cards…</Typography>
      </Box>
    );
  }

  if (session.queue.length === 0) {
    return (
      <Stack spacing={2} sx={{ py: 10, textAlign: "center", alignItems: "center" }}>
        <Typography variant="h5">Nothing to review right now.</Typography>
        <Typography sx={{ color: "text.secondary" }}>
          Come back later, or raise your daily caps on the dashboard.
        </Typography>
        <Button component={Link} href="/" variant="contained" sx={{ mt: 1 }}>
          Back to dashboard
        </Button>
      </Stack>
    );
  }

  if (finished) {
    const accuracy = stats.reviewed === 0 ? 0 : Math.round((stats.correct / stats.reviewed) * 100);
    const tomorrow = addDaysISO(session.today, 1);
    const dueTomorrow = Object.values(loadEnvelope().reviewState).filter(
      (state) => !state.suspended && state.dueDate === tomorrow
    ).length;

    return (
      <Stack spacing={3} sx={{ py: 6, alignItems: "center", textAlign: "center" }}>
        <Typography variant="h4" sx={{ fontStyle: "italic" }}>
          Session complete.
        </Typography>
        <Card sx={{ p: 4, minWidth: 280 }}>
          <Stack spacing={2}>
            <SummaryRow label="Words reviewed" value={stats.reviewed} />
            <SummaryRow label="Accuracy" value={`${accuracy}%`} />
            <SummaryRow label="Due tomorrow" value={dueTomorrow} />
          </Stack>
        </Card>
        <Button component={Link} href="/" variant="contained" size="large">
          Back to dashboard
        </Button>
      </Stack>
    );
  }

  if (!currentWord) return null;

  const progress = (index / session.queue.length) * 100;

  return (
    <Stack spacing={3} sx={{ alignItems: "center" }}>
      <Box sx={{ width: "100%", maxWidth: 560 }}>
        <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.75 }}>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {index} / {session.queue.length}
          </Typography>
          <Typography variant="caption" sx={{ color: "text.secondary" }}>
            {stats.correct} correct so far
          </Typography>
        </Stack>
        <LinearProgress variant="determinate" value={progress} />
      </Box>

      <Flashcard
        word={currentWord}
        revealed={revealed}
        onReveal={() => setRevealed(true)}
        voiceLocale={session.settings.voiceLocale}
        autoPlayAudio={session.settings.autoPlayAudio}
      />

      <Box sx={{ minHeight: 56, display: "flex", alignItems: "center" }}>
        {revealed ? (
          <GradeButtons onGrade={handleGrade} autoFocus />
        ) : (
          <Button variant="outlined" size="large" onClick={() => setRevealed(true)} sx={{ px: 5 }}>
            Reveal
          </Button>
        )}
      </Box>
    </Stack>
  );
}

function SummaryRow({ label, value }: { label: string; value: string | number }) {
  return (
    <Stack direction="row" spacing={4} sx={{ justifyContent: "space-between" }}>
      <Typography sx={{ color: "text.secondary" }}>{label}</Typography>
      <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
    </Stack>
  );
}
