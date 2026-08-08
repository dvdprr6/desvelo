"use client";

import Box from "@mui/material/Box";
import { alpha, useTheme } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import type { RetentionPoint } from "@/lib/stats";

interface RetentionChartProps {
  points: RetentionPoint[];
}

const WIDTH = 640;
const HEIGHT = 200;
const PAD = { top: 16, right: 16, bottom: 28, left: 34 };

export default function RetentionChart({ points }: RetentionChartProps) {
  const theme = useTheme();

  if (points.length === 0) {
    return (
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography sx={{ color: "text.disabled" }}>No review sessions logged yet.</Typography>
      </Box>
    );
  }

  const plotW = WIDTH - PAD.left - PAD.right;
  const plotH = HEIGHT - PAD.top - PAD.bottom;

  const x = (i: number) => (points.length === 1 ? plotW / 2 : (i / (points.length - 1)) * plotW) + PAD.left;
  const y = (accuracy: number) => PAD.top + plotH * (1 - accuracy / 100);

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i)} ${y(p.accuracy)}`).join(" ");
  const areaPath = `${linePath} L ${x(points.length - 1)} ${y(0)} L ${x(0)} ${y(0)} Z`;

  const last = points[points.length - 1];
  const gridLines = [0, 50, 100];

  return (
    <Box sx={{ width: "100%", overflowX: "auto" }}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} style={{ width: "100%", height: "auto", minWidth: 420 }}>
        {gridLines.map((value) => (
          <g key={value}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(value)}
              y2={y(value)}
              stroke={alpha(theme.palette.common.white, 0.08)}
              strokeWidth={1}
            />
            <text x={PAD.left - 8} y={y(value)} textAnchor="end" dominantBaseline="middle" fontSize={10} fill={theme.palette.text.disabled}>
              {value}
            </text>
          </g>
        ))}

        <path d={areaPath} fill={alpha(theme.palette.primary.main, 0.1)} stroke="none" />
        <path d={linePath} fill="none" stroke={theme.palette.primary.main} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {points.map((p, i) => (
          <g key={p.date}>
            <circle cx={x(i)} cy={y(p.accuracy)} r={12} fill="transparent">
              <title>{`${p.date}: ${Math.round(p.accuracy)}% accuracy (${p.wordsReviewed} reviewed)`}</title>
            </circle>
            <circle
              cx={x(i)}
              cy={y(p.accuracy)}
              r={i === points.length - 1 ? 5 : 3}
              fill={theme.palette.primary.main}
              stroke={theme.palette.background.paper}
              strokeWidth={2}
              pointerEvents="none"
            />
          </g>
        ))}

        <text x={x(points.length - 1)} y={y(last.accuracy) - 12} textAnchor="end" fontSize={12} fontWeight={600} fill={theme.palette.text.primary}>
          {Math.round(last.accuracy)}%
        </text>

        <text x={x(0)} y={HEIGHT - 8} textAnchor="start" fontSize={10} fill={theme.palette.text.disabled}>
          {points[0].date}
        </text>
        <text x={x(points.length - 1)} y={HEIGHT - 8} textAnchor="end" fontSize={10} fill={theme.palette.text.disabled}>
          {last.date}
        </text>
      </svg>
    </Box>
  );
}
