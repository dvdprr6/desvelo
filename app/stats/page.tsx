"use client";

import { useMemo } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import ActivityHeatmap from "@/components/ActivityHeatmap";
import CategoryBreakdownChart from "@/components/CategoryBreakdownChart";
import RetentionChart from "@/components/RetentionChart";
import { toISODate } from "@/lib/srs";
import { categoryBreakdown, computeStreak, dailyActivity, retentionSeries } from "@/lib/stats";
import { useEnvelope } from "@/lib/useEnvelope";
import { vocabulary } from "@/lib/vocabulary";

export default function StatsPage() {
  const envelope = useEnvelope();

  const activity = useMemo(() => dailyActivity(envelope.sessionLog), [envelope]);
  const retention = useMemo(() => retentionSeries(envelope.sessionLog), [envelope]);
  const categories = useMemo(
    () => categoryBreakdown(vocabulary, envelope.reviewState),
    [envelope]
  );

  const today = toISODate(new Date());
  const streak = computeStreak(envelope.sessionLog, today);
  const totalReviewed = envelope.sessionLog.reduce((sum, entry) => sum + entry.wordsReviewed, 0);
  const totalCorrect = envelope.sessionLog.reduce((sum, entry) => sum + entry.correctCount, 0);
  const overallAccuracy = totalReviewed === 0 ? 0 : Math.round((totalCorrect / totalReviewed) * 100);

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="h4" sx={{ fontStyle: "italic" }}>
          Progress
        </Typography>
        <Typography sx={{ color: "text.secondary", mt: 0.5 }}>
          {totalReviewed} reviews logged · {overallAccuracy}% lifetime accuracy · {streak}-day streak
        </Typography>
      </Box>

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Daily activity
        </Typography>
        <ActivityHeatmap activity={activity} />
      </Card>

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Retention over time
        </Typography>
        <RetentionChart points={retention} />
      </Card>

      <Card sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 0.5 }}>
          Weakest topics
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", mb: 2 }}>
          Share of each category currently in review or mastered — lowest first.
        </Typography>
        <CategoryBreakdownChart categories={categories} />
      </Card>
    </Stack>
  );
}
