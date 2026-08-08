"use client";

import { useMemo, useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import PauseCircleOutlineRoundedIcon from "@mui/icons-material/PauseCircleOutlineRounded";
import PlayCircleOutlineRoundedIcon from "@mui/icons-material/PlayCircleOutlineRounded";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import { createInitialReviewState, toISODate } from "@/lib/srs";
import { deleteReviewState, upsertReviewState } from "@/lib/storage";
import type { ReviewStatus, SrsReviewState } from "@/lib/types";
import { useEnvelope } from "@/lib/useEnvelope";
import { getCategories, vocabulary } from "@/lib/vocabulary";

type DisplayStatus = ReviewStatus | "suspended";

const STATUS_LABELS: Record<DisplayStatus, string> = {
  new: "New",
  learning: "Learning",
  review: "Review",
  mastered: "Mastered",
  suspended: "Suspended",
};

const STATUS_COLORS: Record<DisplayStatus, string> = {
  new: "text.secondary",
  learning: "primary.light",
  review: "primary.main",
  mastered: "success.main",
  suspended: "text.disabled",
};

function displayStatus(state: SrsReviewState | undefined): DisplayStatus {
  if (state?.suspended) return "suspended";
  return state?.status ?? "new";
}

export default function VocabularyPage() {
  const envelope = useEnvelope();
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<"all" | DisplayStatus>("all");
  const [search, setSearch] = useState("");

  const categories = useMemo(() => getCategories(), []);

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return vocabulary.filter((word) => {
      if (category !== "all" && word.category !== category) return false;
      const state = envelope.reviewState[word.id];
      if (status !== "all" && displayStatus(state) !== status) return false;
      if (query && !word.es.toLowerCase().includes(query) && !word.en.toLowerCase().includes(query)) {
        return false;
      }
      return true;
    });
  }, [envelope, category, status, search]);

  function toggleSuspend(wordId: string) {
    const today = toISODate(new Date());
    const existing = envelope.reviewState[wordId] ?? createInitialReviewState(wordId, today);
    upsertReviewState({ ...existing, suspended: !existing.suspended });
  }

  function resetProgress(wordId: string) {
    deleteReviewState(wordId);
  }

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" sx={{ fontStyle: "italic" }}>
          Vocabulary
        </Typography>
        <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
          {rows.length} of {vocabulary.length} words
        </Typography>
      </Box>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <TextField
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search Spanish or English…"
          size="small"
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" sx={{ color: "text.disabled" }} />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField select size="small" label="Category" value={category} onChange={(e) => setCategory(e.target.value)} sx={{ minWidth: 180 }}>
          <MenuItem value="all">All categories</MenuItem>
          {categories.map((c) => (
            <MenuItem key={c} value={c}>
              {c}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          size="small"
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as "all" | DisplayStatus)}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="all">All statuses</MenuItem>
          {(Object.keys(STATUS_LABELS) as DisplayStatus[]).map((s) => (
            <MenuItem key={s} value={s}>
              {STATUS_LABELS[s]}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <TableContainer component={Paper} variant="outlined" sx={{ overflowX: "auto" }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Spanish</TableCell>
              <TableCell>English</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Part of speech</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Due</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((word) => {
              const state = envelope.reviewState[word.id];
              const ds = displayStatus(state);
              return (
                <TableRow key={word.id} hover>
                  <TableCell sx={{ fontFamily: "var(--font-display), serif", fontSize: 16 }}>
                    {word.es}
                  </TableCell>
                  <TableCell sx={{ color: "text.secondary" }}>{word.en}</TableCell>
                  <TableCell sx={{ color: "text.secondary" }}>{word.category}</TableCell>
                  <TableCell sx={{ color: "text.secondary" }}>{word.partOfSpeech}</TableCell>
                  <TableCell>
                    <Chip
                      label={STATUS_LABELS[ds]}
                      size="small"
                      variant="outlined"
                      sx={{ color: STATUS_COLORS[ds], borderColor: "divider" }}
                    />
                  </TableCell>
                  <TableCell sx={{ color: "text.secondary" }}>{state?.dueDate ?? "—"}</TableCell>
                  <TableCell align="right">
                    <Tooltip title={state?.suspended ? "Unsuspend" : "Suspend"}>
                      <IconButton size="small" onClick={() => toggleSuspend(word.id)}>
                        {state?.suspended ? (
                          <PlayCircleOutlineRoundedIcon fontSize="small" />
                        ) : (
                          <PauseCircleOutlineRoundedIcon fontSize="small" />
                        )}
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Reset progress">
                      <span>
                        <IconButton size="small" onClick={() => resetProgress(word.id)} disabled={!state}>
                          <RestartAltRoundedIcon fontSize="small" />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Stack>
  );
}
