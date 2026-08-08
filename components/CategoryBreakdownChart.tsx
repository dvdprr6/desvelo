"use client";

import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { CategoryBreakdown } from "@/lib/stats";

interface CategoryBreakdownChartProps {
  categories: CategoryBreakdown[];
}

export default function CategoryBreakdownChart({ categories }: CategoryBreakdownChartProps) {
  if (categories.length === 0) {
    return <Typography sx={{ color: "text.disabled" }}>No vocabulary loaded.</Typography>;
  }

  return (
    <Stack spacing={2}>
      {categories.map((c) => (
        <Box
          key={c.category}
          title={`${c.category}: ${Math.round(c.masteryPct)}% learned · avg ${c.avgLapses.toFixed(1)} lapses per reviewed word`}
        >
          <Stack direction="row" sx={{ justifyContent: "space-between", mb: 0.5 }}>
            <Typography variant="body2" sx={{ textTransform: "capitalize" }}>
              {c.category}
            </Typography>
            <Typography variant="body2" sx={{ color: "text.secondary" }}>
              {Math.round(c.masteryPct)}% · {c.total} words
            </Typography>
          </Stack>
          <Box sx={{ height: 10, borderRadius: "5px", backgroundColor: "rgba(237,228,211,0.08)", overflow: "hidden" }}>
            <Box
              sx={{
                height: "100%",
                width: `${Math.max(2, c.masteryPct)}%`,
                borderRadius: "5px",
                backgroundColor: "primary.main",
                transition: "width 0.5s ease",
              }}
            />
          </Box>
        </Box>
      ))}
    </Stack>
  );
}
