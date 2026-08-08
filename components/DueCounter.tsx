"use client";

import Typography from "@mui/material/Typography";
import ProgressRing from "./ProgressRing";

interface DueCounterProps {
  remaining: number;
  total: number;
  size?: number;
}

export default function DueCounter({ remaining, total, size = 176 }: DueCounterProps) {
  const completed = Math.max(0, total - remaining);
  const percent = total === 0 ? 100 : (completed / total) * 100;
  const allDone = total === 0 || remaining === 0;

  return (
    <ProgressRing value={percent} size={size} strokeWidth={11} glow={!allDone}>
      <Typography
        sx={{
          fontFamily: "var(--font-display), serif",
          fontSize: size * 0.32,
          lineHeight: 1,
          fontWeight: 500,
          color: "text.primary",
        }}
      >
        {remaining}
      </Typography>
      <Typography
        variant="overline"
        sx={{ color: "text.secondary", letterSpacing: 1.4, mt: 0.5, fontSize: 11 }}
      >
        {allDone ? "all clear" : "due today"}
      </Typography>
      <Typography sx={{ fontSize: 10, color: "text.disabled", mt: 0.5 }}>
        {completed}/{total} today
      </Typography>
    </ProgressRing>
  );
}
