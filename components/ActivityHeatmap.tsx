"use client";

import Box from "@mui/material/Box";
import { alpha, useTheme } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import { addDaysISO, toISODate } from "@/lib/srs";
import type { DailyActivity } from "@/lib/stats";

interface ActivityHeatmapProps {
  activity: DailyActivity[];
  weeks?: number;
}

function startOfWeekSunday(iso: string): string {
  const date = new Date(`${iso}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - date.getUTCDay());
  return toISODate(date);
}

export default function ActivityHeatmap({ activity, weeks = 18 }: ActivityHeatmapProps) {
  const theme = useTheme();
  const today = toISODate(new Date());
  const countByDate = new Map(activity.map((a) => [a.date, a.wordsReviewed]));
  const maxCount = Math.max(1, ...activity.map((a) => a.wordsReviewed));
  const rangeStart = startOfWeekSunday(addDaysISO(today, -7 * (weeks - 1)));

  const columns: string[][] = [];
  for (let w = 0; w < weeks; w += 1) {
    const week: string[] = [];
    for (let d = 0; d < 7; d += 1) {
      week.push(addDaysISO(rangeStart, w * 7 + d));
    }
    columns.push(week);
  }

  function levelColor(count: number): string {
    if (count <= 0) return alpha(theme.palette.common.white, 0.06);
    const ratio = count / maxCount;
    if (ratio <= 0.25) return alpha(theme.palette.primary.main, 0.28);
    if (ratio <= 0.5) return alpha(theme.palette.primary.main, 0.52);
    if (ratio <= 0.75) return alpha(theme.palette.primary.main, 0.76);
    return theme.palette.primary.main;
  }

  return (
    <Box>
      <Box sx={{ display: "flex", gap: "3px", overflowX: "auto", pb: 1 }}>
        {columns.map((week, wi) => (
          <Box key={wi} sx={{ display: "flex", flexDirection: "column", gap: "3px" }}>
            {week.map((date) => {
              const isFuture = date > today;
              const count = countByDate.get(date) ?? 0;
              return (
                <Box
                  key={date}
                  title={isFuture ? undefined : `${date}: ${count} word${count === 1 ? "" : "s"} reviewed`}
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: "3px",
                    backgroundColor: isFuture ? "transparent" : levelColor(count),
                    border: isFuture ? "1px dashed rgba(237,228,211,0.06)" : "none",
                  }}
                />
              );
            })}
          </Box>
        ))}
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}>
        <Typography variant="caption" sx={{ color: "text.disabled" }}>
          less
        </Typography>
        {[0, 0.28, 0.52, 0.76, 1].map((ratio) => (
          <Box
            key={ratio}
            sx={{
              width: 10,
              height: 10,
              borderRadius: "2px",
              backgroundColor:
                ratio === 0 ? alpha(theme.palette.common.white, 0.06) : alpha(theme.palette.primary.main, ratio),
            }}
          />
        ))}
        <Typography variant="caption" sx={{ color: "text.disabled" }}>
          more
        </Typography>
      </Box>
    </Box>
  );
}
