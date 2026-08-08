"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";

const NAV_LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/quiz", label: "Quiz" },
  { href: "/vocabulary", label: "Vocabulary" },
  { href: "/stats", label: "Stats" },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <AppBar position="static" elevation={0}>
      <Toolbar sx={{ gap: 3, flexWrap: "wrap", py: 1 }}>
        <Typography
          component={Link}
          href="/"
          sx={{
            fontFamily: "var(--font-display), serif",
            fontStyle: "italic",
            fontSize: 22,
            color: "primary.main",
            textDecoration: "none",
            mr: { sm: 2 },
          }}
        >
          desvelo
        </Typography>
        <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap" }}>
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Box
                key={link.href}
                component={Link}
                href={link.href}
                sx={{
                  px: 1.5,
                  py: 0.75,
                  borderRadius: 1,
                  fontSize: 14,
                  fontWeight: 500,
                  textDecoration: "none",
                  color: active ? "primary.main" : "text.secondary",
                  backgroundColor: active ? "rgba(198, 150, 60, 0.1)" : "transparent",
                  "&:hover": { color: "primary.light" },
                }}
              >
                {link.label}
              </Box>
            );
          })}
        </Stack>
      </Toolbar>
    </AppBar>
  );
}
