"use client";

import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { ReviewGrade } from "@/lib/types";

interface GradeButtonsProps {
  onGrade: (grade: ReviewGrade) => void;
  autoFocus?: boolean;
}

export default function GradeButtons({ onGrade, autoFocus }: GradeButtonsProps) {
  return (
    <Stack direction="row" spacing={2} sx={{ justifyContent: "center", width: "100%" }}>
      <Button
        variant="outlined"
        color="secondary"
        size="large"
        startIcon={<CloseRoundedIcon />}
        onClick={() => onGrade("incorrect")}
        sx={{ flex: 1, maxWidth: 220, py: 1.25 }}
      >
        Incorrect
        <Typography component="span" sx={{ ml: 1, opacity: 0.5, fontSize: 13 }}>
          ←
        </Typography>
      </Button>
      <Button
        variant="contained"
        color="primary"
        size="large"
        autoFocus={autoFocus}
        startIcon={<CheckRoundedIcon />}
        onClick={() => onGrade("correct")}
        sx={{ flex: 1, maxWidth: 220, py: 1.25 }}
      >
        Correct
        <Typography component="span" sx={{ ml: 1, opacity: 0.6, fontSize: 13 }}>
          →
        </Typography>
      </Button>
    </Stack>
  );
}
