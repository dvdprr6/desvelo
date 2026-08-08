"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Divider from "@mui/material/Divider";
import FormControlLabel from "@mui/material/FormControlLabel";
import LocalFireDepartmentRoundedIcon from "@mui/icons-material/LocalFireDepartmentRounded";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import DueCounter from "@/components/DueCounter";
import { getQueueCounts } from "@/lib/queue";
import { toISODate } from "@/lib/srs";
import { computeStreak } from "@/lib/stats";
import { exportBackup, importBackup, updateSettings } from "@/lib/storage";
import type { StorageEnvelope, VoiceLocale } from "@/lib/types";
import { useEnvelope } from "@/lib/useEnvelope";
import { vocabulary } from "@/lib/vocabulary";

const VOICE_LOCALES: { value: VoiceLocale; label: string }[] = [
  { value: "es-ES", label: "Spanish (Spain)" },
  { value: "es-MX", label: "Spanish (Mexico)" },
  { value: "es-419", label: "Spanish (Latin America)" },
];

export default function DashboardPage() {
  const envelope = useEnvelope();
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const today = toISODate(new Date());
  const { dueCount, newAvailableCount, queueSize } = getQueueCounts(
    vocabulary,
    envelope.reviewState,
    envelope.settings,
    today
  );
  const completedToday = envelope.sessionLog
    .filter((entry) => entry.date === today)
    .reduce((sum, entry) => sum + entry.wordsReviewed, 0);
  const totalForToday = queueSize + completedToday;
  const streak = computeStreak(envelope.sessionLog, today);
  const allCaughtUp = queueSize === 0;

  function handleSettingChange(partial: Partial<StorageEnvelope["settings"]>) {
    updateSettings(partial);
  }

  function handleExport() {
    const blob = new Blob([exportBackup()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `desvelo-backup-${today}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleImportFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!window.confirm("Importing will replace all current progress and settings. Continue?")) {
      return;
    }
    file
      .text()
      .then((text) => {
        importBackup(text);
        setImportError(null);
      })
      .catch(() => setImportError("That file couldn't be read as a valid backup."));
  }

  return (
    <Stack spacing={4}>
      <Box>
        <Typography variant="h4" sx={{ fontStyle: "italic" }}>
          Buenas noches.
        </Typography>
        <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
          {allCaughtUp
            ? "Every word is caught up for today — come back tomorrow, or get ahead."
            : `${queueSize} words ready for tonight's session.`}
        </Typography>
      </Box>

      <Card sx={{ p: { xs: 3, sm: 5 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={4}
          sx={{ alignItems: "center", justifyContent: "space-between" }}
        >
          <DueCounter remaining={queueSize} total={totalForToday} />

          <Stack spacing={2} sx={{ flex: 1, width: "100%" }}>
            <Stack direction="row" spacing={3} sx={{ flexWrap: "wrap" }}>
              <Stat label="due for review" value={dueCount} />
              <Stat label="new words available" value={newAvailableCount} />
              <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                <LocalFireDepartmentRoundedIcon sx={{ color: "primary.main", fontSize: 20 }} />
                <Typography sx={{ fontFamily: "var(--font-display), serif", fontSize: 22 }}>
                  {streak}
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  day streak
                </Typography>
              </Stack>
            </Stack>
            <Button
              component={Link}
              href="/quiz"
              variant="contained"
              size="large"
              disabled={allCaughtUp}
              sx={{ alignSelf: { xs: "stretch", sm: "flex-start" }, px: 4 }}
            >
              {allCaughtUp ? "Nothing due right now" : "Start session"}
            </Button>
          </Stack>
        </Stack>
      </Card>

      <Stack direction={{ xs: "column", md: "row" }} spacing={3}>
        <Card sx={{ p: 3, flex: 1 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Session settings
          </Typography>
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={2}>
              <TextField
                label="Daily new-word cap"
                type="number"
                size="small"
                value={envelope.settings.dailyNewWordLimit}
                onChange={(e) =>
                  handleSettingChange({ dailyNewWordLimit: Math.max(0, Number(e.target.value) || 0) })
                }
                slotProps={{ htmlInput: { min: 0, max: 200 } }}
                fullWidth
              />
              <TextField
                label="Daily review cap"
                type="number"
                size="small"
                value={envelope.settings.dailyReviewLimit}
                onChange={(e) =>
                  handleSettingChange({ dailyReviewLimit: Math.max(0, Number(e.target.value) || 0) })
                }
                slotProps={{ htmlInput: { min: 0, max: 500 } }}
                fullWidth
              />
            </Stack>
            <TextField
              select
              label="Pronunciation voice"
              size="small"
              value={envelope.settings.voiceLocale}
              onChange={(e) => handleSettingChange({ voiceLocale: e.target.value as VoiceLocale })}
            >
              {VOICE_LOCALES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </TextField>
            <FormControlLabel
              control={
                <Switch
                  checked={envelope.settings.autoPlayAudio}
                  onChange={(e) => handleSettingChange({ autoPlayAudio: e.target.checked })}
                />
              }
              label="Auto-play pronunciation on each card"
            />
          </Stack>
        </Card>

        <Card sx={{ p: 3, flex: 1 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Backup
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
            All progress lives only in this browser. Export a copy periodically, or move it to
            another device.
          </Typography>
          <Stack direction="row" spacing={1.5}>
            <Button variant="outlined" onClick={handleExport}>
              Export backup
            </Button>
            <Button variant="outlined" onClick={handleImportClick}>
              Import backup
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              hidden
              onChange={handleImportFile}
            />
          </Stack>
          {importError && (
            <Typography variant="body2" sx={{ color: "error.main", mt: 1.5 }}>
              {importError}
            </Typography>
          )}
          <Divider sx={{ my: 2 }} />
          <Typography variant="caption" sx={{ color: "text.disabled" }}>
            {vocabulary.length} words in the deck
          </Typography>
        </Card>
      </Stack>
    </Stack>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Stack spacing={0}>
      <Typography sx={{ fontFamily: "var(--font-display), serif", fontSize: 22 }}>
        {value}
      </Typography>
      <Typography variant="caption" sx={{ color: "text.secondary" }}>
        {label}
      </Typography>
    </Stack>
  );
}
