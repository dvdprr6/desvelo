import { createTheme } from "@mui/material/styles";

const espresso = "#1C1815";
const panel = "#26211C";
const panelRaised = "#2E2721";
const cream = "#EDE4D3";
const dimGray = "#A99C8C";
const faint = "#6B6459";
const brass = "#C6963C";
const brassLight = "#DAB566";
const brassDark = "#9C7527";
const oxblood = "#8C3A32";
const oxbloodLight = "#A85149";
const sage = "#7C9473";

export const theme = createTheme({
  palette: {
    mode: "dark",
    background: {
      default: espresso,
      paper: panel,
    },
    primary: {
      main: brass,
      light: brassLight,
      dark: brassDark,
      contrastText: espresso,
    },
    secondary: {
      main: oxblood,
      light: oxbloodLight,
      dark: "#6B2B25",
      contrastText: cream,
    },
    error: {
      main: "#B5484B",
    },
    success: {
      main: sage,
      contrastText: espresso,
    },
    warning: {
      main: brassLight,
      contrastText: espresso,
    },
    text: {
      primary: cream,
      secondary: dimGray,
      disabled: faint,
    },
    divider: "rgba(237, 228, 211, 0.1)",
  },
  shape: {
    borderRadius: 6,
  },
  typography: {
    fontFamily: "var(--font-body), system-ui, sans-serif",
    h1: { fontFamily: "var(--font-display), serif" },
    h2: { fontFamily: "var(--font-display), serif" },
    h3: { fontFamily: "var(--font-display), serif" },
    h4: { fontFamily: "var(--font-display), serif" },
    h5: { fontFamily: "var(--font-display), serif", fontWeight: 500 },
    h6: {
      fontFamily: "var(--font-body), system-ui, sans-serif",
      fontWeight: 600,
      letterSpacing: 0.2,
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
    overline: {
      letterSpacing: 1.2,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage:
            "radial-gradient(ellipse 60% 45% at 50% -10%, rgba(198, 150, 60, 0.07), transparent)",
          backgroundAttachment: "fixed",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
        rounded: {
          borderRadius: 10,
        },
        outlined: {
          borderColor: "rgba(237, 228, 211, 0.1)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: panel,
          border: "1px solid rgba(237, 228, 211, 0.1)",
          borderRadius: 10,
          boxShadow: "none",
          backgroundImage: "none",
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: espresso,
          backgroundImage: "none",
          boxShadow: "none",
          borderBottom: "1px solid rgba(237, 228, 211, 0.08)",
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: ({ ownerState }) => ({
          borderRadius: 6,
          boxShadow: "none",
          paddingLeft: 18,
          paddingRight: 18,
          ...(ownerState.variant === "contained" &&
            ownerState.color === "primary" && {
              "&:hover": {
                backgroundColor: brassLight,
              },
            }),
        }),
        outlined: {
          borderColor: "rgba(237, 228, 211, 0.22)",
          "&:hover": {
            borderColor: brass,
            backgroundColor: "rgba(198, 150, 60, 0.08)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 4,
          backgroundColor: panelRaised,
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 3,
          height: 6,
          backgroundColor: "rgba(237, 228, 211, 0.08)",
        },
        bar: {
          borderRadius: 3,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: "rgba(237, 228, 211, 0.08)",
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: "rgba(237, 228, 211, 0.1)",
        },
      },
    },
  },
});

export const palette = {
  espresso,
  panel,
  panelRaised,
  cream,
  dimGray,
  faint,
  brass,
  brassLight,
  brassDark,
  oxblood,
  oxbloodLight,
  sage,
};
