"use client";

import { useId, type ReactNode } from "react";
import Box from "@mui/material/Box";
import { alpha, useTheme } from "@mui/material/styles";

interface ProgressRingProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  glow?: boolean;
  children?: ReactNode;
}

export default function ProgressRing({
  value,
  size = 168,
  strokeWidth = 10,
  color,
  trackColor,
  glow = true,
  children,
}: ProgressRingProps) {
  const theme = useTheme();
  const filterId = useId();
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);
  const ringColor = color ?? theme.palette.primary.main;
  const track = trackColor ?? alpha(theme.palette.common.white, 0.08);

  return (
    <Box sx={{ position: "relative", width: size, height: size, display: "inline-flex" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", overflow: "visible" }}>
        <defs>
          <filter id={filterId} x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={glow ? strokeWidth * 0.55 : 0} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={track} strokeWidth={strokeWidth} fill="none" />
        {clamped > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={ringColor}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            filter={glow ? `url(#${filterId})` : undefined}
            style={{ transition: "stroke-dashoffset 0.7s ease" }}
          />
        )}
      </svg>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          textAlign: "center",
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
