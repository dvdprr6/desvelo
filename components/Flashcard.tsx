"use client";

import { useEffect, useRef } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import AudioButton from "./AudioButton";
import { speak } from "@/lib/speech";
import type { VocabularyEntry, VoiceLocale } from "@/lib/types";

interface FlashcardProps {
  word: VocabularyEntry;
  revealed: boolean;
  onReveal: () => void;
  voiceLocale: VoiceLocale;
  autoPlayAudio: boolean;
}

export default function Flashcard({ word, revealed, onReveal, voiceLocale, autoPlayAudio }: FlashcardProps) {
  const lastAutoPlayedId = useRef<string | null>(null);

  useEffect(() => {
    if (!autoPlayAudio) return;
    if (lastAutoPlayedId.current === word.id) return;
    lastAutoPlayedId.current = word.id;
    speak(word.es, voiceLocale);
  }, [word.id, word.es, autoPlayAudio, voiceLocale]);

  return (
    <Card
      onClick={() => {
        if (!revealed) onReveal();
      }}
      sx={{
        width: "100%",
        maxWidth: 560,
        minHeight: 320,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        px: { xs: 3, sm: 6 },
        py: 5,
        cursor: revealed ? "default" : "pointer",
        backgroundImage:
          "radial-gradient(ellipse 70% 60% at 50% 8%, rgba(198, 150, 60, 0.09), transparent)",
      }}
    >
      <Chip
        label={word.partOfSpeech}
        size="small"
        variant="outlined"
        sx={{ color: "text.secondary", borderColor: "divider", textTransform: "uppercase", letterSpacing: 1, fontSize: 11 }}
      />

      <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", justifyContent: "center", textAlign: "center" }}>
        <Typography
          sx={{
            fontFamily: "var(--font-display), serif",
            fontSize: { xs: 34, sm: 42 },
            fontWeight: 500,
            color: "text.primary",
            lineHeight: 1.15,
          }}
        >
          {word.es}
        </Typography>
        <AudioButton text={word.es} locale={voiceLocale} label="Play word" sx={{ color: "primary.main" }} />
      </Stack>

      {!revealed && (
        <Typography variant="caption" sx={{ color: "text.disabled", letterSpacing: 0.6 }}>
          tap card or press space to reveal
        </Typography>
      )}

      {revealed && (
        <>
          <Divider flexItem sx={{ width: "60%" }} />
          <Typography
            sx={{
              fontFamily: "var(--font-body), sans-serif",
              fontSize: { xs: 20, sm: 24 },
              color: "text.secondary",
              textAlign: "center",
            }}
          >
            {word.en}
          </Typography>

          {word.exampleEs && (
            <Box sx={{ textAlign: "center", maxWidth: 460 }}>
              <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "center" }}>
                <Typography
                  sx={{
                    fontFamily: "var(--font-display), serif",
                    fontStyle: "italic",
                    fontSize: 17,
                    color: "text.primary",
                  }}
                >
                  {word.exampleEs}
                </Typography>
                <AudioButton
                  text={word.exampleEs}
                  locale={voiceLocale}
                  label="Play example"
                  size="small"
                  sx={{ color: "text.secondary" }}
                />
              </Stack>
              {word.exampleEn && (
                <Typography sx={{ fontSize: 14, color: "text.disabled", mt: 0.5 }}>
                  {word.exampleEn}
                </Typography>
              )}
            </Box>
          )}
        </>
      )}
    </Card>
  );
}
